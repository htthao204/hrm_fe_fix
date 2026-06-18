// src/api/notificationApi.ts
import axiosClient from "./axiosClient";

// ==============================
// INTERFACES
// ==============================
export interface Notification {
  id: number;
  title: string;
  message: string;
  notification_type: string;
  recipient_type: string;
  recipient_id?: number;
  priority: string;
  status: string;
  action_url?: string;
  action_label?: string;
  metadata?: object;
  scheduled_at?: string;
  sent_at?: string;
  expires_at?: string;
  sender_id?: number;
  created_by: number;
  created_at?: string;
  updated_at?: string;
  is_read?: boolean;
  read_at?: string;
}

export interface NotificationTemplate {
  id: number;
  template_code: string;
  template_name: string;
  template_type: string;
  subject_template?: string;
  message_template: string;
  variables: object;
  is_active: boolean;
  description?: string;
  created_by: number;
  created_at?: string;
  updated_at?: string;
}

export interface NotificationSetting {
  id: number;
  employee_id: number;
  receive_system_notifications: boolean;
  receive_attendance_notifications: boolean;
  receive_payroll_notifications: boolean;
  receive_leave_notifications: boolean;
  receive_overtime_notifications: boolean;
  receive_contract_notifications: boolean;
  receive_announcements: boolean;
  receive_email: boolean;
  receive_sms: boolean;
  receive_push_mobile: boolean;
  receive_system_inbox: boolean;
  digest_frequency: string;
  quiet_hours_start?: string;
  quiet_hours_end?: string;
  created_at?: string;
  updated_at?: string;
}

export interface NotificationPayload {
  title: string;
  message: string;
  notification_type?: string;
  recipient_type?: string;
  recipient_id?: number;
  priority?: string;
  action_url?: string;
  action_label?: string;
  metadata?: object;
  scheduled_at?: string;
  sender_id?: number;
  created_by: number;
}

export interface NotificationTemplatePayload {
  template_code: string;
  template_name: string;
  template_type: string;
  subject_template?: string;
  message_template: string;
  variables: object;
  description?: string;
  created_by: number;
}

export interface NotificationSettingPayload {
  receive_system_notifications?: boolean;
  receive_attendance_notifications?: boolean;
  receive_payroll_notifications?: boolean;
  receive_leave_notifications?: boolean;
  receive_overtime_notifications?: boolean;
  receive_contract_notifications?: boolean;
  receive_announcements?: boolean;
  receive_email?: boolean;
  receive_sms?: boolean;
  receive_push_mobile?: boolean;
  receive_system_inbox?: boolean;
  digest_frequency?: string;
  quiet_hours_start?: string;
  quiet_hours_end?: string;
}

export interface NotificationFilterDTO {
  notification_type?: string;
  priority?: string;
  status?: string;
  recipient_type?: string;
  recipient_id?: number;
  start_date?: string;
  end_date?: string;
  page?: number;
  pageSize?: number;
}

export interface UserNotificationFilterDTO {
  is_read?: boolean;
  notification_type?: string;
  priority?: string;
  page?: number;
  pageSize?: number;
}

export interface NotificationResponse {
  success: boolean;
  statusCode: number;
  errorCode: string | null;
  errorMessage: string | null;
  data: Notification[];
  totalItems?: number;
  totalPages?: number;
  currentPage?: number;
  pageSize?: number;
}

export interface SingleNotificationResponse {
  success: boolean;
  statusCode: number;
  errorCode: string | null;
  errorMessage: string | null;
  data: Notification;
}

export interface NotificationTemplateResponse {
  success: boolean;
  statusCode: number;
  errorCode: string | null;
  errorMessage: string | null;
  data: NotificationTemplate[];
  totalItems?: number;
  totalPages?: number;
  currentPage?: number;
  pageSize?: number;
}

export interface SingleNotificationTemplateResponse {
  success: boolean;
  statusCode: number;
  errorCode: string | null;
  errorMessage: string | null;
  data: NotificationTemplate;
}

export interface NotificationSettingResponse {
  success: boolean;
  statusCode: number;
  errorCode: string | null;
  errorMessage: string | null;
  data: NotificationSetting;
}

export interface MarkAsReadResponse {
  success: boolean;
  statusCode: number;
  errorCode: string | null;
  errorMessage: string | null;
  data: {
    message: string;
    notification_id: number;
    employee_id: number;
  };
}

export interface UnreadCountResponse {
  success: boolean;
  statusCode: number;
  errorCode: string | null;
  errorMessage: string | null;
  data: {
    unread_count: number;
  };
}

export interface CanReceiveResponse {
  success: boolean;
  statusCode: number;
  errorCode: string | null;
  errorMessage: string | null;
  data: {
    can_receive: boolean;
  };
}

export interface QuietTimeResponse {
  success: boolean;
  statusCode: number;
  errorCode: string | null;
  errorMessage: string | null;
  data: {
    is_quiet_time: boolean;
  };
}

export interface RenderTemplateResponse {
  success: boolean;
  statusCode: number;
  errorCode: string | null;
  errorMessage: string | null;
  data: {
    subject: string;
    message: string;
    template: NotificationTemplate;
  };
}

export interface DeleteMultipleResponse {
  success: boolean;
  statusCode: number;
  errorCode: string | null;
  errorMessage: string | null;
  data: {
    message: string;
    deletedCount: number;
  };
}

// ==============================
// API CALLS - NOTIFICATIONS
// ==============================
export const notificationApi = {
  // ===== BASIC CRUD OPERATIONS =====

  /**
   * Lấy danh sách notifications với phân trang
   */
  getAll: (
    filter: NotificationFilterDTO = {},
    page: number = 1,
    pageSize: number = 10,
  ) => {
    const params: any = { page, pageSize, ...filter };
    Object.keys(params).forEach((key) => {
      if (params[key] === undefined || params[key] === "") delete params[key];
    });
    return axiosClient.get(`notifications/all`, { params });
  },

  /**
   * Lấy notification theo ID
   */
  getById: (id: number) => axiosClient.get(`notifications/${id}`),

  /**
   * Tạo notification mới
   */
  create: (data: NotificationPayload) => axiosClient.post(`fications`, data),

  /**
   * Gửi notification
   */
  send: (id: number) => axiosClient.post(`notifications/${id}/send`),

  /**
   * Cập nhật notification
   */
  update: (id: number, data: Partial<NotificationPayload>) =>
    axiosClient.put(`notifications/${id}`, data),

  /**
   * Xóa notification
   */
  delete: (id: number) => axiosClient.delete(`notifications/${id}`),

  // ===== USER NOTIFICATION OPERATIONS =====

  /**
   * Lấy notifications của user
   */
  getUserNotifications: (
    employeeId: number,
    filter: UserNotificationFilterDTO = {},
  ) => {
    const params: any = { ...filter };
    Object.keys(params).forEach((key) => {
      if (params[key] === undefined || params[key] === "") delete params[key];
    });
    return axiosClient.get(`notifications/user/${employeeId}`, {
      params,
    });
  },

  /**
   * Lấy notifications chưa đọc của user
   */
  getUnreadUserNotifications: (employeeId: number) =>
    axiosClient.get(`notifications/user/${employeeId}/unread`),

  /**
   * Lấy số lượng notifications chưa đọc của user
   */
  getUnreadCount: (employeeId: number) =>
    axiosClient.get(`fications/user/${employeeId}/unread-count`),

  /**
   * Đánh dấu notification là đã đọc
   */
  markAsRead: (notificationId: number, employeeId: number) =>
    axiosClient.post(`/notifications/${notificationId}/read/${employeeId}`),

  /**
   * Đánh dấu tất cả notifications là đã đọc
   */
  markAllAsRead: (employeeId: number) =>
    axiosClient.post(`fications/user/${employeeId}/read-all`),

  // ===== SYSTEM NOTIFICATION OPERATIONS =====

  /**
   * Gửi thông báo hệ thống
   */
  sendSystemNotification: (data: {
    title: string;
    message: string;
    recipient_type?: string;
    recipient_id?: number;
    priority?: string;
  }) => axiosClient.post(`/notifications/system/send`, data),

  // ===== BULK OPERATIONS =====

  /**
   * Xóa nhiều notifications
   */
  deleteMultiple: (ids: number[]) =>
    axiosClient.post(`/notifications/delete-multiple`, { ids }),

  // ==============================
  // NOTIFICATION TEMPLATES API
  // ==============================

  /**
   * Lấy danh sách templates
   */
  getAllTemplates: (includeInactive: boolean = false) =>
    axiosClient.get(`/notification-templates/all`, {
      params: { includeInactive },
    }),

  /**
   * Lấy template theo ID
   */
  getTemplateById: (id: number) =>
    axiosClient.get(`/notification-templates/${id}`),

  /**
   * Lấy template theo mã
   */
  getTemplateByCode: (code: string) =>
    axiosClient.get(`/notification-templates/code/${code}`),

  /**
   * Tạo template mới
   */
  createTemplate: (data: NotificationTemplatePayload) =>
    axiosClient.post(`/notification-templates`, data),

  /**
   * Cập nhật template
   */
  updateTemplate: (id: number, data: Partial<NotificationTemplatePayload>) =>
    axiosClient.put(`/notification-templates/${id}`, data),

  /**
   * Xóa template (soft delete)
   */
  deleteTemplate: (id: number) =>
    axiosClient.delete(`/notification-templates/${id}`),

  /**
   * Khôi phục template
   */
  restoreTemplate: (id: number) =>
    axiosClient.post(`/notification-templates/${id}/restore`),

  /**
   * Tìm kiếm templates
   */
  searchTemplates: (searchTerm: string) =>
    axiosClient.get(`/notification-templates/search`, {
      params: { q: searchTerm },
    }),

  /**
   * Render template với dữ liệu
   */
  renderTemplate: (code: string, data: Record<string, any>) =>
    axiosClient.post(`/notification-templates/${code}/render`, data),

  // ==============================
  // NOTIFICATION SETTINGS API
  // ==============================

  /**
   * Lấy cài đặt thông báo của user
   */
  getUserSettings: (employeeId: number) =>
    axiosClient.get(`node/notification-settings/user/${employeeId}`),

  /**
   * Cập nhật cài đặt thông báo của user
   */
  updateUserSettings: (employeeId: number, data: NotificationSettingPayload) =>
    axiosClient.put(`node/notification-settings/user/${employeeId}`, data),

  /**
   * Reset cài đặt về mặc định
   */
  resetUserSettings: (employeeId: number) =>
    axiosClient.post(`node/notification-settings/user/${employeeId}/reset`),

  /**
   * Kiểm tra user có nhận loại thông báo nào không
   */
  canReceiveNotification: (employeeId: number, notificationType: string) =>
    axiosClient.get(
      `node/notification-settings/user/${employeeId}/can-receive/${notificationType}`,
    ),

  /**
   * Kiểm tra thời gian không làm phiền
   */
  isQuietTime: (employeeId: number) =>
    axiosClient.get(`node/notification-settings/user/${employeeId}/quiet-time`),
};

// ==============================
// UTILITY FUNCTIONS - NOTIFICATIONS
// ==============================

/**
 * Helper function để lấy danh sách notifications của user
 */
export const handleGetUserNotifications = async (
  employeeId: number,
  filter: UserNotificationFilterDTO = {},
): Promise<Notification[]> => {
  try {
    const response = await notificationApi.getUserNotifications(
      employeeId,
      filter,
    );
    return response.data.data;
  } catch (error: any) {
    console.error("Lỗi khi lấy thông báo của user:", error);
    throw error;
  }
};

/**
 * Helper function để lấy thông báo chưa đọc của user
 */
export const handleGetUnreadNotifications = async (
  employeeId: number,
): Promise<Notification[]> => {
  try {
    const response =
      await notificationApi.getUnreadUserNotifications(employeeId);
    return response.data.data;
  } catch (error: any) {
    console.error("Lỗi khi lấy thông báo chưa đọc:", error);
    throw error;
  }
};

/**
 * Helper function để lấy số lượng thông báo chưa đọc
 */
export const handleGetUnreadCount = async (
  employeeId: number,
): Promise<number> => {
  try {
    const response = await notificationApi.getUnreadCount(employeeId);
    return response.data.data.unread_count;
  } catch (error: any) {
    console.error("Lỗi khi lấy số lượng thông báo chưa đọc:", error);
    return 0;
  }
};

/**
 * Helper function để đánh dấu thông báo là đã đọc
 */
export const handleMarkAsRead = async (
  notificationId: number,
  employeeId: number,
) => {
  try {
    const response = await notificationApi.markAsRead(
      notificationId,
      employeeId,
    );
    return response.data;
  } catch (error: any) {
    console.error("Lỗi khi đánh dấu thông báo đã đọc:", error);
    throw error;
  }
};

/**
 * Helper function để đánh dấu tất cả thông báo là đã đọc
 */
export const handleMarkAllAsRead = async (employeeId: number) => {
  try {
    const response = await notificationApi.markAllAsRead(employeeId);
    return response.data;
  } catch (error: any) {
    console.error("Lỗi khi đánh dấu tất cả thông báo đã đọc:", error);
    throw error;
  }
};

/**
 * Helper function để gửi thông báo hệ thống
 */
export const handleSendSystemNotification = async (
  title: string,
  message: string,
  recipientType: string = "all",
  recipientId?: number,
  priority: string = "medium",
) => {
  try {
    const response = await notificationApi.sendSystemNotification({
      title,
      message,
      recipient_type: recipientType,
      recipient_id: recipientId,
      priority,
    });
    return response.data;
  } catch (error: any) {
    console.error("Lỗi khi gửi thông báo hệ thống:", error);
    throw error;
  }
};

// ==============================
// UTILITY FUNCTIONS - TEMPLATES
// ==============================

/**
 * Helper function để lấy danh sách templates
 */
export const handleGetAllTemplates = async (
  includeInactive: boolean = false,
): Promise<NotificationTemplate[]> => {
  try {
    const response = await notificationApi.getAllTemplates(includeInactive);
    return response.data.data;
  } catch (error: any) {
    console.error("Lỗi khi lấy danh sách templates:", error);
    throw error;
  }
};

/**
 * Helper function để tạo template mới
 */
export const handleCreateTemplate = async (
  data: NotificationTemplatePayload,
) => {
  try {
    const response = await notificationApi.createTemplate(data);
    return response.data;
  } catch (error: any) {
    console.error("Lỗi khi tạo template:", error);
    throw error;
  }
};

/**
 * Helper function để render template với dữ liệu
 */
export const handleRenderTemplate = async (
  templateCode: string,
  data: Record<string, any>,
): Promise<{ subject: string; message: string }> => {
  try {
    const response = await notificationApi.renderTemplate(templateCode, data);
    return response.data.data;
  } catch (error: any) {
    console.error("Lỗi khi render template:", error);
    throw error;
  }
};

// ==============================
// UTILITY FUNCTIONS - SETTINGS
// ==============================

/**
 * Helper function để lấy cài đặt thông báo của user
 */
export const handleGetUserSettings = async (
  employeeId: number,
): Promise<NotificationSetting> => {
  try {
    const response = await notificationApi.getUserSettings(employeeId);
    return response.data.data;
  } catch (error: any) {
    console.error("Lỗi khi lấy cài đặt thông báo:", error);
    throw error;
  }
};

/**
 * Helper function để cập nhật cài đặt thông báo của user
 */
export const handleUpdateUserSettings = async (
  employeeId: number,
  data: NotificationSettingPayload,
): Promise<NotificationSetting> => {
  try {
    const response = await notificationApi.updateUserSettings(employeeId, data);
    return response.data.data;
  } catch (error: any) {
    console.error("Lỗi khi cập nhật cài đặt thông báo:", error);
    throw error;
  }
};

/**
 * Helper function để reset cài đặt về mặc định
 */
export const handleResetUserSettings = async (
  employeeId: number,
): Promise<NotificationSetting> => {
  try {
    const response = await notificationApi.resetUserSettings(employeeId);
    return response.data.data;
  } catch (error: any) {
    console.error("Lỗi khi reset cài đặt thông báo:", error);
    throw error;
  }
};

/**
 * Helper function để kiểm tra user có nhận loại thông báo nào không
 */
export const handleCanReceiveNotification = async (
  employeeId: number,
  notificationType: string,
): Promise<boolean> => {
  try {
    const response = await notificationApi.canReceiveNotification(
      employeeId,
      notificationType,
    );
    return response.data.data.can_receive;
  } catch (error: any) {
    console.error("Lỗi khi kiểm tra khả năng nhận thông báo:", error);
    return true; // Mặc định cho phép nếu có lỗi
  }
};

/**
 * Helper function để kiểm tra thời gian không làm phiền
 */
export const handleIsQuietTime = async (
  employeeId: number,
): Promise<boolean> => {
  try {
    const response = await notificationApi.isQuietTime(employeeId);
    return response.data.data.is_quiet_time;
  } catch (error: any) {
    console.error("Lỗi khi kiểm tra thời gian không làm phiền:", error);
    return false; // Mặc định không phải giờ không làm phiền nếu có lỗi
  }
};

// ==============================
// NOTIFICATION MANAGEMENT FUNCTIONS
// ==============================

/**
 * Helper function để tạo và gửi thông báo ngay lập tức
 */
export const handleCreateAndSendNotification = async (
  data: NotificationPayload,
) => {
  try {
    // Tạo thông báo
    const createResponse = await notificationApi.create(data);
    const notification = createResponse.data.data;

    // Gửi thông báo
    await notificationApi.send(notification.id);

    return notification;
  } catch (error: any) {
    console.error("Lỗi khi tạo và gửi thông báo:", error);
    throw error;
  }
};

/**
 * Helper function để gửi thông báo từ template
 */
export const handleSendNotificationFromTemplate = async (
  templateCode: string,
  templateData: Record<string, any>,
  notificationData: Omit<NotificationPayload, "title" | "message">,
) => {
  try {
    // Render template
    const rendered = await handleRenderTemplate(templateCode, templateData);

    // Tạo và gửi thông báo
    const notification = await handleCreateAndSendNotification({
      ...notificationData,
      title: rendered.subject,
      message: rendered.message,
    });

    return notification;
  } catch (error: any) {
    console.error("Lỗi khi gửi thông báo từ template:", error);
    throw error;
  }
};

/**
 * Helper function để refresh số lượng thông báo chưa đọc (dùng cho real-time updates)
 */
export const refreshUnreadCount = async (
  employeeId: number,
  callback?: (count: number) => void,
) => {
  try {
    const count = await handleGetUnreadCount(employeeId);
    if (callback) {
      callback(count);
    }
    return count;
  } catch (error: any) {
    console.error("Lỗi khi refresh số lượng thông báo chưa đọc:", error);
    return 0;
  }
};

export default notificationApi;

// api/attendanceAdjustmentApi.ts
import type {
  AttendanceAdjustmentResponse,
  AttendanceAdjustmentFilter,
  BulkActionResponse,
  ApprovalImpactResponse,
  AdjustmentStatsResponse,
} from "../types/attendanceAdjustmentTypes";
import axiosClient from "./axiosClient";

const attendanceAdjustmentApi = {
  // ==============================
  // Lấy danh sách adjustments (có phân trang + filter)
  // GET /attendance-adjustments?page=1&limit=10&status=pending&...
  // ==============================
  getAllPaging: (filters: AttendanceAdjustmentFilter = {}) => {
    const params: Record<string, any> = {};

    if (filters.page !== undefined) params.page = filters.page;
    if (filters.limit !== undefined) params.limit = filters.limit;
    if (filters.employeeId !== undefined)
      params.employeeId = filters.employeeId;
    if (filters.status) params.status = filters.status;
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate) params.endDate = filters.endDate;
    if (filters.adjustmentType) params.adjustmentType = filters.adjustmentType;

    console.log("📡 API: Gọi getAllPaging với params:", params);

    return axiosClient.get<{
      success: boolean;
      statusCode: number;
      error: string | null;
      errorMessage?: string | null;
      message: string | null;
      data: AttendanceAdjustmentResponse[];
      total: number;
      totalItems?: number;
    }>("/attendance-adjustments", { params });
  },

  // ==============================
  // Lấy tất cả adjustments (không phân trang)
  // GET /attendance-adjustments
  // ==============================
  getAll: () => {
    return axiosClient.get<{
      success: boolean;
      statusCode: number;
      error: string | null;
      message: string | null;
      data: AttendanceAdjustmentResponse[];
      total: number;
    }>("/attendance-adjustments");
  },

  // ==============================
  // Lấy chi tiết 1 adjustment
  // GET /attendance-adjustments/:id
  // ==============================
  getById: (id: string | number) => {
    return axiosClient.get<{
      success: boolean;
      statusCode: number;
      error: string | null;
      errorMessage?: string | null;
      message: string | null;
      data: AttendanceAdjustmentResponse;
    }>(`/attendance-adjustments/${id}`);
  },

  // ==============================
  // Tạo mới adjustment - ĐÃ SỬA THEO CONTROLLER
  // POST /attendance-adjustments
  // ==============================
  create: (data: {
    employeeId: number;
    adjustmentDate: string;
    originalHours?: number;
    adjustedHours?: number;
    adjustmentType: string; // Chỉ là string, không cần enum cụ thể
    reason: string;
    requestedBy: number;
    checkinTime?: string | null;
    checkoutTime?: string | null;
    notes?: string;
  }) => {
    // Chuẩn hóa dữ liệu trước khi gửi
    const requestData = {
      employeeId: data.employeeId,
      adjustmentDate: data.adjustmentDate,
      originalHours: data.originalHours || 0,
      adjustedHours: data.adjustedHours || 8.0,
      adjustmentType: data.adjustmentType,
      reason: data.reason,
      requestedBy: data.requestedBy,
      checkinTime: data.checkinTime || null,
      checkoutTime: data.checkoutTime || null,
      notes: data.notes || data.reason,
    };

    console.log("📤 API: Sending create adjustment request:", requestData);

    return axiosClient.post<{
      success: boolean;
      statusCode: number;
      error: string | null;
      errorMessage?: string | null;
      message: string | null;
      data: AttendanceAdjustmentResponse;
    }>("/attendance-adjustments", requestData);
  },

  // ==============================
  // Cập nhật adjustment
  // PUT /attendance-adjustments/:id
  // ==============================
  update: (
    id: string | number,
    data: {
      originalHours?: number;
      adjustedHours?: number;
      adjustmentType?: string;
      reason?: string;
      checkinTime?: string;
      checkoutTime?: string;
      reviewNote?: string;
    },
  ) => {
    console.log(`📤 API: Updating adjustment ${id} with data:`, data);

    return axiosClient.put<{
      success: boolean;
      statusCode: number;
      error: string | null;
      errorMessage?: string | null;
      message: string | null;
      data: AttendanceAdjustmentResponse;
    }>(`/attendance-adjustments/${id}`, data);
  },

  // ==============================
  // Xóa adjustment
  // DELETE /attendance-adjustments/:id
  // ==============================
  delete: (id: string | number) => {
    console.log(`🗑️ API: Deleting adjustment ${id}`);

    return axiosClient.delete<{
      success: boolean;
      statusCode: number;
      error: string | null;
      errorMessage?: string | null;
      message: string | null;
    }>(`/attendance-adjustments/${id}`);
  },

  // ==============================
  // PHÊ DUYỆT & TỪ CHỐI
  // ==============================

  // Phê duyệt đơn giản (chỉ cập nhật status)
  // POST /attendance-adjustments/:id/approve
  approve: (id: string | number, approverId: number, reviewNote?: string) => {
    const requestData: any = { approverId };
    if (reviewNote !== undefined && reviewNote !== null) {
      requestData.reviewNote = reviewNote;
    }

    console.log(`✅ API: Approving adjustment ${id} with:`, requestData);

    return axiosClient.post<{
      success: boolean;
      statusCode: number;
      error: string | null;
      errorMessage?: string | null;
      message: string | null;
      data: AttendanceAdjustmentResponse;
    }>(`/attendance-adjustments/${id}/approve`, requestData);
  },

  // Phê duyệt với transaction
  // POST /attendance-adjustments/:id/approve-with-transaction
  approveWithTransaction: (
    id: string | number,
    approverId: number,
    reviewNote?: string,
  ) => {
    const requestData: any = { approverId };
    if (reviewNote !== undefined && reviewNote !== null) {
      requestData.reviewNote = reviewNote;
    }

    console.log(
      `🔄 API: Approving adjustment ${id} with transaction:`,
      requestData,
    );

    return axiosClient.post<{
      success: boolean;
      statusCode: number;
      error: string | null;
      errorMessage?: string | null;
      message: string | null;
      data: AttendanceAdjustmentResponse;
    }>(`/attendance-adjustments/${id}/approve-with-transaction`, requestData);
  },

  // Từ chối adjustment
  // POST /attendance-adjustments/:id/reject
  reject: (id: string | number, approverId: number, reviewNote?: string) => {
    const requestData: any = { approverId };
    if (reviewNote !== undefined && reviewNote !== null) {
      requestData.reviewNote = reviewNote;
    }

    console.log(`❌ API: Rejecting adjustment ${id} with:`, requestData);

    return axiosClient.post<{
      success: boolean;
      statusCode: number;
      error: string | null;
      errorMessage?: string | null;
      message: string | null;
      data: AttendanceAdjustmentResponse;
    }>(`/attendance-adjustments/${id}/reject`, requestData);
  },

  // ==============================
  // HÀNH ĐỘNG HÀNG LOẠT
  // ==============================

  // Phê duyệt hàng loạt đơn giản
  // POST /attendance-adjustments/bulk-approve
  bulkApprove: (ids: number[], approverId: number, reviewNote?: string) => {
    const requestData: any = { ids, approverId };
    if (reviewNote !== undefined && reviewNote !== null) {
      requestData.reviewNote = reviewNote;
    }

    console.log(`✅ API: Bulk approving adjustments:`, requestData);

    return axiosClient.post<{
      success: boolean;
      statusCode: number;
      error: string | null;
      errorMessage?: string | null;
      message: string | null;
      data: null;
      total: number;
    }>("/attendance-adjustments/bulk-approve", requestData);
  },

  // Phê duyệt hàng loạt với transaction
  // POST /attendance-adjustments/bulk-approve-with-transaction
  bulkApproveWithTransaction: (
    ids: number[],
    approverId: number,
    reviewNote?: string,
  ) => {
    const requestData: any = { ids, approverId };
    if (reviewNote !== undefined && reviewNote !== null) {
      requestData.reviewNote = reviewNote;
    }

    console.log(`🔄 API: Bulk approving with transaction:`, requestData);

    return axiosClient.post<{
      success: boolean;
      statusCode: number;
      error: string | null;
      errorMessage?: string | null;
      message: string | null;
      data: BulkActionResponse;
      total: number;
    }>("/attendance-adjustments/bulk-approve-with-transaction", requestData);
  },

  // Từ chối hàng loạt
  // POST /attendance-adjustments/bulk-reject
  bulkReject: (ids: number[], approverId: number, reviewNote?: string) => {
    const requestData: any = { ids, approverId };
    if (reviewNote !== undefined && reviewNote !== null) {
      requestData.reviewNote = reviewNote;
    }

    console.log(`❌ API: Bulk rejecting adjustments:`, requestData);

    return axiosClient.post<{
      success: boolean;
      statusCode: number;
      error: string | null;
      errorMessage?: string | null;
      message: string | null;
      data: null;
      total: number;
    }>("/attendance-adjustments/bulk-reject", requestData);
  },

  // Xóa hàng loạt
  // POST /attendance-adjustments/bulk-delete
  bulkDelete: (ids: number[]) => {
    console.log(`🗑️ API: Bulk deleting adjustments:`, ids);

    return axiosClient.post<{
      success: boolean;
      statusCode: number;
      error: string | null;
      errorMessage?: string | null;
      message: string | null;
      data: null;
      total: number;
    }>("/attendance-adjustments/bulk-delete", { ids });
  },

  // ==============================
  // 🆕 THÊM CÁC API MỚI
  // ==============================

  // Lấy thống kê adjustments
  // GET /attendance-adjustments/stats
  getStats: () => {
    return axiosClient.get<{
      success: boolean;
      statusCode: number;
      error: string | null;
      errorMessage?: string | null;
      message: string | null;
      data: AdjustmentStatsResponse;
    }>("/attendance-adjustments/stats");
  },

  // Export dữ liệu adjustments
  // GET /attendance-adjustments/export
  exportData: (filters: AttendanceAdjustmentFilter = {}) => {
    const params: Record<string, any> = {};

    if (filters.employeeId !== undefined)
      params.employeeId = filters.employeeId;
    if (filters.status) params.status = filters.status;
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate) params.endDate = filters.endDate;
    if (filters.adjustmentType) params.adjustmentType = filters.adjustmentType;

    console.log("📤 API: Exporting data with filters:", params);

    return axiosClient.get<{
      success: boolean;
      statusCode: number;
      error: string | null;
      errorMessage?: string | null;
      message: string | null;
      data: any[];
    }>("/attendance-adjustments/export", { params });
  },

  // Rollback adjustment (khẩn cấp)
  // POST /attendance-adjustments/:id/rollback
  rollback: (id: string | number) => {
    console.log(`↩️ API: Rollback adjustment ${id}`);

    return axiosClient.post<{
      success: boolean;
      statusCode: number;
      error: string | null;
      errorMessage?: string | null;
      message: string | null;
    }>(`/attendance-adjustments/${id}/rollback`);
  },

  // ==============================
  // XEM ẢNH HƯỞNG PHÊ DUYỆT
  // GET /attendance-adjustments/:id/approval-impact
  // ==============================
  getApprovalImpact: (id: string | number) => {
    return axiosClient.get<{
      success: boolean;
      statusCode: number;
      error: string | null;
      errorMessage?: string | null;
      message: string | null;
      data: {
        adjustment: AttendanceAdjustmentResponse;
        impact: ApprovalImpactResponse;
      };
    }>(`/attendance-adjustments/${id}/approval-impact`);
  },

  // ==============================
  // 🆕 API TESTING & DEBUG
  // ==============================

  // Test connection
  testConnection: () => {
    return axiosClient.get<{
      success: boolean;
      message: string;
    }>("/attendance-adjustments/test/connection");
  },

  // Validate data before create
  validate: (data: any) => {
    return axiosClient.post<{
      success: boolean;
      valid: boolean;
      errors: string[];
      message: string;
    }>("/attendance-adjustments/validate", data);
  },
};

// Alias để dễ dùng trong component
export const {
  getAllPaging,
  getAll,
  getById,
  create,
  update,
  delete: deleteAdjustment,
  approve,
  approveWithTransaction,
  reject,
  bulkApprove,
  bulkApproveWithTransaction,
  bulkReject,
  bulkDelete,
  getStats,
  exportData,
  rollback,
  getApprovalImpact,
  testConnection,
  validate,
} = attendanceAdjustmentApi;

// Export các hàm thường dùng
export const approveAdjustment = attendanceAdjustmentApi.approve;
export const approveAdjustmentWithTransaction =
  attendanceAdjustmentApi.approveWithTransaction;
export const rejectAdjustment = attendanceAdjustmentApi.reject;
export const createAdjustment = attendanceAdjustmentApi.create;
export const getAdjustmentStats = attendanceAdjustmentApi.getStats;
export const exportAdjustments = attendanceAdjustmentApi.exportData;
export const rollbackAdjustment = attendanceAdjustmentApi.rollback;
export const testAdjustmentConnection = attendanceAdjustmentApi.testConnection;
export const validateAdjustment = attendanceAdjustmentApi.validate;

// Helper function để xử lý lỗi thống nhất
export const handleApiError = (error: any): string => {
  console.error("❌ API Error:", error);

  if (error.response) {
    // Server responded with error status
    const { data } = error.response;
    return (
      data.errorMessage ||
      data.error ||
      data.message ||
      `Lỗi ${error.response.status}: ${error.response.statusText}`
    );
  } else if (error.request) {
    // No response received
    return "Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối mạng.";
  } else {
    // Something happened in setting up the request
    return error.message || "Lỗi không xác định khi gọi API";
  }
};

// Helper function để xử lý response thành công
export const handleApiSuccess = (response: any): any => {
  if (response.data && response.data.success) {
    return response.data;
  } else {
    throw new Error(response.data?.errorMessage || "Request không thành công");
  }
};

// Wrapper functions với error handling
export const safeApiCall = async <T>(
  apiCall: () => Promise<T>,
  onSuccess?: (data: T) => void,
  onError?: (error: string) => void,
): Promise<T | null> => {
  try {
    const response = await apiCall();
    const result = handleApiSuccess(response);

    if (onSuccess) {
      onSuccess(result);
    }

    return result;
  } catch (error: any) {
    const errorMessage = handleApiError(error);
    console.error("API call failed:", errorMessage);

    if (onError) {
      onError(errorMessage);
    }

    return null;
  }
};

export default attendanceAdjustmentApi;

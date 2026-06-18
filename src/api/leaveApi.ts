// src/api/leaveApi.ts
import axiosClient from "./axiosClient";

// ==============================
// INTERFACES - GIỮ NGUYÊN
// ==============================
export interface LeaveType {
  id: number;
  name: string;
  code: string;
  description: string;
  defaultDays: number;
  isPaid: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LeaveRequest {
  id: number;
  employeeId: number;
  leaveTypeId: number;
  startDate: string;
  endDate: string;
  daysTaken: string;
  reason: string;
  status: string;
  approvedBy?: number;
  approvedAt?: string;
  approvalNotes?: string;
  rejectionReason?: string;
  cancelledBy?: number;
  cancelledAt?: string;
  createdAt: string;
  updatedAt: string;

  // Các trường relation
  leaveEmployee?: {
    id: number;
    employee_code?: string;
    employeeCode?: string;
    full_name?: string;
    fullName?: string;
    email: string;
    employeeDepartment?: {
      id: number;
      name: string;
    };
    department?: {
      id: number;
      name: string;
    };
  };

  employee?: {
    id: number;
    employee_code?: string;
    employeeCode?: string;
    full_name?: string;
    fullName?: string;
    email: string;
    employeeDepartment?: {
      id: number;
      name: string;
    };
    department?: {
      id: number;
      name: string;
    };
  };

  leaveType?: {
    id: number;
    name: string;
    code: string;
  };
}

export interface LeavePayload {
  employeeId: number;
  leaveTypeId: number;
  startDate: string;
  endDate: string;
  reason?: string;
  status?: string;
}

export interface LeaveFilterDTO {
  // Các field cho filter thông thường
  employeeName?: string;
  departmentName?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  leaveTypeId?: number;
  departmentId?: number;

  // Các field cho export (phải khớp với backend)
  employeeIds?: number[];
  leaveTypeIds?: number[];
  startDateFrom?: string;
  startDateTo?: string;

  // Field cho export selected
  selectedIds?: number[];

  // Phân trang
  page?: number;
  pageSize?: number;
}

export interface LeaveResponse {
  success: boolean;
  statusCode: number;
  errorCode: string | null;
  errorMessage: string | null;
  data: LeaveRequest[];
  totalItems?: number;
  totalPages?: number;
  currentPage?: number;
}

export interface SingleLeaveResponse {
  success: boolean;
  statusCode: number;
  errorCode: string | null;
  errorMessage: string | null;
  data: LeaveRequest;
}

export interface ExportExcelResponse {
  success: boolean;
  statusCode: number;
  errorCode: string | null;
  errorMessage: string | null;
  data?: {
    buffer: ArrayBuffer;
    fileName: string;
  };
}

export interface ImportExcelResponse {
  success: boolean;
  statusCode: number;
  errorCode: string | null;
  errorMessage: string | null;
  data?: {
    total: number;
    success: number;
    failed: number;
    errors: Array<{
      row: number;
      error: string;
    }>;
  };
}

// ==============================
// APPROVAL INTERFACES - THÊM MỚI
// ==============================
export interface ApproveLeavePayload {
  approvedBy: number;
  notes?: string;
}

export interface RejectLeavePayload {
  approvedBy: number;
  reason: string;
}

export interface CancelLeavePayload {
  cancelledBy: number;
}

export interface BulkApprovePayload {
  ids: number[];
  approvedBy: number;
  notes?: string;
}

export interface BulkRejectPayload {
  ids: number[];
  approvedBy: number;
  reason: string;
}

export interface BulkCancelPayload {
  ids: number[];
  cancelledBy: number;
}

// ==============================
// LEAVE BALANCE INTERFACES - THÊM MỚI
// ==============================
export interface LeaveBalance {
  leaveTypeId: number;
  leaveTypeName: string;
  totalDays: number;
  usedDays: number;
  remainingDays: number;
  maxDays?: number;
}

export interface LeaveBalanceSummary {
  totalAvailable: number;
  totalUsed: number;
  totalRemaining: number;
}

export interface LeaveBalanceResponse {
  success: boolean;
  statusCode: number;
  errorCode: string | null;
  errorMessage: string | null;
  data: {
    balances: LeaveBalance[];
    summary: LeaveBalanceSummary;
    employeeId: number;
    year: number;
  };
}

// ==============================
// API CALLS - CẬP NHẬT THEO BACKEND
// ==============================
export const leaveApi = {
  // ===== CRUD OPERATIONS =====
  getAll: (page: number = 1, pageSize: number = 10) =>
    axiosClient.get(`leaves`, { params: { page, pageSize } }),

  getById: (id: number) => axiosClient.get(`leaves/${id}`),

  create: (data: LeavePayload) => axiosClient.post(`es`, data),

  update: (id: number, data: Partial<LeavePayload>) =>
    axiosClient.put(`leaves/${id}`, data),

  delete: (id: number) => axiosClient.delete(`leaves/${id}`),

  // ===== FILTER OPERATIONS =====
  getByEmployeeId: (
    employeeId: number,
    page: number = 1,
    pageSize: number = 10,
  ) =>
    axiosClient.get(`leaves/employee/${employeeId}`, {
      params: { page, pageSize },
    }),

  getByLeaveTypeId: (
    leaveTypeId: number,
    page: number = 1,
    pageSize: number = 10,
  ) =>
    axiosClient.get(`leaves`, {
      params: {
        leaveTypeId,
        page,
        pageSize,
      },
    }),

  getByDateRange: (
    startDate: string,
    endDate: string,
    page: number = 1,
    pageSize: number = 10,
  ) =>
    axiosClient.get(`es`, {
      params: {
        startDateFrom: startDate,
        startDateTo: endDate,
        page,
        pageSize,
      },
    }),

  // 🟪 SỬA: Sử dụng endpoint đúng từ backend
  getByFilter: (
    filter: LeaveFilterDTO = {},
    page: number = 1,
    pageSize: number = 10,
  ) => {
    const params: any = {
      page,
      pageSize,
      ...filter,
    };

    // Đổi tên param để phù hợp với backend
    if (params.startDate) {
      params.startDateFrom = params.startDate;
      delete params.startDate;
    }
    if (params.endDate) {
      params.startDateTo = params.endDate;
      delete params.endDate;
    }

    Object.keys(params).forEach((key) => {
      if (params[key] === undefined || params[key] === "") delete params[key];
    });

    return axiosClient.get(`leaves/filter`, { params });
  },

  // ===== APPROVAL OPERATIONS - THÊM MỚI =====
  approve: (id: number, data: ApproveLeavePayload) =>
    axiosClient.post(`leaves/${id}/approve`, data),

  reject: (id: number, data: RejectLeavePayload) =>
    axiosClient.post(`leaves/${id}/reject`, data),

  cancel: (id: number, data: CancelLeavePayload) =>
    axiosClient.post(`leaves/${id}/cancel`, data),

  // ===== BULK APPROVAL OPERATIONS - THÊM MỚI =====
  bulkApprove: (data: BulkApprovePayload) =>
    axiosClient.post(`leaves/bulk/approve`, data),

  bulkReject: (data: BulkRejectPayload) =>
    axiosClient.post(`leaves/bulk/reject`, data),

  bulkCancel: (data: BulkCancelPayload) =>
    axiosClient.post(`leaves/bulk/cancel`, data),

  // ===== LEAVE TYPE OPERATIONS =====
  getLeaveTypes: () => axiosClient.get(`leave-types`),

  createLeaveType: (data: Partial<LeaveType>) =>
    axiosClient.post(`leave-types`, data),

  updateLeaveType: (id: number, data: Partial<LeaveType>) =>
    axiosClient.put(`leave-types/${id}`, data),

  deleteLeaveType: (id: number) => axiosClient.delete(`leave-types/${id}`),

  // ===== EXPORT/IMPORT OPERATIONS =====
  exportToExcel: (filter: LeaveFilterDTO = {}) => {
    const params: any = { ...filter };
    Object.keys(params).forEach((key) => {
      if (params[key] === undefined || params[key] === "") delete params[key];
    });

    return axiosClient.get(`leaves/export-excel`, {
      params,
      responseType: "blob",
    });
  },

  importFromExcel: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    return axiosClient.post(`leaves/import-excel`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },

  downloadTemplate: () =>
    axiosClient.get(`leaves/template`, {
      responseType: "blob",
    }),

  // ===== LEAVE BALANCE OPERATIONS =====
  getLeaveBalance: (employeeId: number, year?: number) => {
    const params: any = { year };
    if (year === undefined) delete params.year;

    return axiosClient.get(`leaves/employee/${employeeId}/balance`, {
      params,
    });
  },

  getMyLeaveBalance: (year?: number) => {
    const params: any = { year };
    if (year === undefined) delete params.year;

    return axiosClient.get(`leaves/my/balance`, {
      params,
    });
  },

  // ===== STATISTICS OPERATIONS - THÊM MỚI =====
  getStatistics: (
    filters: {
      year?: number;
      month?: number;
      departmentId?: number;
      leaveTypeId?: number;
    } = {},
  ) => {
    const params: any = { ...filters };
    Object.keys(params).forEach((key) => {
      if (params[key] === undefined) delete params[key];
    });

    return axiosClient.get(`leaves/statistics`, { params });
  },

  getEmployeeStatistics: (employeeId: number, year?: number) => {
    const params: any = { year };
    if (year === undefined) delete params.year;

    return axiosClient.get(`leaves/employee/${employeeId}/statistics`, {
      params,
    });
  },

  // ===== DASHBOARD OPERATIONS - THÊM MỚI =====
  getDashboardData: (
    filters: {
      startDate?: string;
      endDate?: string;
      departmentId?: number;
    } = {},
  ) => {
    const params: any = { ...filters };
    Object.keys(params).forEach((key) => {
      if (params[key] === undefined) delete params[key];
    });

    return axiosClient.get(`leaves/dashboard`, { params });
  },

  // ===== VALIDATION OPERATIONS - THÊM MỚI =====
  validateLeave: (data: {
    employeeId: number;
    startDate: string;
    endDate: string;
    leaveTypeId: number;
    excludeLeaveId?: number;
  }) => axiosClient.post(`leaves/validate`, data),

  // ===== BULK DELETE OPERATIONS - THÊM MỚI =====
  bulkDelete: (ids: number[]) =>
    axiosClient.post(`leaves/bulk/delete`, { ids }),
};

// ==============================
// UTILITY FUNCTIONS
// ==============================

// Helper function để download file từ blob
export const downloadBlob = (blob: Blob, fileName: string) => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

// Helper function để xử lý export Excel
export const handleExportExcel = async (filters: LeaveFilterDTO = {}) => {
  try {
    // Tạo params riêng cho API export
    const apiParams: any = {};

    // 👈 XỬ LÝ selectedIds - ƯU TIÊN
    if (filters.selectedIds && filters.selectedIds.length > 0) {
      apiParams.selectedIds = filters.selectedIds.join(",");
    } else {
      // 👈 CHUYỂN ĐỔI FILTER FRONTEND -> BACKEND

      // Chuyển employeeName -> employeeIds (nếu cần, hoặc giữ nguyên nếu backend hỗ trợ)
      if (filters.employeeName) {
        apiParams.employeeName = filters.employeeName;
      }

      // Chuyển departmentName -> departmentId (nếu cần)
      if (filters.departmentName) {
        apiParams.departmentName = filters.departmentName;
      }

      // Chuyển status
      if (filters.status) {
        apiParams.status = filters.status;
      }

      // Chuyển date range
      if (filters.startDate) {
        apiParams.startDateFrom = filters.startDate;
      }
      if (filters.endDate) {
        apiParams.startDateTo = filters.endDate;
      }

      // Chuyển leaveTypeId -> leaveTypeIds
      if (filters.leaveTypeId) {
        apiParams.leaveTypeId = filters.leaveTypeId;
      }

      // Chuyển departmentId
      if (filters.departmentId) {
        apiParams.departmentId = filters.departmentId;
      }
    }

    console.log("Export API params:", apiParams);

    const response = await leaveApi.exportToExcel(apiParams);

    // Tạo filename với timestamp và thông tin selection
    const timestamp = new Date().toISOString().split("T")[0];
    let fileName = `danh-sach-don-nghi-phep-${timestamp}.xlsx`;

    if (filters.selectedIds && filters.selectedIds.length > 0) {
      fileName = `don-nghi-phep-da-chon-${filters.selectedIds.length}-${timestamp}.xlsx`;
    }

    // Download file
    downloadBlob(response.data, fileName);

    return { success: true, fileName };
  } catch (error: any) {
    console.error("Lỗi khi export Excel:", error);
    return {
      success: false,
      error: error.response?.data?.message || error.message,
    };
  }
};

// Helper function để xử lý import Excel
export const handleImportExcel = async (file: File) => {
  try {
    const response = await leaveApi.importFromExcel(file);
    return response.data;
  } catch (error: any) {
    console.error("Lỗi khi import Excel:", error);
    throw error;
  }
};

// Helper function để download template
export const handleDownloadTemplate = async () => {
  try {
    const response = await leaveApi.downloadTemplate();

    const fileName = "template-nhap-don-nghi-phep.xlsx";
    downloadBlob(response.data, fileName);

    return { success: true, fileName };
  } catch (error: any) {
    console.error("Lỗi khi download template:", error);
    return { success: false, error: error.message };
  }
};

// ==============================
// NEW HELPER FUNCTIONS FOR APPROVAL
// ==============================

// Helper function để phê duyệt đơn
export const handleApproveLeave = async (
  id: number,
  approvedBy: number,
  notes?: string,
) => {
  try {
    const payload: ApproveLeavePayload = { approvedBy };
    if (notes) {
      payload.notes = notes;
    }

    const response = await leaveApi.approve(id, payload);
    return {
      success: true,
      data: response.data,
    };
  } catch (error: any) {
    console.error("Lỗi khi phê duyệt đơn:", error);
    return {
      success: false,
      error: error.response?.data?.message || error.message,
    };
  }
};

// Helper function để từ chối đơn
export const handleRejectLeave = async (
  id: number,
  approvedBy: number,
  reason: string,
) => {
  try {
    const payload: RejectLeavePayload = { approvedBy, reason };
    const response = await leaveApi.reject(id, payload);
    return {
      success: true,
      data: response.data,
    };
  } catch (error: any) {
    console.error("Lỗi khi từ chối đơn:", error);
    return {
      success: false,
      error: error.response?.data?.message || error.message,
    };
  }
};

// Helper function để hủy đơn
export const handleCancelLeave = async (id: number, cancelledBy: number) => {
  try {
    const payload: CancelLeavePayload = { cancelledBy };
    const response = await leaveApi.cancel(id, payload);
    return {
      success: true,
      data: response.data,
    };
  } catch (error: any) {
    console.error("Lỗi khi hủy đơn:", error);
    return {
      success: false,
      error: error.response?.data?.message || error.message,
    };
  }
};

// Helper function để phê duyệt hàng loạt
export const handleBulkApprove = async (
  ids: number[],
  approvedBy: number,
  notes?: string,
) => {
  try {
    const payload: BulkApprovePayload = { ids, approvedBy };
    if (notes) {
      payload.notes = notes;
    }

    const response = await leaveApi.bulkApprove(payload);
    return {
      success: true,
      data: response.data,
    };
  } catch (error: any) {
    console.error("Lỗi khi phê duyệt hàng loạt:", error);
    return {
      success: false,
      error: error.response?.data?.message || error.message,
    };
  }
};

// Helper function để từ chối hàng loạt
export const handleBulkReject = async (
  ids: number[],
  approvedBy: number,
  reason: string,
) => {
  try {
    const payload: BulkRejectPayload = { ids, approvedBy, reason };
    const response = await leaveApi.bulkReject(payload);
    return {
      success: true,
      data: response.data,
    };
  } catch (error: any) {
    console.error("Lỗi khi từ chối hàng loạt:", error);
    return {
      success: false,
      error: error.response?.data?.message || error.message,
    };
  }
};

// Helper function để hủy hàng loạt
export const handleBulkCancel = async (ids: number[], cancelledBy: number) => {
  try {
    const payload: BulkCancelPayload = { ids, cancelledBy };
    const response = await leaveApi.bulkCancel(payload);
    return {
      success: true,
      data: response.data,
    };
  } catch (error: any) {
    console.error("Lỗi khi hủy hàng loạt:", error);
    return {
      success: false,
      error: error.response?.data?.message || error.message,
    };
  }
};

// Helper function để xóa hàng loạt
export const handleBulkDelete = async (ids: number[]) => {
  try {
    const response = await leaveApi.bulkDelete(ids);
    return {
      success: true,
      data: response.data,
    };
  } catch (error: any) {
    console.error("Lỗi khi xóa hàng loạt:", error);
    return {
      success: false,
      error: error.response?.data?.message || error.message,
    };
  }
};

// Helper function để validate đơn
export const handleValidateLeave = async (data: {
  employeeId: number;
  startDate: string;
  endDate: string;
  leaveTypeId: number;
  excludeLeaveId?: number;
}) => {
  try {
    const response = await leaveApi.validateLeave(data);
    return {
      success: true,
      data: response.data,
    };
  } catch (error: any) {
    console.error("Lỗi khi validate đơn:", error);
    return {
      success: false,
      error: error.response?.data?.message || error.message,
    };
  }
};

// Helper function để lấy số ngày phép
export const handleGetLeaveBalance = async (
  employeeId: number,
  year?: number,
) => {
  try {
    const response = await leaveApi.getLeaveBalance(employeeId, year);
    return {
      success: true,
      data: response.data,
    };
  } catch (error: any) {
    console.error("Lỗi khi lấy số ngày phép:", error);
    return {
      success: false,
      error: error.response?.data?.message || error.message,
    };
  }
};

// Helper function để lấy số ngày phép của bản thân
export const handleGetMyLeaveBalance = async (year?: number) => {
  try {
    const response = await leaveApi.getMyLeaveBalance(year);
    return {
      success: true,
      data: response.data,
    };
  } catch (error: any) {
    console.error("Lỗi khi lấy số ngày phép của bản thân:", error);
    return {
      success: false,
      error: error.response?.data?.message || error.message,
    };
  }
};

export default leaveApi;

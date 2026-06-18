// api/attendanceApprovalApi.ts
import axiosClient from "./axiosClient";

export interface AttendanceApproval {
  id: number;
  attendanceId: number;
  approverId: number;
  approvalType: "regular" | "overtime" | "adjustment";
  oldData?: object | null;
  newData?: object | null;
  approvalStatus: "pending" | "approved" | "rejected";
  requestDate: string;
  approvalDate?: string | null;
  comments?: string | null;
  createdAt?: string;
  updatedAt?: string;

  // Relations
  approvalAttendance?: any;
  approvalApprover?: any;
}

export interface AttendanceApprovalPayload {
  attendanceId: number;
  approverId: number;
  approvalType?: "regular" | "overtime" | "adjustment";
  oldData?: object | null;
  newData?: object | null;
  comments?: string;
}

export interface AttendanceApprovalStatusPayload {
  approvalStatus: "approved" | "rejected";
  comments?: string;
}

export interface AttendanceApprovalSearchDTO {
  employeeName?: string;
  departmentId?: number;
  approvalType?: "regular" | "overtime" | "adjustment";
  approvalStatus?: "pending" | "approved" | "rejected";
  approverId?: number;
  startDate?: string;
  endDate?: string;
}

// ==============================
// API CALLS
// ==============================

export const attendanceApprovalApi = {
  getAllPaging: (page: number = 1, pageSize: number = 10) => {
    return axiosClient.get(`/attendance-approvals/all/page`, {
      params: { page, pageSize },
    });
  },

  getAllFilter: (
    page: number = 1,
    pageSize: number = 10,
    filter?: AttendanceApprovalSearchDTO,
  ) => {
    const params: any = {
      page,
      pageSize,
    };

    if (filter) {
      Object.entries(filter).forEach(([key, value]) => {
        if (value !== undefined && value !== "") {
          params[key] = value;
        }
      });
    }

    return axiosClient.get(`/attendance-approvals/all/page`, { params });
  },

  getById: (id: number) => {
    return axiosClient.get(`/attendance-approvals/${id}`);
  },

  create: (data: AttendanceApprovalPayload) => {
    return axiosClient.post(`/attendance-approvals`, data);
  },

  updateStatus: (id: number, data: AttendanceApprovalStatusPayload) => {
    return axiosClient.put(`/attendance-approvals/${id}/status`, data);
  },

  delete: (id: number) => {
    return axiosClient.delete(`/attendance-approvals/${id}`);
  },

  /**
   * 🟩 Thống kê trạng thái
   * Backend: GET /attendance-approvals/stats
   */
  getStats: (approverId?: number) => {
    const params = approverId ? { approverId } : {};
    return axiosClient.get(`/attendance-approvals/stats`, { params });
  },

  /**
   * 🟦 Lấy danh sách chờ phê duyệt của một người
   * Backend: GET /attendance-approvals/pending/:approverId
   */
  getPendingByApprover: (
    approverId: number,
    page: number = 1,
    pageSize: number = 10,
  ) => {
    return axiosClient.get(`/attendance-approvals/pending/${approverId}`, {
      params: { page, pageSize },
    });
  },

  /**
   * 🟪 Phê duyệt hàng loạt
   * Backend: POST /attendance-approvals/bulk-approve
   */
  bulkApprove: (ids: number[], comments?: string) => {
    return axiosClient.post(`/attendance-approvals/bulk-approve`, {
      ids,
      comments,
    });
  },

  /**
   * 🟪 Từ chối hàng loạt
   * Backend: POST /attendance-approvals/bulk-reject
   */
  bulkReject: (ids: number[], comments?: string) => {
    return axiosClient.post(`/attendance-approvals/bulk-reject`, {
      ids,
      comments,
    });
  },

  /**
   * 🟦 Tạo yêu cầu điều chỉnh
   * Backend: POST /attendance-approvals/adjustment
   */
  createAdjustment: (
    attendanceId: number,
    approverId: number,
    adjustmentData: {
      originalData: any;
      adjustedData: any;
      reason: string;
      adjustmentType:
        | "missing_checkin"
        | "missing_checkout"
        | "time_correction"
        | "manual_entry";
    },
  ) => {
    return axiosClient.post(`/attendance-approvals/adjustment`, {
      attendanceId,
      approverId,
      ...adjustmentData,
    });
  },

  /**
   * 🟦 Tạo yêu cầu tăng ca
   * Backend: POST /attendance-approvals/overtime
   */
  createOvertime: (
    attendanceId: number,
    approverId: number,
    overtimeData: {
      originalOvertime: number;
      requestedOvertime: number;
      reason: string;
    },
  ) => {
    return axiosClient.post(`/attendance-approvals/overtime`, {
      attendanceId,
      approverId,
      ...overtimeData,
    });
  },

  /**
   * 🟪 Xuất file Excel
   * Backend: GET /attendance-approvals/export-excel
   */
  exportToExcel: (params?: AttendanceApprovalSearchDTO) => {
    return axiosClient.get("/attendance-approvals/export-excel", {
      params,
      responseType: "blob",
    });
  },
};

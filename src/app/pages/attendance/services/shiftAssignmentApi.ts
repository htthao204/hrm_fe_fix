// src/pages/shift-assignment/services/shiftAssignmentApi.ts
import axiosClient from "../../../../api/axiosClient";
import type {
  BulkCreateShiftAssignmentData,
  ShiftAssignmentQueryParams,
  ShiftAssignmentResponse,
} from "../shift-assignment/components/shiftAssignmentTypes";
import type { ShiftAssignment } from "../shift-assignment/ShiftAssignmentPage";
import type {
  CreateShiftAssignmentData,
  UpdateShiftAssignmentData,
} from "../timeadjustment/shiftAssignmentTypes";

export const shiftAssignmentApi = {
  /**
   * Lấy tất cả phân ca với phân trang và filter
   */
  getAll: (
    params?: ShiftAssignmentQueryParams
  ): Promise<ShiftAssignmentResponse> =>
    axiosClient.get("/shift-assignments", { params }),

  /**
   * Lấy phân ca theo ID
   */
  getById: (id: number): Promise<ShiftAssignmentResponse> =>
    axiosClient.get(`/shift-assignments/${id}`),

  /**
   * Lấy phân ca theo nhân viên
   */
  getByEmployee: (
    employeeId: number,
    params?: { startDate?: string; endDate?: string }
  ): Promise<ShiftAssignmentResponse> =>
    axiosClient.get(`/shift-assignments/employee/${employeeId}`, { params }),

  /**
   * Lấy phân ca theo ngày
   */
  getByDate: (date: string): Promise<ShiftAssignmentResponse> =>
    axiosClient.get(`/shift-assignments/date/${date}`),

  /**
   * Lấy phân ca theo nhân viên và ngày
   */
  getByEmployeeAndDate: (
    employeeId: number,
    date: string
  ): Promise<ShiftAssignmentResponse> =>
    axiosClient.get(`/shift-assignments/employee/${employeeId}/date/${date}`),

  /**
   * Lấy phân ca theo phòng ban
   */
  getByDepartment: (
    department: string,
    params?: { date?: string }
  ): Promise<ShiftAssignmentResponse> =>
    axiosClient.get(`/shift-assignments/department/${department}`, { params }),

  /**
   * Lấy phân ca theo ca làm
   */
  getByShift: (
    shiftId: number,
    params?: { date?: string }
  ): Promise<ShiftAssignmentResponse> =>
    axiosClient.get(`/shift-assignments/shift/${shiftId}`, { params }),

  /**
   * Tạo phân ca mới
   */
  create: (data: CreateShiftAssignmentData): Promise<ShiftAssignmentResponse> =>
    axiosClient.post("/shift-assignments", data),

  /**
   * Cập nhật phân ca
   */
  update: (
    id: number,
    data: UpdateShiftAssignmentData
  ): Promise<ShiftAssignmentResponse> =>
    axiosClient.put(`/shift-assignments/${id}`, data),

  /**
   * Xóa phân ca
   */
  delete: (id: number): Promise<ShiftAssignmentResponse> =>
    axiosClient.delete(`/shift-assignments/${id}`),

  /**
   * Tạo nhiều phân ca cùng lúc
   */
  bulkCreate: (
    data: BulkCreateShiftAssignmentData
  ): Promise<ShiftAssignmentResponse> =>
    axiosClient.post("/shift-assignments/bulk", data),

  /**
   * Cập nhật trạng thái phân ca
   */
  updateStatus: (
    id: number,
    status: string
  ): Promise<ShiftAssignmentResponse> =>
    axiosClient.patch(`/shift-assignments/${id}/status`, { status }),

  /**
   * Cập nhật nhiều trạng thái cùng lúc
   */
  bulkUpdateStatus: (
    ids: number[],
    status: string
  ): Promise<ShiftAssignmentResponse> =>
    axiosClient.patch("/shift-assignments/bulk-status", { ids, status }),

  /**
   * Lấy phân ca trong khoảng thời gian
   */
  getByDateRange: (
    startDate: string,
    endDate: string,
    params?: { department?: string; shiftId?: number }
  ): Promise<ShiftAssignmentResponse> =>
    axiosClient.get("/shift-assignments/date-range", {
      params: { startDate, endDate, ...params },
    }),

  /**
   * Lấy thống kê phân ca
   */
  getStats: (params?: {
    date?: string;
    department?: string;
  }): Promise<{
    success: boolean;
    data: {
      total: number;
      scheduled: number;
      working: number;
      completed: number;
      cancelled: number;
      byDepartment: Record<string, number>;
      byShift: Record<string, number>;
    };
  }> => axiosClient.get("/shift-assignments/stats", { params }),

  /**
   * Kiểm tra trùng lặp phân ca
   */
  checkConflict: (data: {
    employeeId: number;
    shiftId: number;
    workDate: string;
    excludeId?: number;
  }): Promise<{
    success: boolean;
    data: {
      hasConflict: boolean;
      conflictingAssignment?: ShiftAssignment;
    };
  }> => axiosClient.post("/shift-assignments/check-conflict", data),

  /**
   * Sao chép phân ca từ ngày này sang ngày khác
   */
  copyAssignments: (
    fromDate: string,
    toDate: string,
    options?: {
      overwrite?: boolean;
      department?: string;
    }
  ): Promise<ShiftAssignmentResponse> =>
    axiosClient.post("/shift-assignments/copy", {
      fromDate,
      toDate,
      ...options,
    }),

  /**
   * Xuất dữ liệu phân ca
   */
  exportData: (params: ShiftAssignmentQueryParams): Promise<Blob> =>
    axiosClient.get("/shift-assignments/export", {
      params,
      responseType: "blob",
    }),

  /**
   * Import dữ liệu phân ca
   */
  importData: (formData: FormData): Promise<ShiftAssignmentResponse> =>
    axiosClient.post("/shift-assignments/import", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }),
};

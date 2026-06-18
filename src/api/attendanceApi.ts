import axiosClient from "./axiosClient";

export interface AttendanceRecord {
  id: number;
  employeeId: number;
  workDate: string;
  checkIn: string;
  checkOut: string;
  status: "present" | "absent" | "late" | "early_leave" | "half_day";
  notes?: string;
  createdAt: string;
  updatedAt: string;

  // Relations
  employee?: {
    id: number;
    fullName: string;
    employeeCode: string;
    department?: {
      id: number;
      name: string;
    };
    position?: string;
  };
  workShift?: {
    id: number;
    name: string;
    startTime: string;
    endTime: string;
  };
}

export interface AttendanceRecordPayload {
  employeeId: number;
  workDate: string;
  checkIn?: string;
  checkOut?: string;
  status: "present" | "absent" | "late" | "early_leave" | "half_day";
  notes?: string;
  workShiftId?: number;
}

export interface AttendanceStatusPayload {
  status: "present" | "absent" | "late" | "early_leave" | "half_day";
}

export interface AttendanceSearchDTO {
  employeeName?: string;
  department?: string;
  status?: "present" | "absent" | "late" | "early_leave" | "half_day";
  dateRange?: "today" | "week" | "month" | "all";
  dateFrom?: string;
  dateTo?: string;
}

export interface AttendanceStatistics {
  total: number;
  present: number;
  absent: number;
  late: number;
  earlyLeave: number;
  halfDay: number;
  totalHours: number;
}

export interface ImportResult {
  successCount: number;
  failedCount: number;
  errors: string[];
}

export interface BulkOperationResult {
  successCount: number;
  failedCount: number;
  errors: string[];
}

// ==============================
// API CALLS
// ==============================

export const attendanceDataApi = {
  /**
   * 🟩 Lấy danh sách chấm công (phân trang)
   * Backend: GET /attendance
   */
  getAll: (page: number = 1, pageSize: number = 10) => {
    return axiosClient.get(`/attendance`, {
      params: { page, pageSize },
    });
  },

  /**
   * 🟩 Lấy danh sách chấm công với filter
   * Backend: GET /attendance
   */
  getByFilter: (
    page: number = 1,
    pageSize: number = 10,
    filter?: AttendanceSearchDTO,
  ) => {
    const params: any = {
      page,
      pageSize,
    };

    if (filter) {
      Object.entries(filter).forEach(([key, value]) => {
        if (value !== undefined && value !== "" && value !== "all") {
          params[key] = value;
        }
      });
    }

    return axiosClient.get(`/attendance`, { params });
  },

  /**
   * 🟩 Lấy chi tiết chấm công theo ID
   * Backend: GET /attendance/:id
   */
  getById: (id: number) => {
    return axiosClient.get(`/attendance/${id}`);
  },

  /**
   * 🟩 Lấy danh sách chấm công theo employeeId
   * Backend: GET /attendance/employee/:employeeId
   */
  getByEmployeeId: (
    employeeId: number,
    page: number = 1,
    pageSize: number = 10,
    dateFrom?: string,
    dateTo?: string,
  ) => {
    const params: any = { page, pageSize };
    if (dateFrom) params.dateFrom = dateFrom;
    if (dateTo) params.dateTo = dateTo;

    return axiosClient.get(`/attendance/employee/${employeeId}`, {
      params,
    });
  },

  /**
   * 🟩 Tạo mới chấm công
   * Backend: POST /attendance
   */
  create: (data: AttendanceRecordPayload) => {
    return axiosClient.post(`/attendance`, data);
  },

  /**
   * 🟩 Cập nhật chấm công
   * Backend: PUT /attendance/:id
   */
  update: (id: number, data: AttendanceRecordPayload) => {
    return axiosClient.put(`/attendance/${id}`, data);
  },

  /**
   * 🟩 Xóa chấm công
   * Backend: DELETE /attendance/:id
   */
  delete: (id: number) => {
    return axiosClient.delete(`/attendance/${id}`);
  },

  /**
   * 🟩 Cập nhật trạng thái chấm công
   * Backend: POST /attendance/:id/status
   */
  updateStatus: (id: number, data: AttendanceStatusPayload) => {
    return axiosClient.post(`/attendance/${id}/status`, data);
  },

  /**
   * 🟩 Thống kê chấm công
   * Backend: GET /attendance/statistics/overview
   */
  getStatistics: (dateFrom?: string, dateTo?: string, department?: string) => {
    const params: any = {};
    if (dateFrom) params.dateFrom = dateFrom;
    if (dateTo) params.dateTo = dateTo;
    if (department) params.department = department;

    return axiosClient.get(`/attendance/statistics/overview`, { params });
  },

  /**
   * 🟩 Import dữ liệu từ Excel
   * Backend: POST /attendance/import
   */
  importFromExcel: (formData: FormData) => {
    return axiosClient.post(`/attendance/import`, formData, {
      headers: {
        "Content-Type": "multipart/form",
      },
    });
  },

  /**
   * 🟩 Export dữ liệu ra Excel
   * Backend: POST /attendance/export
   */
  exportToExcel: (filters?: AttendanceSearchDTO) => {
    return axiosClient.post("/attendance/export", filters, {
      responseType: "blob",
    });
  },

  /**
   * 🟩 Tải template import
   * Backend: GET /attendance/download/template
   */
  downloadTemplate: () => {
    return axiosClient.get("/attendance/download/template", {
      responseType: "blob",
    });
  },

  /**
   * 🟩 Xóa hàng loạt
   * Backend: POST /attendance/bulk-delete
   */
  bulkDelete: (ids: number[]) => {
    return axiosClient.post(`/attendance/bulk-delete`, { ids });
  },

  /**
   * 🟩 Cập nhật trạng thái hàng loạt
   * Backend: POST /attendance/bulk-status
   */
  bulkUpdateStatus: (
    ids: number[],
    status: AttendanceStatusPayload["status"],
  ) => {
    return axiosClient.post(`/attendance/bulk-status`, { ids, status });
  },

  /**
   * 🟩 Tính toán lại dữ liệu chấm công
   * Backend: POST /attendance/recalculate
   */
  recalculate: (startDate: string, endDate: string, employeeId?: number) => {
    return axiosClient.post(`/attendance/recalculate`, {
      startDate,
      endDate,
      employeeId,
    });
  },

  /**
   * 🟩 Đồng bộ từ attendance logs
   * Backend: POST /attendance/sync-from-logs
   */
  syncFromLogs: (startDate?: string, endDate?: string, employeeId?: number) => {
    return axiosClient.post(`/attendance/sync-from-logs`, {
      startDate,
      endDate,
      employeeId,
    });
  },

  /**
   * 🟩 Lấy danh sách nhân viên cho dropdown
   * Backend: GET /attendance/employees/list
   */
  getEmployees: () => {
    return axiosClient.get(`/attendance/employees/list`);
  },

  /**
   * 🟩 Lấy danh sách ca làm việc
   * Backend: GET /attendance/work-shifts/list
   */
  getWorkShifts: () => {
    return axiosClient.get(`/attendance/work-shifts/list`);
  },
};

export default attendanceDataApi;

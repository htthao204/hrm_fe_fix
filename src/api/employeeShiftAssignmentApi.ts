// api/employeeShiftAssignmentApi.ts
import axiosClient from "./axiosClient";

export interface EmployeeShiftAssignment {
  id: number;
  employeeId: number;
  workShiftId: number;
  assignmentDate: string;
  assignmentType: string;
  approvedBy: number | null;
  status: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  employee_id?: number;
  work_shift_id?: number;
  approved_by?: number | null;
  assignmentEmployee?: {
    id: number;
    employeeCode: string;
    fullName: string;
    email: string;
    phone: string;
    departmentId: number;
    positionId: number;
    hireDate: string;
    accountId: number;
    avatar: string | null;
    status: string;
    maritalStatus: string;
    numberOfDependents: number;
    createdAt: string;
    updatedAt: string;
    deletedAt: string | null;
  };
  shiftApprover?: any | null;
  assignedWorkShift?: {
    id: number;
    code: string;
    name: string;
    startTime: string;
    endTime: string;
    breakStart: string;
    breakEnd: string;
    totalHours: string;
    isNightShift: boolean;
    isActive: boolean;
    description: string | null;
    createdAt: string;
    updatedAt: string;
  };
}

export interface EmployeeShiftAssignmentPayload {
  employeeId: number;
  workShiftId: number;
  assignmentDate: string;
  assignmentType: string;
  status?: string;
  notes?: string;
}

export interface EmployeeShiftAssignmentFilter {
  employeeName?: string;
  assignmentType?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface EmployeeShiftAssignmentResponse {
  success: boolean;
  statusCode: number;
  errorCode?: string | null;
  errorMessage?: string | null;
  data: EmployeeShiftAssignment[];
  totalItem?: number;
}

export const employeeShiftAssignmentApi = {
  // Tạo mới phân ca
  create: (data: EmployeeShiftAssignmentPayload) =>
    axiosClient.post("employee-shift-assignments", data),

  // Lấy tất cả phân ca (có phân trang)
  getAll: (page: number = 1, pageSize: number = 10) =>
    axiosClient.get("employee-shift-assignments", {
      params: { page, limit: pageSize },
    }),

  // Lấy theo filter - SỬA LẠI ENDPOINT NÀY
  getByFilter: (
    filter: EmployeeShiftAssignmentFilter,
    page: number = 1,
    pageSize: number = 10,
  ) =>
    axiosClient.get("employee-shift-assignments/filter", {
      // Sửa từ "/search" thành "/filter"
      params: {
        page,
        limit: pageSize,
        ...filter,
      },
    }),

  // Lấy theo ID
  getById: (id: number) => axiosClient.get(`employee-shift-assignments/${id}`),

  // Cập nhật phân ca
  update: (id: number, data: Partial<EmployeeShiftAssignmentPayload>) =>
    axiosClient.put(`employee-shift-assignments/${id}`, data),

  // Xóa phân ca
  delete: (id: number) =>
    axiosClient.delete(`employee-shift-assignments/${id}`),

  // === CÁC API BỔ SUNG ===

  // Cập nhật trạng thái
  updateStatus: (id: number, status: string) =>
    axiosClient.patch(`employee-shift-assignments/${id}/status`, {
      status,
    }),

  // Lấy danh sách nhân viên
  getEmployees: () => axiosClient.get("/employees"), // Giả sử bạn có endpoint này

  // Lấy danh sách ca làm việc
  getWorkShifts: () => axiosClient.get("/work-shifts"), // Giả sử bạn có endpoint này

  // Import từ file Excel
  importFromExcel: (formData: FormData) =>
    axiosClient.post("employee-shift-assignments/import/excel", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  // Export ra file Excel
  exportToExcel: (filters?: EmployeeShiftAssignmentFilter) =>
    axiosClient.get("employee-shift-assignments/export/excel", {
      params: filters,
      responseType: "blob",
    }),

  // Export với body (POST)
  exportWithBody: (filters: EmployeeShiftAssignmentFilter) =>
    axiosClient.post("employee-shift-assignments/export/excel", filters, {
      responseType: "blob",
    }),

  // Download template
  downloadTemplate: () =>
    axiosClient.get("employee-shift-assignments/template/download", {
      responseType: "blob",
    }),
};

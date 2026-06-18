import axiosClient from "./axiosClient";

// ==============================
// INTERFACES
// ==============================
export interface Employee {
  id: number;
  employeeCode: string;
  fullName: string;
  email: string;
  phone?: string;
  departmentId?: number;
  positionId?: number;
  hireDate?: string;
  accountId?: number;
  avatar?: string;
  status: "active" | "inactive" | "suspended" | "terminated";
  maritalStatus?: "SINGLE" | "MARRIED" | "DIVORCED" | "WIDOWED";
  numberOfDependents?: number;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string;
  department?: {
    id: number;
    name: string;
    code: string;
  };
  position?: {
    id: number;
    name: string;
  };
  privateInfo?: {
    id: number;
    employeeId: number;
    dateOfBirth?: string;
    gender?: "Male" | "Female" | "Other";
    nationalId?: string;
    emailPrivate?: string;
    phonePrivate?: string;
    countryId?: number;
    address?: string;
    emergencyContactName?: string;
    emergencyContactPhone?: string;
  };
  bankAccounts?: Array<{
    id: number;
    employeeId: number;
    bankName?: string;
    bankCode?: string;
    accountNumber?: string;
    accountHolder?: string;
    accountType?: "savings" | "checking" | "current";
    isPrimary?: boolean;
    branch?: string;
  }>;
  dependents?: Array<{
    id: number;
    employeeId: number;
    fullName: string;
    relationship: "SPOUSE" | "CHILD" | "PARENT" | "OTHER";
    dateOfBirth?: string;
    nationalId?: string;
    taxRegistration?: boolean;
    isActive?: boolean;
    effectiveDate: string;
    endDate?: string;
  }>;
}

export interface EmployeePayload {
  fullName: string;
  email: string;
  accountId?: number;
  phone?: string;
  hireDate?: string;
  departmentId?: number;
  positionId?: number;
  avatar?: string;
  status?: "active" | "inactive" | "suspended" | "terminated";
  maritalStatus?: "SINGLE" | "MARRIED" | "DIVORCED" | "WIDOWED";
  numberOfDependents?: number;
  privateInfo?: {
    dateOfBirth?: string;
    gender?: "Male" | "Female" | "Other";
    nationalId?: string;
    emailPrivate?: string;
    phonePrivate?: string;
    countryId?: number;
    address?: string;
    emergencyContactName?: string;
    emergencyContactPhone?: string;
  };
  bankAccounts?: Array<{
    bankName?: string;
    bankCode?: string;
    accountNumber?: string;
    accountHolder?: string;
    accountType?: "savings" | "checking" | "current";
    isPrimary?: boolean;
    branch?: string;
  }>;
  dependents?: Array<{
    fullName: string;
    relationship: "SPOUSE" | "CHILD" | "PARENT" | "OTHER";
    dateOfBirth?: string;
    nationalId?: string;
    taxRegistration?: boolean;
    isActive?: boolean;
    effectiveDate: string;
    endDate?: string;
  }>;
}

export interface EmployeeSearchDTO {
  departmentId?: number;
  positionId?: number;
  status?: string;
  search?: string;
}

export interface EmployeeStatistics {
  totalEmployees: number;
  activeEmployees: number;
  byDepartment: Array<{
    departmentId: number;
    count: number;
    department?: {
      name: string;
    };
  }>;
}

export interface Dependent {
  id: number;
  employeeId: number;
  fullName: string;
  relationship: "SPOUSE" | "CHILD" | "PARENT" | "OTHER";
  dateOfBirth?: string;
  nationalId?: string;
  taxRegistration?: boolean;
  isActive?: boolean;
  effectiveDate: string;
  endDate?: string;
}

// ==============================
// API CALLS
// ==============================
export const employeeApi = {
  /**
   * Lấy danh sách nhân viên (có phân trang + lọc)
   * Backend: GET /api/employees?page=1&pageSize=10&search=...
   */
  getAll: (
    page: number = 1,
    pageSize: number = 10,
    filter?: EmployeeSearchDTO,
  ) => {
    const params = new URLSearchParams();
    params.append("page", page.toString());
    params.append("pageSize", pageSize.toString());
    if (filter) {
      Object.entries(filter).forEach(([key, value]) => {
        if (value !== undefined && value !== "" && value !== null) {
          params.append(key, value.toString());
        }
      });
    }
    return axiosClient.get(`/employees?${params.toString()}`);
  },

  /**
   * Lấy chi tiết nhân viên theo ID
   * Backend: GET /api/employees/:id
   */
  getById: (id: number) => axiosClient.get(`/employees/${id}`),

  /**
   * Lấy thông tin công việc của nhân viên
   * Backend: GET /api/employees/:id/job-info
   */
  getJobInfo: (id: number) => axiosClient.get(`/employees/${id}/job-info`),

  /**
   * Lấy danh sách người phụ thuộc
   * Backend: GET /api/employees/:id/dependents
   */
  getDependents: (employeeId: number) =>
    axiosClient.get(`/employees/${employeeId}/dependents`),

  /**
   * Tạo nhân viên mới
   * Backend: POST /api/employees
   */
  create: (data: EmployeePayload) => axiosClient.post(`/employees`, data),

  /**
   * Cập nhật nhân viên
   * Backend: PUT /api/employees/:id
   */
  update: (id: number, data: Partial<EmployeePayload>) =>
    axiosClient.put(`/employees/${id}`, data),

  /**
   * Xóa nhân viên (soft delete)
   * Backend: DELETE /api/employees/:id
   */
  delete: (id: number) => axiosClient.delete(`/employees/${id}`),

  clone: (id: number) => axiosClient.post(`/employees/${id}/clone`),

  /**
   * Import danh sách nhân viên từ Excel
   * Backend: POST /api/employees/import-excel
   */
  importEmployees: (formData: FormData) =>
    axiosClient.post(`/employees/import-excel`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  exportEmployees: (filter?: EmployeeSearchDTO) =>
    axiosClient.get(`/employees/export-excel`, {
      params: filter,
      responseType: "blob",
    }),

  /**
   * Tải template import nhân viên
   * Backend: GET /api/employees/template
   */
  downloadTemplate: () =>
    axiosClient.get(`/employees/template`, {
      responseType: "blob",
    }),

  /**
   * Lấy thống kê nhân viên
   * Backend: GET /api/employees/statistics
   */
  getStatistics: () => axiosClient.get(`/employees/statistics`),
  //  THÊM CÁC API MỚI ĐỂ LẤY THÔNG TIN EMPLOYEE
  getProfile: () => axiosClient.get("/auth/profile"),

  getMyEmployee: () => axiosClient.get("/employees/me"),
  getByDepartmentId: (departmentId: number) =>
    axiosClient.get(`/departments/${departmentId}/employees`),
  getEmployeeByAccount: (accountId: number) =>
    axiosClient.get(`/employees/account/${accountId}`),

  getEmployeeById: (employeeId: number) =>
    axiosClient.get(`/employees/${employeeId}`),
};

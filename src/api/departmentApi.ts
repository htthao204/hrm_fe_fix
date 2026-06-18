// api/departmentApi.ts
import axiosClient from "./axiosClient";

// ==============================
// INTERFACES
// ==============================
export interface Department {
  id: number;
  name: string;
  code?: string;
  manager_id?: number;
  parent_id?: number;
  description?: string;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string;
  employeeCount?: number;
  departmentManager?: {
    id: number;
    fullName: string;
    email: string;
    employeeCode: string;
  };
}

export interface DepartmentRequest {
  name: string;
  code?: string;
  description?: string;
  managerId?: number;
  parentId?: number;
  isActive?: boolean;
}

export interface DepartmentSearchDTO {
  name?: string;
  code?: string;
  managerName?: string;
  isActive?: boolean;
}

export interface DepartmentStatistics {
  totalDepartments: number;
  totalEmployees: number;
  departments: Array<{
    id: number;
    name: string;
    code: string;
    employeeCount: number;
  }>;
}

export interface ImportResult {
  success: number;
  updated: number;
  errors: string[];
}

// ==============================
// API CALLS
// ==============================
export const departmentApi = {
  /**
   * Lấy danh sách phòng ban (có phân trang)
   * GET /api/departments/all/page?page=1&pageSize=10
   */
  getAll: (page: number = 1, pageSize: number = 10) => {
    const params = new URLSearchParams();
    params.append("page", page.toString());
    params.append("pageSize", pageSize.toString());

    return axiosClient.get(`/departments/all/page?${params.toString()}`);
  },

  /**
   * Lấy danh sách phòng ban đơn giản (cho dropdown)
   * GET /api/departments/simple
   */
  getAllSimple: () => {
    return axiosClient.get(`/departments/simple`);
  },

  /**
   * Lấy thông tin chi tiết phòng ban theo ID
   * GET /api/departments/:id
   */
  getById: (id: number) => {
    return axiosClient.get(`/departments/${id}`);
  },

  /**
   * Tạo phòng ban mới
   * POST /api/departments
   */
  create: (data: DepartmentRequest) => {
    return axiosClient.post(`/departments`, data);
  },

  /**
   * Cập nhật phòng ban
   * PUT /api/departments/:id
   */
  update: (id: number, data: Partial<DepartmentRequest>) => {
    return axiosClient.put(`/departments/${id}`, data);
  },

  /**
   * Xóa phòng ban (soft delete)
   * DELETE /api/departments/:id
   */
  delete: (id: number) => {
    return axiosClient.delete(`/departments/${id}`);
  },

  /**
   * Xuất danh sách phòng ban ra Excel
   * GET /api/departments/export-excel
   */
  exportExcel: (filters?: {
    ids?: number[];
    query?: string;
    status?: string;
  }) => {
    const params = new URLSearchParams();

    if (filters?.ids && filters.ids.length > 0) {
      params.append("ids", JSON.stringify(filters.ids));
    }
    if (filters?.query) {
      params.append("query", filters.query);
    }
    if (filters?.status) {
      params.append("status", filters.status);
    }

    return axiosClient.get(`/departments/export-excel?${params.toString()}`, {
      responseType: "blob",
    });
  },

  /**
   * Import danh sách phòng ban từ Excel
   * POST /api/departments/import-excel
   */
  importExcel: (formData: FormData) => {
    return axiosClient.post(`/departments/import-excel`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  /**
   * Tải template import phòng ban
   * GET /api/departments/download-template
   */
  downloadTemplate: () => {
    return axiosClient.get(`/departments/download-template`, {
      responseType: "blob",
    });
  },

  /**
   * Lấy thống kê phòng ban
   * GET /api/departments/statistics
   */
  getStatistics: () => {
    return axiosClient.get(`/departments/statistics`);
  },

  /**
   * Lấy phòng ban theo manager ID
   * GET /api/departments/manager/:managerId
   */
  getByManagerId: (managerId: number) => {
    return axiosClient.get(`/departments/manager/${managerId}`);
  },

  /**
   * Lấy phòng ban con theo parent ID
   * GET /api/departments/parent/:parentId
   */
  getByParentId: (parentId: number) => {
    return axiosClient.get(`/departments/parent/${parentId}`);
  },

  /**
   * Kiểm tra mã phòng ban đã tồn tại chưa
   * GET /api/departments/check-code/:code
   */
  checkCodeExists: (code: string, excludeId?: number) => {
    const params = new URLSearchParams();
    params.append("code", code);
    if (excludeId) {
      params.append("excludeId", excludeId.toString());
    }

    return axiosClient.get(`/departments/check-code?${params.toString()}`);
  },

  /**
   * Lấy danh sách phòng ban với filter + phân trang
   * GET /api/departments/filter?page=1&pageSize=10&name=...
   */
  getWithFilter: (
    page: number = 1,
    pageSize: number = 10,
    filters?: DepartmentSearchDTO,
  ) => {
    const params = new URLSearchParams();
    params.append("page", page.toString());
    params.append("pageSize", pageSize.toString());

    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          params.append(key, value.toString());
        }
      });
    }

    return axiosClient.get(`/departments/filter?${params.toString()}`);
  },
};

export default departmentApi;

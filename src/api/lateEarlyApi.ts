// api/lateEarlyRuleApi.ts
import axiosClient from "./axiosClient";

// ==============================
// INTERFACES
// ==============================
export interface LateEarlyRule {
  id: number;
  code: string;
  name: string;
  ruleType: "late" | "early" | "both";
  effectiveTime?: string;
  endTime?: string;
  allowedMinutes: number;
  warningCount: number;
  applicableTo: "all" | "department" | "position" | "individual";
  applicableDepartments?: string[];
  applicablePositions?: string[];
  applicableEmployees?: string[];
  description?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface LateEarlyRuleRequest {
  code: string;
  name: string;
  ruleType: "late" | "early" | "both";
  effectiveTime?: string;
  endTime?: string;
  allowedMinutes: number;
  warningCount: number;
  applicableTo: "all" | "department" | "position" | "individual";
  applicableDepartments?: string[];
  applicablePositions?: string[];
  applicableEmployees?: string[];
  description?: string;
  isActive?: boolean;
}

export interface LateEarlyRuleSearchDTO {
  query?: string;
  ruleType?: string;
  isActive?: boolean;
  page?: number;
  pageSize?: number;
}

export interface ImportResult {
  total: number;
  success: number;
  errors: string[];
  duplicates: number;
  updated: number;
}

// ==============================
// API CALLS
// ==============================
export const lateEarlyRuleApi = {
  /**
   * Lấy danh sách quy định (có phân trang + filter)
   * GET /api-early/filter?page=1&pageSize=10&query=...
   */
  getAll: (
    page: number = 1,
    pageSize: number = 10,
    filter?: LateEarlyRuleSearchDTO,
  ) => {
    const params = new URLSearchParams();
    params.append("page", page.toString());
    params.append("pageSize", pageSize.toString());

    if (filter) {
      Object.entries(filter).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          params.append(key, value.toString());
        }
      });
    }

    return axiosClient.get(`late-early/filter?${params.toString()}`);
  },

  /**
   * Lấy chi tiết quy định theo ID
   * GET /api-early/:id
   */
  getById: (id: number) => {
    return axiosClient.get(`late-early/${id}`);
  },

  /**
   * Tạo quy định mới
   * POST /api-early
   */
  create: (data: LateEarlyRuleRequest) => {
    return axiosClient.post(`late-early`, data);
  },

  /**
   * Cập nhật quy định
   * PUT /api-early/:id
   */
  update: (id: number, data: Partial<LateEarlyRuleRequest>) => {
    return axiosClient.put(`late-early/${id}`, data);
  },

  /**
   * Cập nhật trạng thái quy định
   * PATCH /api-early/:id/status
   */
  updateStatus: (id: number, isActive: boolean) => {
    return axiosClient.patch(`late-early/${id}/status`, { isActive });
  },

  /**
   * Xóa quy định
   * DELETE /api-early/:id
   */
  delete: (id: number) => {
    return axiosClient.delete(`-early/${id}`);
  },

  /**
   * Xuất danh sách quy định ra Excel
   * GET /api-early/export-excel
   */
  exportExcel: (filter?: {
    query?: string;
    ruleType?: string;
    isActive?: boolean;
  }) => {
    const params = new URLSearchParams();

    if (filter?.query) {
      params.append("query", filter.query);
    }
    if (filter?.ruleType) {
      params.append("ruleType", filter.ruleType);
    }
    if (filter?.isActive !== undefined) {
      params.append("isActive", filter.isActive.toString());
    }

    return axiosClient.get(`late-early/export-excel?${params.toString()}`, {
      responseType: "blob",
    });
  },

  /**
   * Import danh sách quy định từ Excel
   * POST /api-early/import-excel
   */
  importExcel: (formData: FormData) => {
    return axiosClient.post(`late-early/import-excel`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  /**
   * Tải template import quy định
   * GET /api-early/download-template
   */
  downloadTemplate: () => {
    return axiosClient.get(`late-early/download-template`, {
      responseType: "blob",
    });
  },

  /**
   * Kiểm tra mã quy định đã tồn tại chưa
   * GET /api-early/check-code/:code
   */
  checkCodeExists: (code: string, excludeId?: number) => {
    const params = new URLSearchParams();
    params.append("code", code);
    if (excludeId) {
      params.append("excludeId", excludeId.toString());
    }

    return axiosClient.get(`late-early/check-code?${params.toString()}`);
  },

  /**
   * Lấy quy định đang hoạt động theo loại
   * GET /api-early/active/:ruleType
   */
  getActiveRules: (ruleType: "late" | "early" | "both") => {
    return axiosClient.get(`late-early/active/${ruleType}`);
  },

  /**
   * Lấy tất cả quy định đang hoạt động
   * GET /api-early/active
   */
  getAllActiveRules: () => {
    return axiosClient.get(`late-early/active`);
  },
};

export default lateEarlyRuleApi;

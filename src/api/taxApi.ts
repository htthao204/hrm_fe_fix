// src/apipi.ts
import axiosClient from "./axiosClient";

export interface TaxConfigResponse {
  id: number;
  effective_date: string;
  personal_deduction: number;
  dependent_deduction: number;
  region_min_salary: number;
  description?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface TaxBracketResponse {
  id: number;
  min_amount: number;
  max_amount?: number | null;
  tax_rate: number;
  deduction_amount?: number;
  effective_year: number;
  description?: string;
}

export interface TaxPreviewResponse {
  taxableIncome: number;
  personalDeduction: number;
  dependentDeduction: number;
  totalDeduction: number;
  taxAmount: number;
  appliedBrackets: Array<{
    from: number;
    to: number | null;
    rate: number;
    incomeInBracket: number;
    taxInBracket: number;
  }>;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    totalItems: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
  };
}

const taxApi = {
  // ===============================
  // CẤU HÌNH THUẾ (Giảm trừ gia cảnh)
  // ===============================
  getAllConfigs: (
    page: number = 1,
    pageSize: number = 10,
    search?: string,
    is_active?: boolean,
  ) => {
    const params: any = { page, pageSize };
    if (search) params.search = search;
    if (typeof is_active === "boolean") params.is_active = is_active;

    return axiosClient.get<PaginatedResponse<TaxConfigResponse>>("configs", {
      params,
    });
  },

  getConfigById: (id: number) =>
    axiosClient.get<TaxConfigResponse>(`configs/${id}`),

  createConfig: (data: {
    effective_date: string;
    personal_deduction: number;
    dependent_deduction: number;
    region_min_salary?: number;
    description?: string;
    is_active?: boolean;
  }) => axiosClient.post<TaxConfigResponse>("configs", data),

  updateConfig: (
    id: number,
    data: Partial<{
      effective_date: string;
      personal_deduction: number;
      dependent_deduction: number;
      region_min_salary?: number;
      description?: string;
      is_active?: boolean;
    }>,
  ) => axiosClient.put<TaxConfigResponse>(`configs/${id}`, data),

  deleteConfig: (id: number) => axiosClient.delete(`configs/${id}`),

  // ===============================
  // BẢNG THUẾ LŨY TIẾN
  // ===============================
  getBrackets: (year?: number, page: number = 1, pageSize: number = 50) => {
    const params: any = { page, pageSize };
    if (year) params.year = year;

    return axiosClient.get<PaginatedResponse<TaxBracketResponse>>("brackets", {
      params,
    });
  },

  createBracket: (data: {
    min_amount: number;
    max_amount?: number | null;
    tax_rate: number;
    deduction_amount?: number;
    effective_year: number;
    description?: string;
  }) => axiosClient.post<TaxBracketResponse>("brackets", data),

  updateBracket: (id: number, data: Partial<TaxBracketResponse>) =>
    axiosClient.put<TaxBracketResponse>(`brackets/${id}`, data),

  deleteBracket: (id: number) => axiosClient.delete(`brackets/${id}`),

  // ===============================
  // TÍNH THUẾ TNCN
  // ===============================
  previewTax: (data: {
    grossSalary: number;
    insuranceDeduction: number;
    dependents?: number;
  }) => axiosClient.post<TaxPreviewResponse>("preview", data),

  quickTax: (gross: number, insurance: number, dependents: number = 0) => {
    return axiosClient.get<{ success: true; data: { taxAmount: number } }>(
      "quick",
      {
        params: { gross, insurance, dependents },
      },
    );
  },

  // ===============================
  // EXCEL EXPORT & TEMPLATE
  // ===============================
  exportTaxConfig: () =>
    axiosClient.get("export", {
      responseType: "blob",
    }),

  downloadTemplate: () =>
    axiosClient.get("template", {
      responseType: "blob",
    }),
};

// ===============================
// HELPER FUNCTIONS – DÙNG TRONG COMPONENT
// ===============================

/**
 * Tải file từ Blob (Excel, Template)
 */
export const downloadFileFromBlob = (blob: Blob, filename: string) => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

/**
 * Helper: Xuất cấu hình + bảng thuế ra Excel
 */
export const handleTaxExport = async (customFilename?: string) => {
  try {
    const response = await taxApi.exportTaxConfig();
    const filename =
      customFilename ||
      `cau-hinh-thue-tncn_${new Date().toISOString().slice(0, 10)}.xlsx`;
    downloadFileFromBlob(response.data, filename);
    return { success: true, message: "Xuất file Excel thành công!" };
  } catch (error: any) {
    console.error("Lỗi xuất Excel thuế:", error);
    return {
      success: false,
      message: error.response?.data?.message || "Xuất file thất bại!",
    };
  }
};

/**
 * Helper: Tải template cấu hình thuế
 */
export const handleTaxTemplateDownload = async () => {
  try {
    const response = await taxApi.downloadTemplate();
    downloadFileFromBlob(response.data, "template-cau-hinh-thue.xlsx");
    return { success: true, message: "Tải template thành công!" };
  } catch (error: any) {
    console.error("Lỗi tải template:", error);
    return {
      success: false,
      message: error.response?.data?.message || "Tải template thất bại!",
    };
  }
};

/**
 * Helper: Tính thuế nhanh (dùng khi nhập lương realtime)
 */
export const calculateQuickTax = async (
  gross: number,
  insurance: number,
  dependents: number = 0,
) => {
  try {
    const response = await taxApi.quickTax(gross, insurance, dependents);
    return { success: true, tax: response.data.data.taxAmount };
  } catch (error: any) {
    console.error("Lỗi tính thuế nhanh:", error);
    return { success: false, tax: 0 };
  }
};

export default taxApi;

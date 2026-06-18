// src/api/countryApi.ts
import axiosClient from "./axiosClient";

// ==============================
// INTERFACES
// ==============================
export interface Country {
  id: number;
  name: string;
  country_code?: string | null;
}

export interface CountryPayload {
  name: string;
  country_code?: string | null;
}

export interface CountryFilterDTO {
  search?: string;
  countryCode?: string;
  page?: number;
  pageSize?: number;
}

export interface CountryResponse {
  success: boolean;
  statusCode: number;
  errorCode: string | null;
  errorMessage: string | null;
  data: Country[];
  totalItems?: number;
  totalPages?: number;
  currentPage?: number;
  pageSize?: number;
}

export interface SingleCountryResponse {
  success: boolean;
  statusCode: number;
  errorCode: string | null;
  errorMessage: string | null;
  data: Country;
}

export interface DeleteMultipleResponse {
  success: boolean;
  statusCode: number;
  errorCode: string | null;
  errorMessage: string | null;
  data: {
    message: string;
    deletedCount: number;
  };
}

export interface CheckExistsResponse {
  success: boolean;
  statusCode: number;
  errorCode: string | null;
  errorMessage: string | null;
  data: {
    exists: boolean;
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
    updated: number;
    errors: string[];
  };
}

export interface DropdownOption {
  value: number;
  label: string;
  code?: string | null;
}

// ==============================
// API CALLS
// ==============================
export const countryApi = {
  // ===== BASIC CRUD OPERATIONS =====

  /**
   * Lấy danh sách countries với phân trang
   */
  getAll: (page: number = 1, pageSize: number = 10) =>
    axiosClient.get(`/countries`, { params: { page, pageSize } }),

  /**
   * Lấy tất cả countries (không phân trang)
   */
  getAllWithoutPagination: () => axiosClient.get(`/countries/all`),

  /**
   * Lấy country theo ID
   */
  getById: (id: number) => axiosClient.get(`/countries/${id}`),

  /**
   * Tạo country mới
   */
  create: (data: CountryPayload) => axiosClient.post(`/countries`, data),

  /**
   * Cập nhật country
   */
  update: (id: number, data: Partial<CountryPayload>) =>
    axiosClient.put(`/countries/${id}`, data),

  /**
   * Xóa country
   */
  delete: (id: number) => axiosClient.delete(`/countries/${id}`),

  // ===== FILTER & SEARCH OPERATIONS =====

  /**
   * Lấy countries với filter
   */
  getByFilter: (
    filter: CountryFilterDTO = {},
    page: number = 1,
    pageSize: number = 10,
  ) => {
    const params: any = { page, pageSize, ...filter };
    Object.keys(params).forEach((key) => {
      if (params[key] === undefined || params[key] === "") delete params[key];
    });
    return axiosClient.get(`/countries/filter`, { params });
  },

  /**
   * Lấy danh sách countries cho dropdown
   */
  getDropdown: () => axiosClient.get(`/countries/dropdown`),

  // ===== BULK OPERATIONS =====

  /**
   * Xóa nhiều countries
   */
  deleteMultiple: (ids: number[]) =>
    axiosClient.post(`/countries/delete-multiple`, { ids }),

  // ===== VALIDATION OPERATIONS =====

  /**
   * Kiểm tra tên country đã tồn tại chưa
   */
  checkNameExists: (name: string, excludeId?: number) => {
    const params: any = { name };
    if (excludeId) params.excludeId = excludeId;

    return axiosClient.get(`/countries/check/name`, { params });
  },

  /**
   * Kiểm tra mã country đã tồn tại chưa
   */
  checkCodeExists: (code: string, excludeId?: number) => {
    const params: any = { code };
    if (excludeId) params.excludeId = excludeId;

    return axiosClient.get(`/countries/check/code`, { params });
  },

  // ===== EXPORT/IMPORT OPERATIONS =====

  /**
   * Export countries ra Excel
   */
  exportToExcel: (filter: CountryFilterDTO = {}) => {
    const params: any = { ...filter };
    Object.keys(params).forEach((key) => {
      if (params[key] === undefined || params[key] === "") delete params[key];
    });

    return axiosClient.get(`/countries/export/excel`, {
      params,
      responseType: "blob", // Quan trọng: để nhận file binary
    });
  },

  /**
   * Import countries từ Excel
   */
  importFromExcel: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    return axiosClient.post(`/countries/import/excel`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },

  /**
   * Download template Excel
   */
  downloadTemplate: () =>
    axiosClient.get(`/countries/template/excel`, {
      responseType: "blob",
    }),

  // ===== STATISTICS OPERATIONS =====

  /**
   * Lấy thống kê countries (nếu cần)
   */
  getStatistics: () => axiosClient.get(`/countries/statistics`),
};

// ==============================
// UTILITY FUNCTIONS
// ==============================

/**
 * Helper function để download file từ blob
 */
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

/**
 * Helper function để xử lý export Excel
 */
export const handleCountryExport = async (filters: CountryFilterDTO = {}) => {
  try {
    const response = await countryApi.exportToExcel(filters);

    // Tạo filename với timestamp
    const timestamp = new Date().toISOString().split("T")[0];
    const fileName = `danh-sach-quoc-gia-${timestamp}.xlsx`;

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

/**
 * Helper function để xử lý import Excel
 */
export const handleCountryImport = async (file: File) => {
  try {
    const response = await countryApi.importFromExcel(file);
    return response.data;
  } catch (error: any) {
    console.error("Lỗi khi import Excel:", error);
    throw error;
  }
};

/**
 * Helper function để download template
 */
export const handleCountryTemplateDownload = async () => {
  try {
    const response = await countryApi.downloadTemplate();

    const fileName = "template-nhap-quoc-gia.xlsx";
    downloadBlob(response.data, fileName);

    return { success: true, fileName };
  } catch (error: any) {
    console.error("Lỗi khi download template:", error);
    return {
      success: false,
      error: error.response?.data?.message || error.message,
    };
  }
};

/**
 * Helper function để xóa nhiều countries
 */
export const handleDeleteMultipleCountries = async (ids: number[]) => {
  try {
    const response = await countryApi.deleteMultiple(ids);
    return response.data;
  } catch (error: any) {
    console.error("Lỗi khi xóa nhiều countries:", error);
    throw error;
  }
};

/**
 * Helper function để kiểm tra tên country
 */
export const handleCheckCountryName = async (
  name: string,
  excludeId?: number,
) => {
  try {
    const response = await countryApi.checkNameExists(name, excludeId);
    return response.data.data.exists;
  } catch (error: any) {
    console.error("Lỗi khi kiểm tra tên country:", error);
    return false;
  }
};

/**
 * Helper function để kiểm tra mã country
 */
export const handleCheckCountryCode = async (
  code: string,
  excludeId?: number,
) => {
  try {
    const response = await countryApi.checkCodeExists(code, excludeId);
    return response.data.data.exists;
  } catch (error: any) {
    console.error("Lỗi khi kiểm tra mã country:", error);
    return false;
  }
};

/**
 * Helper function để lấy danh sách dropdown
 */
export const handleGetCountryDropdown = async (): Promise<DropdownOption[]> => {
  try {
    const response = await countryApi.getDropdown();
    return response.data.data;
  } catch (error: any) {
    console.error("Lỗi khi lấy danh sách dropdown:", error);
    return [];
  }
};

/**
 * Helper function để tạo country mới với validation
 */
export const handleCreateCountry = async (data: CountryPayload) => {
  try {
    // Kiểm tra tên trước khi tạo
    const nameExists = await handleCheckCountryName(data.name);
    if (nameExists) {
      throw new Error("Tên quốc gia đã tồn tại");
    }

    // Kiểm tra mã nếu có
    if (data.country_code) {
      const codeExists = await handleCheckCountryCode(data.country_code);
      if (codeExists) {
        throw new Error("Mã quốc gia đã tồn tại");
      }
    }

    const response = await countryApi.create(data);
    return response.data;
  } catch (error: any) {
    console.error("Lỗi khi tạo country:", error);
    throw error;
  }
};

/**
 * Helper function để cập nhật country với validation
 */
export const handleUpdateCountry = async (
  id: number,
  data: Partial<CountryPayload>,
) => {
  try {
    // Kiểm tra tên trước khi cập nhật
    if (data.name) {
      const nameExists = await handleCheckCountryName(data.name, id);
      if (nameExists) {
        throw new Error("Tên quốc gia đã tồn tại");
      }
    }

    // Kiểm tra mã nếu có
    if (data.country_code) {
      const codeExists = await handleCheckCountryCode(data.country_code, id);
      if (codeExists) {
        throw new Error("Mã quốc gia đã tồn tại");
      }
    }

    const response = await countryApi.update(id, data);
    return response.data;
  } catch (error: any) {
    console.error("Lỗi khi cập nhật country:", error);
    throw error;
  }
};

export default countryApi;

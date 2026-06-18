// src/api/positionApi.ts
import axiosClient from "./axiosClient";

// ==============================
// INTERFACES
// ==============================
export interface Position {
  id: number;
  name: string;
  code?: string;
  description?: string;
  level?: number;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface PositionPayload {
  name: string;
  code?: string;
  description?: string;
  level?: number;
  is_active?: boolean;
}

export interface PositionFilterDTO {
  search?: string;
  code?: string;
  is_active?: boolean;
  page?: number;
  pageSize?: number;
}

export interface PositionResponse {
  success: boolean;
  statusCode: number;
  errorCode: string | null;
  errorMessage: string | null;
  data: Position[];
  totalItems?: number;
  totalPages?: number;
  currentPage?: number;
  pageSize?: number;
}

export interface SinglePositionResponse {
  success: boolean;
  statusCode: number;
  errorCode: string | null;
  errorMessage: string | null;
  data: Position;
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
  code?: string;
  level?: number;
}

// ==============================
// API CALLS
// ==============================
export const positionApi = {
  // ===== BASIC CRUD OPERATIONS =====

  /**
   * Lấy danh sách positions với phân trang
   */
  getAll: (page: number = 1, pageSize: number = 10) =>
    axiosClient.get(`tions`, { params: { page, pageSize } }),

  /**
   * Lấy tất cả positions (không phân trang)
   */
  getAllWithoutPagination: () => axiosClient.get(`positions/all`),

  /**
   * Lấy position theo ID
   */
  getById: (id: number) => axiosClient.get(`positions/${id}`),

  /**
   * Tạo position mới
   */
  create: (data: PositionPayload) => axiosClient.post(`tions`, data),

  /**
   * Cập nhật position
   */
  update: (id: number, data: Partial<PositionPayload>) =>
    axiosClient.put(`positions/${id}`, data),

  /**
   * Xóa position
   */
  delete: (id: number) => axiosClient.delete(`positions/${id}`),

  // ===== FILTER & SEARCH OPERATIONS =====

  /**
   * Lấy positions với filter
   */
  getByFilter: (
    filter: PositionFilterDTO = {},
    page: number = 1,
    pageSize: number = 10,
  ) => {
    const params: any = { page, pageSize, ...filter };
    Object.keys(params).forEach((key) => {
      if (params[key] === undefined || params[key] === "") delete params[key];
    });
    return axiosClient.get(`positions/filter`, { params });
  },

  /**
   * Lấy danh sách positions cho dropdown
   */
  getDropdown: () => axiosClient.get(`positions/dropdown`),

  // ===== BULK OPERATIONS =====

  /**
   * Xóa nhiều positions
   */
  deleteMultiple: (ids: number[]) =>
    axiosClient.post(`positions/delete-multiple`, { ids }),

  // ===== VALIDATION OPERATIONS =====

  /**
   * Kiểm tra tên position đã tồn tại chưa
   */
  checkNameExists: (name: string, excludeId?: number) => {
    const params: any = { name };
    if (excludeId) params.excludeId = excludeId;

    return axiosClient.get(`positions/check/name`, { params });
  },

  /**
   * Kiểm tra mã position đã tồn tại chưa
   */
  checkCodeExists: (code: string, excludeId?: number) => {
    const params: any = { code };
    if (excludeId) params.excludeId = excludeId;

    return axiosClient.get(`positions/check/code`, { params });
  },

  // ===== EXPORT/IMPORT OPERATIONS =====

  /**
   * Export positions ra Excel
   */
  exportToExcel: (filter: PositionFilterDTO = {}) => {
    const params: any = { ...filter };
    Object.keys(params).forEach((key) => {
      if (params[key] === undefined || params[key] === "") delete params[key];
    });

    return axiosClient.get(`positions/export/excel`, {
      params,
      responseType: "blob",
    });
  },

  /**
   * Import positions từ Excel
   */
  importFromExcel: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    return axiosClient.post(`positions/import/excel`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },

  /**
   * Download template Excel
   */
  downloadTemplate: () =>
    axiosClient.get(`positions/template/excel`, {
      responseType: "blob",
    }),

  // ===== STATISTICS OPERATIONS =====

  /**
   * Lấy thống kê positions
   */
  getStatistics: () => axiosClient.get(`positions/statistics`),

  // ===== ADDITIONAL OPERATIONS =====

  /**
   * Lấy positions theo level
   */
  getByLevel: (level: number) => axiosClient.get(`positions/level/${level}`),

  /**
   * Lấy positions active
   */
  getActivePositions: () => axiosClient.get(`positions/active`),

  /**
   * Toggle trạng thái active/inactive
   */
  toggleStatus: (id: number) =>
    axiosClient.patch(`positions/${id}/toggle-status`),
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
export const handlePositionExport = async (filters: PositionFilterDTO = {}) => {
  try {
    const response = await positionApi.exportToExcel(filters);

    const timestamp = new Date().toISOString().split("T")[0];
    const fileName = `danh-sach-chuc-vu-${timestamp}.xlsx`;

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
export const handlePositionImport = async (file: File) => {
  try {
    const response = await positionApi.importFromExcel(file);
    return response.data;
  } catch (error: any) {
    console.error("Lỗi khi import Excel:", error);
    throw error;
  }
};

/**
 * Helper function để download template
 */
export const handlePositionTemplateDownload = async () => {
  try {
    const response = await positionApi.downloadTemplate();

    const fileName = "template-nhap-chuc-vu.xlsx";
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
 * Helper function để xóa nhiều positions
 */
export const handleDeleteMultiplePositions = async (ids: number[]) => {
  try {
    const response = await positionApi.deleteMultiple(ids);
    return response.data;
  } catch (error: any) {
    console.error("Lỗi khi xóa nhiều positions:", error);
    throw error;
  }
};

/**
 * Helper function để kiểm tra tên position
 */
export const handleCheckPositionName = async (
  name: string,
  excludeId?: number,
) => {
  try {
    const response = await positionApi.checkNameExists(name, excludeId);
    return response.data.data.exists;
  } catch (error: any) {
    console.error("Lỗi khi kiểm tra tên position:", error);
    return false;
  }
};

/**
 * Helper function để kiểm tra mã position
 */
export const handleCheckPositionCode = async (
  code: string,
  excludeId?: number,
) => {
  try {
    const response = await positionApi.checkCodeExists(code, excludeId);
    return response.data.data.exists;
  } catch (error: any) {
    console.error("Lỗi khi kiểm tra mã position:", error);
    return false;
  }
};

/**
 * Helper function để lấy danh sách dropdown
 */
export const handleGetPositionDropdown = async (): Promise<
  DropdownOption[]
> => {
  try {
    const response = await positionApi.getDropdown();
    return response.data.data;
  } catch (error: any) {
    console.error("Lỗi khi lấy danh sách dropdown:", error);
    return [];
  }
};

/**
 * Helper function để lấy danh sách active positions cho dropdown
 */
export const handleGetActivePositionDropdown = async (): Promise<
  DropdownOption[]
> => {
  try {
    const response = await positionApi.getActivePositions();
    return response.data.data.map((position: Position) => ({
      value: position.id,
      label: position.name,
      code: position.code,
      level: position.level,
    }));
  } catch (error: any) {
    console.error("Lỗi khi lấy danh sách active positions:", error);
    return [];
  }
};

/**
 * Helper function để tạo position mới với validation
 */
export const handleCreatePosition = async (data: PositionPayload) => {
  try {
    // Kiểm tra tên trước khi tạo
    const nameExists = await handleCheckPositionName(data.name);
    if (nameExists) {
      throw new Error("Tên chức vụ đã tồn tại");
    }

    // Kiểm tra mã nếu có
    if (data.code) {
      const codeExists = await handleCheckPositionCode(data.code);
      if (codeExists) {
        throw new Error("Mã chức vụ đã tồn tại");
      }
    }

    const response = await positionApi.create(data);
    return response.data;
  } catch (error: any) {
    console.error("Lỗi khi tạo position:", error);
    throw error;
  }
};

/**
 * Helper function để cập nhật position với validation
 */
export const handleUpdatePosition = async (
  id: number,
  data: Partial<PositionPayload>,
) => {
  try {
    // Kiểm tra tên trước khi cập nhật
    if (data.name) {
      const nameExists = await handleCheckPositionName(data.name, id);
      if (nameExists) {
        throw new Error("Tên chức vụ đã tồn tại");
      }
    }

    // Kiểm tra mã nếu có
    if (data.code) {
      const codeExists = await handleCheckPositionCode(data.code, id);
      if (codeExists) {
        throw new Error("Mã chức vụ đã tồn tại");
      }
    }

    const response = await positionApi.update(id, data);
    return response.data;
  } catch (error: any) {
    console.error("Lỗi khi cập nhật position:", error);
    throw error;
  }
};

/**
 * Helper function để toggle trạng thái position
 */
export const handleTogglePositionStatus = async (id: number) => {
  try {
    const response = await positionApi.toggleStatus(id);
    return response.data;
  } catch (error: any) {
    console.error("Lỗi khi toggle trạng thái position:", error);
    throw error;
  }
};

/**
 * Helper function để lấy thống kê positions
 */
export const handleGetPositionStatistics = async () => {
  try {
    const response = await positionApi.getStatistics();
    return response.data;
  } catch (error: any) {
    console.error("Lỗi khi lấy thống kê positions:", error);
    throw error;
  }
};

export default positionApi;

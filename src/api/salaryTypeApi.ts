// src/api/salaryTypeApi.ts
import axiosClient from "./axiosClient";

export interface SalaryTypeResponse {
  id: number;
  name: string;
  code: string;
  description?: string;
  category: "basic" | "allowance" | "bonus" | "deduction" | "overtime";
  is_taxable: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface PaginatedSalaryTypeResponse {
  success: boolean;
  data: SalaryTypeResponse[];
  pagination: {
    totalItems: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
  };
}

const salaryTypeApi = {
  // ===============================
  // BASIC CRUD APIs
  // ===============================

  // Lấy danh sách + tìm kiếm + lọc (phân trang)
  getAll: (
    page: number = 1,
    pageSize: number = 10,
    search?: string,
    category?: string,
    is_active?: boolean,
  ) => {
    const params: any = { page, pageSize };
    if (search) params.search = search;
    if (category) params.category = category;
    if (typeof is_active === "boolean") params.is_active = is_active;

    return axiosClient.get<PaginatedSalaryTypeResponse>("salary-types", {
      params,
    });
  },

  // Lấy danh sách active cho dropdown
  getForDropdown: () => axiosClient.get("salary-types/dropdown"),

  // Lấy theo ID
  getById: (id: number) =>
    axiosClient.get<SalaryTypeResponse>(`salary-types/${id}`),

  // Tạo mới
  create: (data: {
    name: string;
    code: string;
    category: "basic" | "allowance" | "bonus" | "deduction" | "overtime";
    description?: string;
    is_taxable?: boolean;
    is_active?: boolean;
  }) => axiosClient.post<SalaryTypeResponse>("salary-types", data),

  // Cập nhật
  update: (
    id: number,
    data: Partial<{
      name: string;
      code: string;
      category: string;
      description?: string;
      is_taxable?: boolean;
      is_active?: boolean;
    }>,
  ) => axiosClient.put<SalaryTypeResponse>(`salary-types/${id}`, data),

  // Toggle trạng thái
  toggleStatus: (id: number) =>
    axiosClient.patch<SalaryTypeResponse>(`salary-types/${id}/toggle`),

  // Xóa
  delete: (id: number) => axiosClient.delete(`salary-types/${id}`),

  // ===============================
  // EXCEL IMPORT/EXPORT APIs
  // ===============================

  // Xuất Excel
  exportToExcel: (filters?: { category?: string; is_active?: boolean }) => {
    const params: any = {};
    if (filters?.category) params.category = filters.category;
    if (filters?.is_active !== undefined) params.is_active = filters.is_active;

    return axiosClient.get("salary-types/export", {
      params,
      responseType: "blob",
    });
  },

  // Nhập Excel
  importFromExcel: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    return axiosClient.post("salary-types/import", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  // Tải template
  downloadTemplate: () =>
    axiosClient.get("salary-types/template", {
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
 * Helper: Xuất danh sách loại lương ra Excel
 */
export const handleSalaryTypeExport = async (
  filters?: { category?: string; is_active?: boolean },
  customFilename?: string,
) => {
  try {
    const response = await salaryTypeApi.exportToExcel(filters);
    const filename =
      customFilename ||
      `loai-luong_${new Date().toISOString().slice(0, 10)}.xlsx`;
    downloadFileFromBlob(response.data, filename);
    return { success: true, message: "Xuất file Excel thành công!" };
  } catch (error: any) {
    console.error("Lỗi xuất Excel loại lương:", error);
    return {
      success: false,
      message: error.response?.data?.message || "Xuất file thất bại!",
    };
  }
};

/**
 * Helper: Tải template Excel loại lương
 */
export const handleSalaryTypeTemplateDownload = async () => {
  try {
    const response = await salaryTypeApi.downloadTemplate();
    downloadFileFromBlob(response.data, "template-loai-luong.xlsx");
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
 * Helper: Import Excel loại lương
 */
export const handleSalaryTypeImport = async (file: File) => {
  try {
    const response = await salaryTypeApi.importFromExcel(file);
    const result = response.data.data;
    return {
      success: true,
      message: `Import thành công! Tổng: ${result.total} | Thêm mới: ${result.success} | Cập nhật: ${result.updated}`,
      data: result,
    };
  } catch (error: any) {
    console.error("Lỗi import Excel:", error);
    const errors = error.response?.data?.data?.errors || [];
    return {
      success: false,
      message: error.response?.data?.message || "Import file thất bại!",
      errors,
    };
  }
};

export default salaryTypeApi;

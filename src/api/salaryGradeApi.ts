// src/services/salaryGradeApi.ts
import axiosClient from "./axiosClient";

export const salaryGradeApi = {
  // ===============================
  // BASIC CRUD APIs
  // ===============================

  // Lấy tất cả bậc lương
  getAll: () => axiosClient.get("salary-grades/all"),

  // Lấy theo phân trang
  getByPage: (page: number = 1, limit: number = 10) =>
    axiosClient.get(`salary-grades/all/page?page=${page}&limit=${limit}`),

  // Tìm kiếm bậc lương (mã, tên, trạng thái)
  search: (
    query: string,
    is_active?: boolean,
    page: number = 1,
    limit: number = 10,
  ) => {
    const params: any = { q: query, page, limit };
    if (typeof is_active === "boolean") params.is_active = is_active;
    return axiosClient.get("salary-grades/search", { params });
  },

  // Lấy bậc lương theo ID
  getById: (id: number) => axiosClient.get(`salary-grades/${id}`),

  // Lấy các bậc lương đang hoạt động
  getActive: () => axiosClient.get("salary-grades/active"),

  // Tạo bậc lương mới
  create: (data: {
    grade_code: string;
    grade_name: string;
    basic_salary: number | string;
    coefficient: number | string;
    min_salary: number | string;
    max_salary: number | string;
    description?: string;
    effective_date?: string;
  }) => axiosClient.post("ry-grades", data),

  // Cập nhật bậc lương
  update: (
    id: number,
    data: {
      grade_code?: string;
      grade_name?: string;
      basic_salary?: number | string;
      coefficient?: number | string;
      min_salary?: number | string;
      max_salary?: number | string;
      description?: string;
      effective_date?: string;
      end_date?: string | null;
    },
  ) => axiosClient.put(`salary-grades/${id}`, data),

  // Cập nhật trạng thái active/inactive
  updateStatus: (id: number, is_active: boolean) =>
    axiosClient.patch(`salary-grades/${id}/status`, { is_active }),

  // Xóa bậc lương
  delete: (id: number) => axiosClient.delete(`ry-grades/${id}`),

  // ===============================
  // EXCEL IMPORT/EXPORT APIs
  // ===============================

  // Xuất danh sách bậc lương ra Excel
  exportToExcel: (filters?: { is_active?: boolean }) => {
    const params: any = {};
    if (filters?.is_active !== undefined) params.is_active = filters.is_active;

    return axiosClient.get("salary-grades/export/excel", {
      params,
      responseType: "blob", // Quan trọng: nhận file binary
    });
  },

  // Nhập bậc lương từ file Excel
  importFromExcel: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    return axiosClient.post("salary-grades/import/excel", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },

  // Tải template Excel
  downloadTemplate: () =>
    axiosClient.get("salary-grades/template/excel", {
      responseType: "blob",
    }),
};

// ===============================
// HELPER FUNCTIONS FOR FILE DOWNLOAD
// ===============================

/**
 * Helper: Tạo và tải file từ Blob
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
 * Helper: Xuất Excel bậc lương
 */
export const handleSalaryGradeExport = async (
  filters?: { is_active?: boolean },
  filename?: string,
) => {
  try {
    const response = await salaryGradeApi.exportToExcel(filters);
    const defaultFilename = `danh-sach-bac-luong-${
      new Date().toISOString().split("T")[0]
    }.xlsx`;

    downloadFileFromBlob(response.data, filename || defaultFilename);
    return { success: true, message: "Xuất file Excel thành công" };
  } catch (error: any) {
    console.error("Lỗi xuất Excel bậc lương:", error);
    return {
      success: false,
      message: error.response?.data?.message || "Lỗi xuất file Excel",
    };
  }
};

/**
 * Helper: Tải template bậc lương
 */
export const handleSalaryGradeTemplateDownload = async () => {
  try {
    const response = await salaryGradeApi.downloadTemplate();
    downloadFileFromBlob(response.data, "template-bac-luong.xlsx");
    return { success: true, message: "Tải template thành công" };
  } catch (error: any) {
    console.error("Lỗi tải template:", error);
    return {
      success: false,
      message: error.response?.data?.message || "Lỗi tải template",
    };
  }
};

/**
 * Helper: Import Excel bậc lương
 */
export const handleSalaryGradeImport = async (file: File) => {
  try {
    const response = await salaryGradeApi.importFromExcel(file);
    return {
      success: true,
      data: response.data,
      message: `Import thành công: ${response.data.data.success} thêm, ${response.data.data.updated} cập nhật`,
    };
  } catch (error: any) {
    console.error("Lỗi import Excel:", error);
    return {
      success: false,
      message: error.response?.data?.message || "Lỗi import file Excel",
      errors: error.response?.data?.data?.errors || [],
    };
  }
};

export default salaryGradeApi;

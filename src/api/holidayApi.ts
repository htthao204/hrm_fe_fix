// services/holidayApi.ts
import axiosClient from "./axiosClient";

export const holidayApi = {
  // ===============================
  // 🔹 BASIC CRUD APIs
  // ===============================

  // Lấy tất cả holidays
  getAll: () => axiosClient.get("holidays/all"),

  // Lấy holidays theo phân trang
  getByPage: (page: number = 1, limit: number = 10) =>
    axiosClient.get(`holidays/all/page?page=${page}&limit=${limit}`),

  // Tìm kiếm holidays
  search: (
    query: string,
    year?: number,
    page: number = 1,
    limit: number = 10,
  ) => {
    const params: any = { q: query, page, limit };
    if (year) params.year = year;
    return axiosClient.get("holidays/search", { params });
  },

  // Lấy holiday theo ID
  getById: (id: number) => axiosClient.get(`holidays/${id}`),

  // Lấy holidays theo năm
  getByYear: (year: number) => axiosClient.get(`holidays/by-year?year=${year}`),

  // Lấy holidays active
  getActive: (year?: number) => {
    const params: any = {};
    if (year) params.year = year;
    return axiosClient.get("holidays/active", { params });
  },

  // Lấy holidays trong khoảng thời gian
  getInRange: (startDate: string, endDate: string) =>
    axiosClient.get(`holidays/range?startDate=${startDate}&endDate=${endDate}`),

  // Tạo holiday mới
  create: (data: {
    name: string;
    holidayDate: string; // YYYY-MM-DD
    year: number;
    isRecurring?: boolean;
    description?: string;
    type?: string;
    isActive?: boolean;
  }) => axiosClient.post("days", data),

  // Cập nhật holiday
  update: (
    id: number,
    data: {
      name: string;
      holidayDate: string;
      year: number;
      isRecurring?: boolean;
      description?: string;
      type?: string;
      isActive?: boolean;
    },
  ) => axiosClient.put(`holidays/${id}`, data),

  // Cập nhật trạng thái active/inactive
  updateStatus: (id: number, isActive: boolean) =>
    axiosClient.patch(`holidays/${id}/status`, { isActive }),

  // Xóa holiday
  delete: (id: number) => axiosClient.delete(`holidays/${id}`),

  // ===============================
  // 🔹 EXCEL IMPORT/EXPORT APIs
  // ===============================

  // Xuất danh sách holidays ra Excel
  exportToExcel: (filters?: { year?: number; isActive?: boolean }) => {
    const params: any = {};
    if (filters?.year) params.year = filters.year;
    if (filters?.isActive !== undefined) params.isActive = filters.isActive;

    return axiosClient.get("holidays/export/excel", {
      params,
      responseType: "blob", // Quan trọng: để nhận file binary
    });
  },

  // Nhập holidays từ file Excel
  importFromExcel: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    return axiosClient.post("holidays/import/excel", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },

  // Tải template Excel
  downloadTemplate: () =>
    axiosClient.get("holidays/template/excel", {
      responseType: "blob", // Quan trọng: để nhận file binary
    }),
};

// ===============================
// 🔹 HELPER FUNCTIONS FOR FILE DOWNLOAD
// ===============================

/**
 * Helper function để download file từ blob
 */
export const downloadFileFromBlob = (blob: Blob, filename: string) => {
  // Tạo URL từ blob
  const url = window.URL.createObjectURL(blob);

  // Tạo link ẩn để download
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);

  // Trigger download
  link.click();

  // Cleanup
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

/**
 * Helper function để xử lý download Excel
 */
export const handleExcelExport = async (
  filters?: { year?: number; isActive?: boolean },
  filename?: string,
) => {
  try {
    const response = await holidayApi.exportToExcel(filters);

    // Tạo tên file mặc định nếu không có
    const defaultFilename = `danh-sach-ngay-le-${
      new Date().toISOString().split("T")[0]
    }.xlsx`;

    downloadFileFromBlob(response.data, filename || defaultFilename);

    return { success: true, message: "Xuất file Excel thành công" };
  } catch (error: any) {
    console.error("Lỗi xuất file Excel:", error);
    return {
      success: false,
      message: error.response?.data?.message || "Lỗi xuất file Excel",
    };
  }
};

/**
 * Helper function để xử lý download template
 */
export const handleTemplateDownload = async () => {
  try {
    const response = await holidayApi.downloadTemplate();
    downloadFileFromBlob(response.data, "template-ngay-le.xlsx");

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
 * Helper function để xử lý import Excel
 */
export const handleExcelImport = async (file: File) => {
  try {
    const response = await holidayApi.importFromExcel(file);
    return {
      success: true,
      data: response.data,
      message: "Import file Excel thành công",
    };
  } catch (error: any) {
    console.error("Lỗi import file Excel:", error);
    return {
      success: false,
      message: error.response?.data?.message || "Lỗi import file Excel",
      errors: error.response?.data?.errors || [],
    };
  }
};

export default holidayApi;

// src/api/contractTypeApi.ts
import axiosClient from "./axiosClient";

export interface ContractType {
  id: number;
  name: string;
  code?: string;
  description?: string;
  durationMonths?: number;
  noticeDays?: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: number;
  updatedBy?: number;
}

export const contractTypeApi = {
  /**
   * Lấy tất cả loại hợp đồng có phân trang và filters
   * @param page - Trang số
   * @param limit - Số lượng mỗi trang
   * @param filters - Filter object
   */
  getAll: (page?: number, limit?: number, filters?: any) => {
    const params: any = {};
    if (page) params.page = page;
    if (limit) params.limit = limit;

    // Thêm các filter nếu có
    if (filters) {
      Object.keys(filters).forEach((key) => {
        if (filters[key] !== undefined && filters[key] !== "") {
          params[key] = filters[key];
        }
      });
    }

    return axiosClient.get("/contract-types", { params });
  },

  /**
   * Lấy tất cả loại hợp đồng active (cho dropdown)
   */
  getAllActive: () => axiosClient.get("/contract-types/active"),

  /**
   * Lấy loại hợp đồng theo ID
   * @param id - ID của loại hợp đồng
   */
  getById: (id: number) => axiosClient.get(`/contract-types/${id}`),

  /**
   * Tạo loại hợp đồng mới
   * @param data - Dữ liệu loại hợp đồng
   */
  create: (data: {
    name: string;
    code?: string;
    description?: string;
    durationMonths?: number;
    noticeDays?: number;
    isActive?: boolean;
  }) => axiosClient.post("/contract-types", data),

  /**
   * Cập nhật loại hợp đồng
   * @param id - ID của loại hợp đồng
   * @param data - Dữ liệu cập nhật
   */
  update: (
    id: number,
    data: {
      name?: string;
      code?: string;
      description?: string;
      durationMonths?: number;
      noticeDays?: number;
      isActive?: boolean;
    },
  ) => axiosClient.put(`/contract-types/${id}`, data),

  /**
   * Xóa loại hợp đồng
   * @param id - ID của loại hợp đồng
   */
  delete: (id: number) => axiosClient.delete(`/contract-types/${id}`),

  /**
   * Xuất danh sách loại hợp đồng ra Excel
   */
  exportToExcel: () =>
    axiosClient.get("/contract-types/export", {
      responseType: "blob",
    }),
};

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
export const handleContractTypesExport = async (filename?: string) => {
  try {
    const response = await contractTypeApi.exportToExcel();

    // Tạo tên file mặc định nếu không có
    const defaultFilename = `danh-sach-loai-hop-dong-${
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

export default contractTypeApi;

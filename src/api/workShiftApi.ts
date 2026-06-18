// services/shiftApi.ts
import axiosClient from "./axiosClient";

export interface WorkShift {
  id: number;
  code: string;
  name: string;
  startTime: string;
  endTime: string;
  breakStart?: string | null;
  breakEnd?: string | null;
  totalHours: number;
  isNightShift?: boolean;
  isActive?: boolean;
  description?: string | null;
}

export interface WorkShiftPayload {
  code: string;
  name: string;
  startTime: string;
  endTime: string;
  breakStart?: string;
  breakEnd?: string;
  totalHours: number;
  isNightShift?: boolean;
  isActive?: boolean;
  description?: string;
}

export interface BulkOperationPayload {
  ids: number[];
  status?: boolean;
}

export const shiftApi = {
  // ===== CRUD OPERATIONS =====
  getAllPaging: (page: number = 1, pageSize: number = 10) =>
    axiosClient.get(`work-shifts/?page=${page}&pageSize=${pageSize}`),

  getById: (id: number) => axiosClient.get(`work-shifts//${id}`),

  create: (data: WorkShiftPayload) => axiosClient.post("work-shifts/", data),

  update: (id: number, data: Partial<WorkShiftPayload>) =>
    axiosClient.put(`work-shifts//${id}`, data),

  delete: (id: number) => axiosClient.delete(`work-shifts//${id}`),

  // ===== BULK OPERATIONS =====
  bulkDelete: (ids: number[]) =>
    axiosClient.post("work-shifts//bulk/delete", { ids }),

  bulkUpdateStatus: (ids: number[], status: boolean) =>
    axiosClient.post("work-shifts//bulk/update-status", { ids, status }),

  // ===== EXPORT/IMPORT OPERATIONS =====
  exportToExcel: () =>
    axiosClient.get("work-shifts//export/excel", {
      responseType: "blob", // Quan trọng cho file download
    }),

  importFromExcel: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    return axiosClient.post("work-shifts//import/excel", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },

  downloadTemplate: () =>
    axiosClient.get("work-shifts//template/download", {
      responseType: "blob",
    }),

  // ===== UTILITY FUNCTIONS =====

  // Helper để download file từ blob
  downloadBlob: (blob: Blob, fileName: string) => {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  },

  // Wrapper cho export Excel
  handleExportExcel: async () => {
    try {
      const response = await shiftApi.exportToExcel();
      const fileName = `danh-sach-ca-lam-viec-${
        new Date().toISOString().split("T")[0]
      }.xlsx`;
      shiftApi.downloadBlob(response.data, fileName);
      return { success: true, fileName };
    } catch (error) {
      console.error("Lỗi khi export Excel:", error);
      return { success: false, error: error.message };
    }
  },

  // Wrapper cho download template
  handleDownloadTemplate: async () => {
    try {
      const response = await shiftApi.downloadTemplate();
      const fileName = "template-ca-lam-viec.xlsx";
      shiftApi.downloadBlob(response.data, fileName);
      return { success: true, fileName };
    } catch (error) {
      console.error("Lỗi khi download template:", error);
      return { success: false, error: error.message };
    }
  },

  // Wrapper cho import Excel
  handleImportExcel: async (file: File) => {
    try {
      const response = await shiftApi.importFromExcel(file);
      return response.data;
    } catch (error) {
      console.error("Lỗi khi import Excel:", error);
      throw error;
    }
  },
};

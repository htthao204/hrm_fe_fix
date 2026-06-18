import axiosClient from "../../../../api/axiosClient";

export const leaveTypeApi = {
  // Lấy danh sách loại nghỉ phép có phân trang và search
  getAllPaging: (
    page: number = 1,
    pageSize: number = 10,
    search: string = "",
  ) =>
    axiosClient.get(`leave-types`, {
      params: { page, pageSize, search },
    }),

  getById: (id: number) => axiosClient.get(`leave-types/${id}`),

  create: (data: { name: string; description?: string }) =>
    axiosClient.post(`leave-types`, data),

  update: (id: number, data: { name?: string; description?: string }) =>
    axiosClient.put(`leave-types/${id}`, data),

  delete: (id: number) => axiosClient.delete(`leave-types/${id}`),
};

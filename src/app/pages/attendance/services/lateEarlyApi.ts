import axiosClient from "../../../../api/axiosClient";

export const lateEarlyApi = {
  // Lấy danh sách bản ghi phân trang
  getAllPaging: (page: number, pageSize: number) =>
    axiosClient.get(`/late-early?page=${page}&pageSize=${pageSize}`),

  // Lấy thống kê
  getStats: () => axiosClient.get("/late-early/stats"),

  // Cập nhật trạng thái
  update: (id: number, data: { status?: string }) =>
    axiosClient.put(`/late-early/${id}`, data),

  // Thêm ghi chú
  addNote: (id: number, note: string) =>
    axiosClient.put(`/late-early/${id}/note`, { note }),

  // Xử lý hàng loạt
  bulkUpdate: (ids: number[], status: string) =>
    axiosClient.put(`/late-early/bulk-update`, { ids, status }),
};

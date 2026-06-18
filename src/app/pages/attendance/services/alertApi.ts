import axiosClient from "../../../../api/axiosClient";

export const alertApi = {
  // Lấy danh sách cảnh báo phân trang
  getAllPaging: (page: number, pageSize: number) =>
    axiosClient.get(`/attendance-alerts?page=${page}&pageSize=${pageSize}`),

  // Lấy thống kê cảnh báo
  getStats: () => axiosClient.get("/attendance-alerts/stats"),

  // Đánh dấu đã đọc
  markAsRead: (id: number) => axiosClient.put(`/attendance-alerts/${id}/read`),

  // Đánh dấu tất cả đã đọc
  markAllAsRead: () => axiosClient.put("/attendance-alerts/mark-all-read"),

  // Cập nhật trạng thái
  updateStatus: (id: number, status: string) =>
    axiosClient.put(`/attendance-alerts/${id}/status`, { status }),

  // Thêm ghi chú
  addNote: (id: number, note: string) =>
    axiosClient.put(`/attendance-alerts/${id}/note`, { note }),

  // Xóa cảnh báo
  delete: (id: number) => axiosClient.delete(`/attendance-alerts/${id}`),
};

import axiosClient from "../../../../api/axiosClient";

export interface WorkShift {
  id: number;
  name: string;
  startTime: string; // 'HH:mm:ss'
  endTime: string; // 'HH:mm:ss'
  totalHours: string; // từ API trả về string
  breakTime?: number; // có thể không có trong response
  description?: string;
  color?: string; // có thể không có trong response
  isActive?: boolean; // có thể không có trong response
  createdAt: string; // 'created_at' từ API
  updatedAt: string; // 'updated_at' từ API
}

export interface CreateWorkShiftRequest {
  name: string;
  startTime: string;
  endTime: string;
  breakTime?: number;
  description?: string;
  color?: string;
  isActive?: boolean;
}

export interface UpdateWorkShiftRequest
  extends Partial<CreateWorkShiftRequest> {
  id: number;
}

export interface WorkShiftListResponse {
  success: boolean;
  code: number;
  message: string;
  error: string | null;
  data: WorkShift[];
  totalItems: number;
}

export interface WorkShiftResponse {
  success: boolean;
  code: number;
  message: string;
  error: string | null;
  data: WorkShift;
}

export const shiftApi = {
  // Lấy tất cả ca làm việc với phân trang
  getAllPaging: (page: number = 1, pageSize: number = 10) =>
    axiosClient.get<WorkShiftListResponse>("/work-shifts", {
      params: { page, pageSize },
    }),

  // Lấy tất cả ca làm việc (không phân trang)
  getAll: () => axiosClient.get<WorkShiftListResponse>("/work-shifts"),

  // Lấy ca làm việc theo ID
  getById: (id: number) =>
    axiosClient.get<WorkShiftResponse>(`/work-shifts/${id}`),

  // Lấy ca làm việc đang hoạt động
  getActiveShifts: () =>
    axiosClient.get<WorkShiftListResponse>("/work-shifts?isActive=true"),

  // Tạo ca làm việc mới
  create: (data: CreateWorkShiftRequest) =>
    axiosClient.post<WorkShiftResponse>("/work-shifts", data),

  // Cập nhật ca làm việc
  update: (id: number, data: Partial<CreateWorkShiftRequest>) =>
    axiosClient.put<WorkShiftResponse>(`/work-shifts/${id}`, data),

  // Xóa ca làm việc
  delete: (id: number) => axiosClient.delete(`/work-shifts/${id}`),

  // Lấy ca làm việc theo tên (tìm kiếm)
  getByName: (name: string) =>
    axiosClient.get<WorkShiftListResponse>(`/work-shifts?name=${name}`),
};

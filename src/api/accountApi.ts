// api/accountApi.ts
import axiosClient from "./axiosClient";

// Tạo interface tại đây nếu không import được
export interface IAccountResponse {
  id: number;
  username: string;
  roleId: number;
  is_active: boolean;
  last_login?: string | null;
  created_at?: string;
  updated_at?: string;
  role?: {
    id: number;
    name: string;
    description?: string;
    permissions?: Array<{
      id: number;
      name: string;
      code: string;
      description?: string;
    }>;
  };
}

export interface CreateAccountRequest {
  username: string;
  password: string;
  roleId: number;
  is_active?: boolean;
}

export interface UpdateAccountRequest {
  username?: string;
  password?: string;
  roleId?: number;
  is_active?: boolean;
}

export interface ApiResponse<T = any> {
  success: boolean;
  code: number;
  error?: string;
  message?: string;
  data?: T;
  total?: number;
}

export const accountApi = {
  // Lấy thông tin user đang đăng nhập
  getMe: () => axiosClient.get<ApiResponse>("/accounts/me"),

  // Lấy tất cả accounts
  getAll: () => axiosClient.get<ApiResponse<IAccountResponse[]>>("/accounts"),

  // Lấy account theo ID
  getById: (id: number) =>
    axiosClient.get<ApiResponse<IAccountResponse>>(`/accounts/${id}`),

  // Tạo account mới
  create: (data: CreateAccountRequest) =>
    axiosClient.post<ApiResponse<IAccountResponse>>("/accounts", data),

  // Cập nhật account (PUT - full update)
  update: (id: number, data: UpdateAccountRequest) =>
    axiosClient.put<ApiResponse<IAccountResponse>>(`/accounts/${id}`, data),

  // Cập nhật account (PATCH - partial update)
  patch: (id: number, data: UpdateAccountRequest) =>
    axiosClient.patch<ApiResponse<IAccountResponse>>(`/accounts/${id}`, data),

  // Xóa account
  delete: (id: number) => axiosClient.delete<ApiResponse>(`/accounts/${id}`),

  // Cập nhật role của account
  updateRole: (id: number, roleId: number) =>
    axiosClient.patch<ApiResponse<IAccountResponse>>(`/accounts/${id}`, {
      roleId,
    }),

  // Cập nhật trạng thái active của account
  updateStatus: (id: number, is_active: boolean) =>
    axiosClient.patch<ApiResponse<IAccountResponse>>(`/accounts/${id}`, {
      is_active,
    }),

  // Đổi mật khẩu
  changePassword: (id: number, newPassword: string) =>
    axiosClient.patch<ApiResponse<IAccountResponse>>(`/accounts/${id}`, {
      password: newPassword,
    }),
};

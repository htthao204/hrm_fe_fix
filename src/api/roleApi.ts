// api/roleApi.ts
import axiosClient from "./axiosClient";

export interface Role {
  id: number;
  name: string;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
  permissions?: Array<{
    id: number;
    name: string;
    code: string;
    description?: string;
  }>;
}

export interface CreateRoleRequest {
  name: string;
  description?: string;
  permissionIds?: number[]; // Danh sách ID permissions
}

export interface UpdateRoleRequest {
  name?: string;
  description?: string;
  permissionIds?: number[];
}

export interface ApiResponse<T = any> {
  success: boolean;
  code: number;
  error?: string;
  message?: string;
  data?: T;
  total?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
}

export const roleApi = {
  // ===============================
  // 🔹 BASIC CRUD API
  // ===============================

  // Lấy tất cả roles có phân trang
  getAll: (params?: {
    page?: number;
    limit?: number;
    search?: string;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
  }): Promise<ApiResponse<Role[]>> => axiosClient.get("roles/all", { params }),

  // Lấy danh sách roles đơn giản (không phân trang - cho dropdown)
  getAllSimple: (): Promise<ApiResponse<Pick<Role, "id" | "name">[]>> =>
    axiosClient.get("roles/simple"),

  // Kiểm tra role tồn tại
  checkExists: (name: string): Promise<ApiResponse<{ exists: boolean }>> =>
    axiosClient.get("roles/check", { params: { name } }),

  // Lấy role theo ID
  getById: (id: number): Promise<ApiResponse<Role>> =>
    axiosClient.get(`roles/${id}`),

  // Tạo role mới
  create: (data: CreateRoleRequest): Promise<ApiResponse<Role>> =>
    axiosClient.post("s", data),

  // Cập nhật role
  update: (id: number, data: UpdateRoleRequest): Promise<ApiResponse<Role>> =>
    axiosClient.put(`roles/${id}`, data),

  // Cập nhật role (partial update)
  patch: (
    id: number,
    data: Partial<UpdateRoleRequest>,
  ): Promise<ApiResponse<Role>> => axiosClient.patch(`roles/${id}`, data),

  // Xóa role
  delete: (id: number): Promise<ApiResponse> =>
    axiosClient.delete(`roles/${id}`),

  // ===============================
  // 🔹 PERMISSION MANAGEMENT
  // ===============================

  // Thêm permissions cho role
  addPermissions: (
    roleId: number,
    permissionIds: number[],
  ): Promise<ApiResponse<Role>> =>
    axiosClient.post(`roles/${roleId}/permissions`, { permissionIds }),

  // Xóa permissions khỏi role
  removePermissions: (
    roleId: number,
    permissionIds: number[],
  ): Promise<ApiResponse<Role>> =>
    axiosClient.delete(`roles/${roleId}/permissions`, {
      data: { permissionIds },
    }),

  // Cập nhật toàn bộ permissions của role (replace)
  updatePermissions: (
    roleId: number,
    permissionIds: number[],
  ): Promise<ApiResponse<Role>> =>
    axiosClient.put(`roles/${roleId}/permissions`, { permissionIds }),

  // Lấy danh sách permissions của role
  getRolePermissions: (roleId: number): Promise<ApiResponse<any[]>> =>
    axiosClient.get(`roles/${roleId}/permissions`),

  // ===============================
  // 🔹 USER/ACCOUNT MANAGEMENT
  // ===============================

  // Lấy danh sách users có role này
  getRoleUsers: (roleId: number): Promise<ApiResponse<any[]>> =>
    axiosClient.get(`roles/${roleId}/users`),

  // Đếm số users có role này
  countRoleUsers: (roleId: number): Promise<ApiResponse<{ count: number }>> =>
    axiosClient.get(`roles/${roleId}/users/count`),
};

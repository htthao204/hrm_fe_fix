import axiosClient from "../../../../api/axiosClient";

export const departmentApi = {
  getAllPaging: (page: number = 1, size: number = 10) =>
    axiosClient.get("/departments/all/page", {
      params: { page, size },
    }),

  getById: (id: number) => axiosClient.get(`/departments/${id}`),

  create: (data: { name: string; description?: string; managerId?: number }) =>
    axiosClient.post("/departments", data),

  update: (
    id: number,
    data: { name: string; description?: string; managerId?: number }
  ) => axiosClient.put(`/departments/${id}`, data),

  delete: (id: number) => axiosClient.delete(`/departments/${id}`),
};

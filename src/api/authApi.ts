import axiosClient from "./axiosClient";

export const authApi = {
  register: (data: { username: string; password: string; roleId: number }) =>
    axiosClient.post("/auth/register", data),

  login: (data: { username: string; password: string }) =>
    axiosClient.post("/auth/login", data),

  refreshToken: (refreshToken: string) =>
    axiosClient.post("/auth/refreshToken", { refreshToken }),
};

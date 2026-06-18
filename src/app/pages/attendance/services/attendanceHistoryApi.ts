// src/pages/attendance-history/services/attendanceHistoryApi.ts
import axiosClient from "../../../../api/axiosClient";
import { AttendanceRecord } from "../AttendanceHistoryPage";

export interface AttendanceHistoryQueryParams {
  page?: number;
  pageSize?: number;
  employeeName?: string;
  department?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
}

export const attendanceHistoryApi = {
  getAll: (params?: AttendanceHistoryQueryParams) =>
    axiosClient.get("/attendance-history", { params }),

  getById: (id: number) => axiosClient.get(`/attendance-history/${id}`),

  getByEmployee: (
    employeeId: number,
    params?: { startDate?: string; endDate?: string }
  ) =>
    axiosClient.get(`/attendance-history/employee/${employeeId}`, { params }),

  getByDateRange: (
    startDate: string,
    endDate: string,
    params?: { department?: string }
  ) =>
    axiosClient.get("/attendance-history/date-range", {
      params: { startDate, endDate, ...params },
    }),

  exportData: (params: AttendanceHistoryQueryParams) =>
    axiosClient.get("/attendance-history/export", {
      params,
      responseType: "blob",
    }),

  getStats: (params?: {
    startDate?: string;
    endDate?: string;
    department?: string;
  }) => axiosClient.get("/attendance-history/stats", { params }),
};

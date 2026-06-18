// src/pages/attendance-detail/services/attendanceDetailApi.ts
import axiosClient from "../../../../api/axiosClient";
import { AttendanceDetail } from "../AttendanceDetailPage";

export interface AttendanceDetailQueryParams {
  page?: number;
  pageSize?: number;
  employeeName?: string;
  department?: string;
  status?: string;
  workShift?: string;
  date?: string;
  startDate?: string;
  endDate?: string;
}

export const attendanceDetailApi = {
  getAll: (params?: AttendanceDetailQueryParams) =>
    axiosClient.get("/attendance-details", { params }),

  getByDate: (
    date: string,
    params?: { department?: string; workShift?: string }
  ) => axiosClient.get(`/attendance-details/date/${date}`, { params }),

  getByEmployee: (
    employeeId: number,
    params?: { startDate?: string; endDate?: string }
  ) =>
    axiosClient.get(`/attendance-details/employee/${employeeId}`, { params }),

  approve: (id: number) =>
    axiosClient.patch(`/attendance-details/${id}/approve`),

  bulkApprove: (ids: number[]) =>
    axiosClient.post("/attendance-details/bulk-approve", { ids }),

  update: (id: number, data: Partial<AttendanceDetail>) =>
    axiosClient.put(`/attendance-details/${id}`, data),

  exportDaily: (date: string, params?: { department?: string }) =>
    axiosClient.get("/attendance-details/export-daily", {
      params: { date, ...params },
      responseType: "blob",
    }),

  getSummary: (date: string) =>
    axiosClient.get("/attendance-details/summary", { params: { date } }),
};

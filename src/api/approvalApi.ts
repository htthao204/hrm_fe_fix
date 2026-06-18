// api/approvalApi.ts
import axiosClient from "./axiosClient";

// API cho phê duyệt chấm công
export const attendanceApprovalApi = {
  getAllPaging: (page: number = 1, pageSize: number = 10) =>
    axiosClient.get("/attendance-approvals", {
      params: { page, limit: pageSize },
    }),

  getByFilter: (filters: any, page: number = 1, pageSize: number = 10) =>
    axiosClient.get("/attendance-approvals/filter", {
      params: { ...filters, page, limit: pageSize },
    }),

  approve: (id: string) =>
    axiosClient.patch(`/attendance-approvals/${id}/approve`),

  reject: (id: string, reason: string) =>
    axiosClient.patch(`/attendance-approvals/${id}/reject`, { reason }),

  bulkApprove: (ids: string[]) =>
    axiosClient.post("/attendance-approvals/bulk-approve", { ids }),

  bulkReject: (ids: string[], reason: string) =>
    axiosClient.post("/attendance-approvals/bulk-reject", { ids, reason }),
};

// API cho phê duyệt làm thêm giờ
export const overtimeApprovalApi = {
  getAllPaging: (page: number = 1, pageSize: number = 10) =>
    axiosClient.get("/overtime-requests", {
      params: { page, limit: pageSize, status: "pending" },
    }),

  getByFilter: (filters: any, page: number = 1, pageSize: number = 10) =>
    axiosClient.get("/overtime-requests/filter", {
      params: { ...filters, page, limit: pageSize },
    }),

  approve: (id: string) =>
    axiosClient.patch(`/overtime-requests/${id}/approve`),

  reject: (id: string, reason: string) =>
    axiosClient.patch(`/overtime-requests/${id}/reject`, { reason }),

  bulkApprove: (ids: string[]) =>
    axiosClient.post("/overtime-requests/bulk-approve", { ids }),

  bulkReject: (ids: string[], reason: string) =>
    axiosClient.post("/overtime-requests/bulk-reject", { ids, reason }),

  calculateOvertime: (data: any) =>
    axiosClient.post("/overtime-requests/calculate", data),
};

// API cho phê duyệt điều chỉnh
export const adjustmentApprovalApi = {
  getAllPaging: (page: number = 1, pageSize: number = 10) =>
    axiosClient.get("/attendance-adjustments", {
      params: { page, limit: pageSize, status: "pending" },
    }),

  getByFilter: (filters: any, page: number = 1, pageSize: number = 10) =>
    axiosClient.get("/attendance-adjustments/filter", {
      params: { ...filters, page, limit: pageSize },
    }),

  approve: (id: string) =>
    axiosClient.patch(`/attendance-adjustments/${id}/approve`),

  reject: (id: string, reason: string) =>
    axiosClient.patch(`/attendance-adjustments/${id}/reject`, { reason }),

  bulkApprove: (ids: string[]) =>
    axiosClient.post("/attendance-adjustments/bulk-approve", { ids }),

  bulkReject: (ids: string[], reason: string) =>
    axiosClient.post("/attendance-adjustments/bulk-reject", {
      ids,
      reason,
    }),
};

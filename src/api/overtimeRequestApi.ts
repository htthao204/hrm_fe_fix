import axiosClient from "./axiosClient";

export interface OvertimeRequestPayload {
  employeeId: number;
  workShiftId: number;
  overtimeDate: string; // YYYY-MM-DD
  startTime: string; // HH:mm:ss
  endTime: string; // HH:mm:ss
  totalHours: number;
  reason?: string;
  status?: string;
  approvedBy?: number | null;
  approvedAt?: string | null;
  actualHours?: number | null;
  notes?: string;
}

export interface OvertimeRequestFilter {
  page?: number;
  pageSize?: number;
  status?: string;
  departmentId?: number;
  fromDate?: string;
  toDate?: string;
}

export interface BulkApprovePayload {
  ids: number[];
  approverId: number;
  notes?: string;
}

export interface ApproveAllPayload {
  approverId: number;
  notes?: string;
  departmentId?: number;
  fromDate?: string;
  toDate?: string;
}

// ================================
// 🔹 GET ALL (Phân trang + filter)
// ================================
export const getOvertimeRequests = (params?: OvertimeRequestFilter) => {
  return axiosClient.get("overtime-requests", { params });
};

// ================================
// 🔹 GET BY ID
// ================================
export const getOvertimeRequestById = (id: number) => {
  return axiosClient.get(`overtime-requests/${id}`);
};

// ================================
// 🔹 CREATE
// ================================
export const createOvertimeRequest = (data: OvertimeRequestPayload) => {
  return axiosClient.post("overtime-requests", data);
};

// ================================
// 🔹 UPDATE
// ================================
export const updateOvertimeRequest = (
  id: number,
  data: Partial<OvertimeRequestPayload>,
) => {
  return axiosClient.put(`overtime-requests/${id}`, data);
};

// ================================
// 🔹 DELETE
// ================================
export const deleteOvertimeRequest = (id: number) => {
  return axiosClient.delete(`overtime-requests/${id}`);
};

// ================================
// 🔹 APPROVE (PHÊ DUYỆT ĐƠN GIẢN)
// ================================
export const approveOvertimeRequest = (id: number, approverId: number) => {
  return axiosClient.post(`overtime-requests/${id}/approve`, {
    approverId,
  });
};

// ================================
// 🔹 APPROVE WITH TRANSACTION (PHÊ DUYỆT VỚI TRANSACTION)
// ================================
export const approveOvertimeRequestWithTransaction = (
  id: number,
  approverId: number,
  notes?: string,
) => {
  return axiosClient.post(`overtime-requests/${id}/approve-with-transaction`, {
    approverId,
    notes,
  });
};

// ================================
// 🔹 BULK APPROVE (PHÊ DUYỆT NHIỀU)
// ================================
export const bulkApproveOvertimeRequests = (payload: BulkApprovePayload) => {
  return axiosClient.post("overtime-requests/bulk-approve", payload);
};

// ================================
// 🔹 APPROVE ALL (PHÊ DUYỆT TẤT CẢ)
// ================================
export const approveAllOvertimeRequests = (payload: ApproveAllPayload) => {
  return axiosClient.post("overtime-requests/approve-all", payload);
};

// ================================
// 🔹 REJECT
// ================================
export const rejectOvertimeRequest = (
  id: number,
  approverId: number,
  notes?: string,
) => {
  return axiosClient.post(`overtime-requests/${id}/reject`, {
    approverId,
    notes,
  });
};

// ================================
// 🔹 COMPLETE
// ================================
export const completeOvertimeRequest = (
  id: number,
  actualHours: number,
  notes?: string,
) => {
  return axiosClient.post(`overtime-requests/${id}/complete`, {
    actualHours,
    notes,
  });
};

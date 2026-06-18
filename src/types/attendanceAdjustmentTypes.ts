// types/attendanceAdjustmentTypes.ts
// types/attendanceAdjustmentTypes.ts
export interface AdjustmentStatsResponse {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}

export interface BulkActionResponse {
  totalRequested: number;
  totalApproved: number;
  failedCount: number;
}

export interface ApprovalImpactResponse {
  hoursDifference: number;
  salaryImpact: number;
  attendanceStatusChange: {
    from: string;
    to: string;
  };
  summaryImpact: {
    actualHoursChange: number;
    presentDaysChange: number;
    absentDaysChange: number;
  };
}
export interface AttendanceAdjustmentResponse {
  id: number;
  employeeId: number;
  adjustmentDate: string;
  originalHours: string; // API trả về string (DECIMAL từ database)
  adjustedHours: string; // API trả về string (DECIMAL từ database)
  adjustmentType:
    | "missing_checkin"
    | "missing_checkout"
    | "time_correction"
    | "manual_entry";
  reason: string;
  status: "pending" | "approved" | "rejected";
  requestedBy: number;
  approvedBy: number | null;
  approvedAt: string | null;
  checkinTime?: string | null; // THÊM FIELD MỚI
  checkoutTime?: string | null; // THÊM FIELD MỚI
  reviewNote?: string | null; // THÊM FIELD MỚI
  createdAt: string;
  updatedAt: string;

  // Optional relations (có thể có hoặc không tùy API)
  employee?: {
    id: number;
    employeeCode: string;
    fullName: string;
    email: string;
    phone: string;
    departmentId: number;
    positionId: number;
    hireDate: string;
    accountId: number;
    avatar: string | null;
    status: string;
    maritalStatus: string;
    numberOfDependents: number;
    createdAt: string;
    updatedAt: string;
    department?: {
      // THÊM department object
      id: number;
      name: string;
      code: string;
    };
    position?: {
      // THÊM position object
      id: number;
      name: string;
      description: string;
    };
  };
  requester?: {
    id: number;
    employeeCode: string;
    fullName: string;
    email: string;
    phone: string;
    departmentId: number;
    positionId: number;
    hireDate: string;
    accountId: number;
    avatar: string | null;
    status: string;
    maritalStatus: string;
    numberOfDependents: number;
    createdAt: string;
    updatedAt: string;
  };
  approver?: {
    // THÊM approver object
    id: number;
    employeeCode: string;
    fullName: string;
    email: string;
    phone: string;
  };

  // Computed fields (cho FE)
  employeeCode?: string;
  employeeName?: string;
  department?: string;
  requesterName?: string;
  approverName?: string; // THÊM approverName
}

export interface AttendanceAdjustmentFilter {
  page?: number;
  limit?: number;
  employeeId?: number;
  status?: "pending" | "approved" | "rejected";
  startDate?: string;
  endDate?: string;
  adjustmentType?:
    | "missing_checkin"
    | "missing_checkout"
    | "time_correction"
    | "manual_entry";
}

export interface BulkActionResponse {
  totalRequested: number;
  totalProcessed: number;
  failedCount: number;
  successCount?: number; // THÊM successCount
  failedIds?: number[]; // THÊM failedIds
}

export interface ApprovalImpactResponse {
  hoursDifference: number;
  salaryImpact: number;
  attendanceStatusChange: {
    from: string;
    to: string;
  };
  summaryImpact: {
    actualHoursChange: number;
    presentDaysChange: number;
    absentDaysChange: number;
  };
}

// ==============================
// REQUEST INTERFACES
// ==============================

export interface AdjustmentCreateRequest {
  employeeId: number;
  adjustmentDate: string;
  originalHours: number;
  adjustedHours: number;
  adjustmentType:
    | "missing_checkin"
    | "missing_checkout"
    | "time_correction"
    | "manual_entry";
  reason: string;
  requestedBy: number;
  checkinTime?: string; // THÊM FIELD MỚI
  checkoutTime?: string; // THÊM FIELD MỚI
}

export interface AdjustmentUpdateRequest {
  originalHours?: number;
  adjustedHours?: number;
  adjustmentType?:
    | "missing_checkin"
    | "missing_checkout"
    | "time_correction"
    | "manual_entry";
  reason?: string;
  checkinTime?: string; // THÊM FIELD MỚI
  checkoutTime?: string; // THÊM FIELD MỚI
  reviewNote?: string; // THÊM FIELD MỚI
}

export interface ApprovalRequest {
  approverId: number;
  reviewNote?: string; // ĐỔI TỪ notes THÀNH reviewNote
}

export interface BulkApprovalRequest {
  ids: number[];
  approverId: number;
  reviewNote?: string; // ĐỔI TỪ notes THÀNH reviewNote
}

// ==============================
// RESPONSE INTERFACES
// ==============================

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  error: string | null;
  message: string | null;
  data: T;
  total?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

// ==============================
// UTILITY TYPES
// ==============================

// Type cho việc map data từ API sang FE
export interface AttendanceAdjustmentMapped {
  id: string;
  date: string;
  checkInTime?: string;
  checkOutTime?: string;
  reason: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  reviewedBy?: string;
  reviewNote?: string;
  adjustmentType: string;
  originalHours: number;
  adjustedHours: number;
}

// Type cho form data
export interface AttendanceAdjustmentFormData {
  date: string;
  type: "both" | "checkin" | "checkout";
  checkInTime: string;
  checkOutTime: string;
  reason: string;
}

// Giữ lại các interface cũ cho tương thích
export interface AdjustmentRecord extends AttendanceAdjustmentResponse {}

// Type guards
export const isPendingStatus = (status: string): status is "pending" => {
  return status === "pending";
};

export const isApprovedStatus = (status: string): status is "approved" => {
  return status === "approved";
};

export const isRejectedStatus = (status: string): status is "rejected" => {
  return status === "rejected";
};

export const isValidAdjustmentType = (
  type: string
): type is
  | "missing_checkin"
  | "missing_checkout"
  | "time_correction"
  | "manual_entry" => {
  return [
    "missing_checkin",
    "missing_checkout",
    "time_correction",
    "manual_entry",
  ].includes(type);
};

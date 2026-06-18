export interface ShiftAssignment {
  id: number;
  employeeId: number;
  workShiftId: number;
  assignmentDate: string;
  assignmentType: "regular" | "overtime" | "special";
  approvedBy?: number | null;
  status: "scheduled" | "confirmed" | "cancelled";
  notes?: string | null;
  createdAt: string;
  updatedAt: string;

  // Joined fields
  employeeCode?: string;
  employeeName?: string;
  shiftCode?: string;
  shiftName?: string;
  shiftStartTime?: string;
  shiftEndTime?: string;
  approverCode?: string;
  approverName?: string;
}

export interface CreateShiftAssignmentData {
  employeeId: number;
  workShiftId: number;
  assignmentDate: string;
  assignmentType?: "regular" | "overtime" | "special";
  approvedBy?: number | null;
  status?: "scheduled" | "confirmed" | "cancelled";
  notes?: string | null;
}

export interface UpdateShiftAssignmentData {
  workShiftId?: number;
  assignmentDate?: string;
  assignmentType?: "regular" | "overtime" | "special";
  approvedBy?: number | null;
  status?: "scheduled" | "confirmed" | "cancelled";
  notes?: string | null;
}

export interface BulkCreateShiftAssignmentData {
  assignments: CreateShiftAssignmentData[];
}

export interface ShiftAssignmentQueryParams {
  page?: number;
  pageSize?: number;
  employeeId?: number;
  workShiftId?: number;
  assignmentType?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
}

export interface ShiftAssignmentResponse {
  success: boolean;
  statusCode: number;
  message?: string | null;
  errorMessage?: string | null;
  errorCode?: string | null;
  data?: ShiftAssignment | ShiftAssignment[] | null;
  totalItem?: number | null;
}

export interface ImportResult {
  total: number;
  success: number;
  errors: string[];
  duplicates: number;
  updated: number;
}

export interface ExportFilters {
  employeeIds?: number[];
  workShiftIds?: number[];
  assignmentType?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
}

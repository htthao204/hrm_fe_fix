// src/types/shiftAssignmentTypes.ts
export interface ShiftAssignment {
  id?: number;
  employeeId: number;
  employeeName: string;
  department: string;
  position: string;
  shiftId: number;
  shiftName: string;
  shiftStartTime: string;
  shiftEndTime: string;
  workDate: string;
  status: "scheduled" | "working" | "completed" | "cancelled";
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateShiftAssignmentData {
  employeeId: number;
  employeeName: string;
  department: string;
  position: string;
  shiftId: number;
  shiftName: string;
  shiftStartTime: string;
  shiftEndTime: string;
  workDate: string;
  status: "scheduled" | "working" | "completed" | "cancelled";
  notes?: string;
}

export interface UpdateShiftAssignmentData {
  employeeId?: number;
  employeeName?: string;
  department?: string;
  position?: string;
  shiftId?: number;
  shiftName?: string;
  shiftStartTime?: string;
  shiftEndTime?: string;
  workDate?: string;
  status?: "scheduled" | "working" | "completed" | "cancelled";
  notes?: string;
}

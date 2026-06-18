// types/shiftTypes.ts

export interface WorkShift {
  id: number;
  name: string;
  startTime: string; // định dạng 'HH:mm'
  endTime: string; // định dạng 'HH:mm'
  breakTime: number; // thời gian nghỉ tính bằng phút
  description?: string;
  color: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
export interface CreateWorkShiftRequest {
  name: string;
  startTime: string;
  endTime: string;
  breakTime: number;
  description?: string;
  color: string;
  isActive: boolean;
}

export interface UpdateWorkShiftRequest
  extends Partial<CreateWorkShiftRequest> {
  id: number;
}

export interface WorkShiftFormData {
  name: string;
  startTime: string;
  endTime: string;
  breakTime: number;
  description: string;
  color: string;
  isActive: boolean;
}

export interface ShiftAssignment {
  id: number;
  employeeId: number;
  shiftId: number;
  startDate: string; // định dạng 'YYYY-MM-DD'
  endDate?: string; // định dạng 'YYYY-MM-DD'
  isActive: boolean;
  createdAt: string;
  updatedAt: string;

  // Joined fields
  employeeName?: string;
  employeeCode?: string;
  departmentName?: string;
  shiftName?: string;
  shiftStartTime?: string;
  shiftEndTime?: string;
}

export interface CreateShiftAssignmentRequest {
  employeeId: number;
  shiftId: number;
  startDate: string;
  endDate?: string;
  isActive: boolean;
}

export interface UpdateShiftAssignmentRequest
  extends Partial<CreateShiftAssignmentRequest> {
  id: number;
}

export interface ShiftStatistics {
  totalShifts: number;
  activeShifts: number;
  inactiveShifts: number;
  totalEmployeesAssigned: number;
  shiftsByTime: {
    morning: number;
    afternoon: number;
    evening: number;
    night: number;
  };
}

export interface ShiftFilter {
  isActive?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}

export interface ShiftListResponse {
  data: WorkShift[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ShiftAssignmentFilter {
  employeeId?: number;
  shiftId?: number;
  departmentId?: number;
  isActive?: boolean;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface ShiftAssignmentListResponse {
  data: ShiftAssignment[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Enums
export enum ShiftTimeType {
  MORNING = "morning", // 06:00 - 12:00
  AFTERNOON = "afternoon", // 12:00 - 18:00
  EVENING = "evening", // 18:00 - 24:00
  NIGHT = "night", // 00:00 - 06:00
}

export enum ShiftStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
  ALL = "all",
}

// Utility types
export type ShiftColor =
  | "#3b61bf" // blue
  | "#059669" // green
  | "#d97706" // amber
  | "#dc2626" // red
  | "#7c3aed" // violet
  | "#db2777" // pink
  | "#0891b2" // cyan
  | "#65a30d" // lime
  | "#ca8a04" // yellow
  | "#475569"; // gray

// Constants
export const SHIFT_COLORS: ShiftColor[] = [
  "#3b61bf",
  "#059669",
  "#d97706",
  "#dc2626",
  "#7c3aed",
  "#db2777",
  "#0891b2",
  "#65a30d",
  "#ca8a04",
  "#475569",
];

export const DEFAULT_SHIFT_COLOR: ShiftColor = "#3b61bf";

export const SHIFT_TIME_RANGES = {
  [ShiftTimeType.MORNING]: { start: "06:00", end: "12:00" },
  [ShiftTimeType.AFTERNOON]: { start: "12:00", end: "18:00" },
  [ShiftTimeType.EVENING]: { start: "18:00", end: "24:00" },
  [ShiftTimeType.NIGHT]: { start: "00:00", end: "06:00" },
};

// Response types for API
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

// Props types for components
export interface ShiftFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CreateWorkShiftRequest | UpdateWorkShiftRequest) => void;
  initialData?: WorkShift;
  loading?: boolean;
}

export interface ShiftListProps {
  shifts: WorkShift[];
  loading: boolean;
  onEdit: (shift: WorkShift) => void;
  onDelete: (shiftId: number) => void;
  onToggleStatus: (shiftId: number, isActive: boolean) => void;
}

export interface ShiftCardProps {
  shift: WorkShift;
  onEdit: (shift: WorkShift) => void;
  onDelete: (shiftId: number) => void;
  onToggleStatus: (shiftId: number, isActive: boolean) => void;
}

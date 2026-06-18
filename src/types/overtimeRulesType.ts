// types/overtimeTypes.ts
// types/overtimeTypes.ts - Cập nhật OvertimeRecordFE
export interface OvertimeRecordFE {
  id: string;
  employeeId: number;
  employeeName: string;
  employeeCode: string;
  department: string;
  position?: string;

  // Thông tin ca làm
  workShiftId: number;
  shiftName: string;
  overtimeDate: string;
  startTime: string;
  endTime: string;
  totalHours: number;
  actualHours?: number;

  // Tính toán lương
  multiplier: number;
  calculatedAmount: number;
  baseSalary: number;
  hourlyRate: number;

  // Trạng thái
  reason: string;
  status: "pending" | "approved" | "rejected" | "completed";
  approvedBy?: number;
  approverName?: string;
  approvedAt?: string;

  // Metadata
  notes?: string;
  attachment?: string;
  projectCode?: string;
  taskDescription?: string;

  // Timestamps
  createdAt: string;
  updatedAt: string;
  submittedAt: string;

  // Thêm các field từ API response
  overtimeEmployee?: any; // Giữ lại để có thể truy cập nếu cần
  overtimeWorkShift?: any; // Giữ lại để có thể truy cập nếu cần
}
// Bản ghi làm thêm giờ từ API
export interface OvertimeRecord {
  id: string;
  employee_id: number;
  work_shift_id: number;
  overtime_date: string;
  start_time: string;
  end_time: string;
  total_hours: string; // API trả về string
  reason: string;
  status: "pending" | "approved" | "rejected" | "completed";
  approved_by: number | null;
  approved_at: string | null;
  actual_hours: string | null;
  notes: string | null;
  attachment?: string;
  project_code?: string;
  task_description?: string;
  createdAt: string;
  updatedAt: string;

  // Relations
  overtimeEmployee?: {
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
    deletedAt: string | null;
  };

  overtimeWorkShift?: {
    id: number;
    code: string;
    name: string;
    startTime: string;
    endTime: string;
    breakStart: string;
    breakEnd: string;
    totalHours: string;
    isNightShift: boolean;
    isActive: boolean;
    description: string | null;
    createdAt: string;
    updatedAt: string;
  };
}

// Interface cho FE (computed fields)
export interface OvertimeRecordFE {
  id: string;
  employeeId: number;
  employeeName: string;
  employeeCode: string;
  department: string;
  position?: string;

  // Thông tin ca làm
  workShiftId: number;
  shiftName: string;
  overtimeDate: string;
  startTime: string;
  endTime: string;
  totalHours: number;
  actualHours?: number;

  // Tính toán lương
  multiplier: number;
  calculatedAmount: number;
  baseSalary: number;
  hourlyRate: number;

  // Trạng thái
  reason: string;
  status: "pending" | "approved" | "rejected" | "completed";
  approvedBy?: number;
  approverName?: string;
  approvedAt?: string;

  // Metadata
  notes?: string;
  attachment?: string;
  projectCode?: string;
  taskDescription?: string;

  // Timestamps
  createdAt: string;
  updatedAt: string;
  submittedAt: string;
}

// Request tạo làm thêm giờ
export interface OvertimeCreateRequest {
  employeeId: number;
  workShiftId: number;
  overtimeDate: string;
  startTime: string;
  endTime: string;
  totalHours: number;
  reason: string;
  projectCode?: string;
  taskDescription?: string;
  attachment?: File;
}

// Request cập nhật làm thêm giờ
export interface OvertimeUpdateRequest {
  workShiftId?: number;
  startTime?: string;
  endTime?: string;
  totalHours?: number;
  reason?: string;
  projectCode?: string;
  taskDescription?: string;
}

// Filter cho làm thêm giờ
export interface OvertimeFilter {
  employeeId?: number;
  departmentId?: number;
  status?: string;
  startDate?: string;
  endDate?: string;
  month?: string;
  year?: number;
}

// Thống kê làm thêm giờ
export interface OvertimeSummary {
  totalOvertime: number;
  pendingCount: number;
  approvedCount: number;
  rejectedCount: number;
  totalAmount: number;
  byDepartment: Array<{
    department: string;
    totalHours: number;
    totalAmount: number;
  }>;
  byMonth: Array<{
    month: string;
    totalHours: number;
    totalAmount: number;
  }>;
}

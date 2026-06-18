// types/attendanceTypes.ts
export interface AttendanceRecord {
  id: number;
  employeeId: number;
  workDate: string;
  checkIn: string | null;
  checkOut: string | null;
  status: string;
  notes: string;
  actualHours: number;
  expectedHours: number;
  overtimeHours: number;
  lateMinutes: number;
  earlyMinutes: number;

  employee?: {
    id: number;
    fullName: string;
    employeeCode: string;
    department?: {
      name: string;
    };
    position?: string;
  };

  workShift?: {
    id: number;
    name: string;
  };
}

export interface AttendanceRecordPayload {
  employeeId: number;
  workDate: string;
  checkIn?: string;
  checkOut?: string;
  status: string;
  notes?: string;
}

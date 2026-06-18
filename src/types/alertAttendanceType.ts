export interface AttendanceAlert {
  id: number;
  employeeId: number;
  employeeName: string;
  department: string;
  alertType: string;
  severity: "Critical" | "Warning" | "Info";
  title: string;
  description: string;
  alertDate: string;
  workDate: string;
  data: {
    expectedHours?: number;
    actualHours?: number;
    lateMinutes?: number;
    earlyMinutes?: number;
    missingDays?: number;
    overtimeHours?: number;
  };
  isRead: boolean;
  status: "Chưa xử lý" | "Đang xử lý" | "Đã xử lý";
  notes?: string;
  handledBy?: string;
  handledAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AlertStats {
  critical: number;
  warning: number;
  info: number;
  unread: number;
  total: number;
}

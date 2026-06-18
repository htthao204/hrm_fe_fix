// data-tmpl/data.tsx
import { Box, Chip } from "@mui/material";
import {
  Check,
  Close,
  Visibility,
  Schedule,
  AccessTime,
  Person,
} from "@mui/icons-material";
import type { Column } from "../../../../components/table-header";

// Interface cho bản ghi chấm công cần phê duyệt
export interface AttendanceApproval {
  id: number;
  employeeId: number;
  employeeName: string;
  employeeCode: string;
  department: string;
  position: string;
  workDate: string; // YYYY-MM-DD
  shiftName: string;
  scheduledCheckIn: string;
  scheduledCheckOut: string;
  actualCheckIn: string;
  actualCheckOut: string;
  lateMinutes: number;
  earlyLeaveMinutes: number;
  totalHours: number;
  status: "pending" | "approved" | "rejected";
  reason?: string;
  notes?: string;
  submittedAt: string;
  submittedBy: string;
}

export const columns: Column[] = [
  {
    id: "employeeInfo",
    label: "NHÂN VIÊN",
    minWidth: 180,
    align: "left" as const,
    render: (value, row) => {
      const record = row as AttendanceApproval;
      return (
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              backgroundColor: "#3b61bf",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              fontSize: "14px",
              fontWeight: "600",
            }}
          >
            <Person />
          </Box>
          <Box>
            <Box sx={{ fontWeight: 600, fontSize: "14px" }}>
              {record.employeeName}
            </Box>
            <Box sx={{ fontSize: "12px", color: "text.secondary" }}>
              {record.employeeCode} • {record.position}
            </Box>
            <Box sx={{ fontSize: "11px", color: "text.secondary" }}>
              {record.department}
            </Box>
          </Box>
        </Box>
      );
    },
  },
  {
    id: "workDate",
    label: "NGÀY LÀM VIỆC",
    minWidth: 120,
    align: "center" as const,
    render: (value, row) => {
      const record = row as AttendanceApproval;
      const date = new Date(record.workDate);
      const today = new Date();
      const isToday = date.toDateString() === today.toDateString();

      return (
        <Box sx={{ textAlign: "center" }}>
          <Box sx={{ fontWeight: 600, fontSize: "14px" }}>
            {date.toLocaleDateString("vi-VN")}
          </Box>
          <Box sx={{ fontSize: "12px", color: "text.secondary" }}>
            {date.toLocaleDateString("vi-VN", { weekday: "long" })}
          </Box>
          {isToday && (
            <Chip
              label="Hôm nay"
              color="primary"
              size="small"
              sx={{ mt: 0.5, height: 20, fontSize: "10px" }}
            />
          )}
        </Box>
      );
    },
  },
  {
    id: "shiftInfo",
    label: "CA LÀM",
    minWidth: 120,
    align: "center" as const,
    render: (value, row) => {
      const record = row as AttendanceApproval;
      return (
        <Box sx={{ textAlign: "center" }}>
          <Box
            sx={{ fontWeight: 600, fontSize: "14px", color: "primary.main" }}
          >
            {record.shiftName}
          </Box>
          <Box sx={{ fontSize: "11px", color: "text.secondary" }}>
            {record.scheduledCheckIn} - {record.scheduledCheckOut}
          </Box>
        </Box>
      );
    },
  },
  {
    id: "actualTime",
    label: "GIỜ CHẤM CÔNG",
    minWidth: 150,
    align: "center" as const,
    render: (value, row) => {
      const record = row as AttendanceApproval;
      return (
        <Box sx={{ textAlign: "center" }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              justifyContent: "center",
            }}
          >
            <Schedule sx={{ fontSize: 16, color: "primary.main" }} />
            <Box>
              <Box sx={{ fontWeight: 600, fontSize: "13px" }}>
                {record.actualCheckIn || "--:--"}
              </Box>
              <Box sx={{ fontSize: "11px", color: "text.secondary" }}>Vào</Box>
            </Box>
            <Box sx={{ color: "text.secondary" }}>-</Box>
            <Box>
              <Box sx={{ fontWeight: 600, fontSize: "13px" }}>
                {record.actualCheckOut || "--:--"}
              </Box>
              <Box sx={{ fontSize: "11px", color: "text.secondary" }}>Ra</Box>
            </Box>
          </Box>
        </Box>
      );
    },
  },
  {
    id: "deviation",
    label: "CHÊNH LỆCH",
    minWidth: 130,
    align: "center" as const,
    render: (value, row) => {
      const record = row as AttendanceApproval;
      const hasLate = record.lateMinutes > 0;
      const hasEarlyLeave = record.earlyLeaveMinutes > 0;

      if (!hasLate && !hasEarlyLeave) {
        return (
          <Chip
            label="Đúng giờ"
            color="success"
            size="small"
            sx={{ fontWeight: 500 }}
          />
        );
      }

      return (
        <Box sx={{ textAlign: "center" }}>
          {hasLate && (
            <Box
              sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.5 }}
            >
              <Box
                sx={{ fontSize: "12px", color: "error.main", fontWeight: 500 }}
              >
                +{record.lateMinutes}p
              </Box>
              <Box sx={{ fontSize: "10px", color: "text.secondary" }}>
                đi muộn
              </Box>
            </Box>
          )}
          {hasEarlyLeave && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              <Box
                sx={{
                  fontSize: "12px",
                  color: "warning.main",
                  fontWeight: 500,
                }}
              >
                -{record.earlyLeaveMinutes}p
              </Box>
              <Box sx={{ fontSize: "10px", color: "text.secondary" }}>
                về sớm
              </Box>
            </Box>
          )}
        </Box>
      );
    },
  },
  {
    id: "totalHours",
    label: "TỔNG GIỜ",
    minWidth: 100,
    align: "center" as const,
    render: (value, row) => {
      const record = row as AttendanceApproval;
      const isFullDay = record.totalHours >= 8;

      return (
        <Box sx={{ textAlign: "center" }}>
          <Box
            sx={{
              fontWeight: 600,
              fontSize: "14px",
              color: isFullDay ? "success.main" : "warning.main",
            }}
          >
            {record.totalHours.toFixed(1)}h
          </Box>
          {!isFullDay && (
            <Box sx={{ fontSize: "10px", color: "warning.main" }}>
              Thiếu {(8 - record.totalHours).toFixed(1)}h
            </Box>
          )}
        </Box>
      );
    },
  },
  {
    id: "status",
    label: "TRẠNG THÁI",
    minWidth: 140,
    align: "center" as const,
    render: (value, row) => {
      const record = row as AttendanceApproval;
      const statusConfig = {
        pending: {
          label: "Chờ phê duyệt",
          color: "warning" as const,
          variant: "filled" as const,
        },
        approved: {
          label: "Đã phê duyệt",
          color: "success" as const,
          variant: "filled" as const,
        },
        rejected: {
          label: "Từ chối",
          color: "error" as const,
          variant: "filled" as const,
        },
      };

      const config = statusConfig[record.status] || statusConfig.pending;

      return (
        <Chip
          label={config.label}
          color={config.color}
          variant={config.variant}
          size="small"
          sx={{
            fontWeight: 600,
            fontSize: "11px",
            minWidth: 100,
          }}
        />
      );
    },
  },
  {
    id: "submittedInfo",
    label: "NGƯỜI GỬI",
    minWidth: 150,
    align: "left" as const,
    render: (value, row) => {
      const record = row as AttendanceApproval;
      const submittedDate = new Date(record.submittedAt);

      return (
        <Box>
          <Box sx={{ fontWeight: 500, fontSize: "13px" }}>
            {record.submittedBy}
          </Box>
          <Box sx={{ fontSize: "11px", color: "text.secondary" }}>
            {submittedDate.toLocaleDateString("vi-VN")}
          </Box>
          <Box sx={{ fontSize: "10px", color: "text.secondary" }}>
            {submittedDate.toLocaleTimeString("vi-VN", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </Box>
        </Box>
      );
    },
  },
  {
    id: "actions",
    label: "THAO TÁC",
    minWidth: 180,
    align: "center" as const,
    render: (value, row) => {
      const record = row as AttendanceApproval;
      const isPending = record.status === "pending";

      return (
        <Box sx={{ display: "flex", gap: 1, justifyContent: "center" }}>
          <Box
            sx={{
              display: "flex",
              gap: 0.5,
              "& .action-button": {
                border: "none",
                borderRadius: "4px",
                padding: "6px 8px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all 0.2s",
                fontSize: "12px",
                fontWeight: "500",
                "&:hover": {
                  transform: "translateY(-1px)",
                  boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                },
                "&:disabled": {
                  opacity: 0.5,
                  cursor: "not-allowed",
                  transform: "none",
                  boxShadow: "none",
                },
              },
            }}
          >
            {/* Nút Xem chi tiết - luôn hiển thị */}
            <button
              className="action-button"
              style={{
                background: "rgba(25, 118, 210, 0.08)",
                color: "#1976d2",
              }}
              onClick={(e) => {
                e.stopPropagation();
                // Gọi hàm view detail từ props
                console.log("Xem chi tiết:", record.id);
              }}
              title="Xem chi tiết chấm công"
            >
              <Visibility fontSize="small" sx={{ mr: 0.5 }} />
              Chi tiết
            </button>

            {/* Nút Phê duyệt - chỉ hiển thị khi pending */}
            {isPending && (
              <button
                className="action-button"
                style={{
                  background: "rgba(46, 125, 50, 0.08)",
                  color: "#2e7d32",
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  // Gọi hàm approve từ props
                  console.log("Phê duyệt:", record.id);
                }}
                title="Phê duyệt chấm công"
              >
                <Check fontSize="small" sx={{ mr: 0.5 }} />
                Duyệt
              </button>
            )}

            {/* Nút Từ chối - chỉ hiển thị khi pending */}
            {isPending && (
              <button
                className="action-button"
                style={{
                  background: "rgba(211, 47, 47, 0.08)",
                  color: "#d32f2f",
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  // Gọi hàm reject từ props
                  console.log("Từ chối:", record.id);
                }}
                title="Từ chối chấm công"
              >
                <Close fontSize="small" sx={{ mr: 0.5 }} />
                Từ chối
              </button>
            )}

            {/* Hiển thị trạng thái khi không pending */}
            {!isPending && (
              <Box
                sx={{
                  fontSize: "11px",
                  color:
                    record.status === "approved"
                      ? "success.main"
                      : "error.main",
                  fontWeight: "500",
                  fontStyle: "italic",
                }}
              >
                Đã {record.status === "approved" ? "duyệt" : "từ chối"}
              </Box>
            )}
          </Box>
        </Box>
      );
    },
  },
];

// Sample data for attendance approval
export const sampleAttendanceApprovals: AttendanceApproval[] = [
  {
    id: 1,
    employeeId: 1001,
    employeeName: "Nguyễn Văn A",
    employeeCode: "NV001",
    department: "Kỹ thuật",
    position: "Kỹ sư",
    workDate: "2024-01-15",
    shiftName: "Ca sáng",
    scheduledCheckIn: "08:00",
    scheduledCheckOut: "17:00",
    actualCheckIn: "08:15",
    actualCheckOut: "17:00",
    lateMinutes: 15,
    earlyLeaveMinutes: 0,
    totalHours: 8.0,
    status: "pending",
    reason: "Kẹt xe",
    notes: "Có xác nhận của quản lý",
    submittedAt: "2024-01-15T08:20:00Z",
    submittedBy: "Nguyễn Văn A",
  },
  {
    id: 2,
    employeeId: 1002,
    employeeName: "Trần Thị B",
    employeeCode: "NV002",
    department: "Kinh doanh",
    position: "Nhân viên",
    workDate: "2024-01-15",
    shiftName: "Ca sáng",
    scheduledCheckIn: "08:00",
    scheduledCheckOut: "17:00",
    actualCheckIn: "08:00",
    actualCheckOut: "16:30",
    lateMinutes: 0,
    earlyLeaveMinutes: 30,
    totalHours: 7.5,
    status: "pending",
    reason: "Họp phụ huynh",
    notes: "Đã báo trước với quản lý",
    submittedAt: "2024-01-15T16:35:00Z",
    submittedBy: "Trần Thị B",
  },
  {
    id: 3,
    employeeId: 1003,
    employeeName: "Lê Văn C",
    employeeCode: "NV003",
    department: "Nhân sự",
    position: "Chuyên viên",
    workDate: "2024-01-14",
    shiftName: "Ca chiều",
    scheduledCheckIn: "13:00",
    scheduledCheckOut: "21:00",
    actualCheckIn: "13:00",
    actualCheckOut: "21:00",
    lateMinutes: 0,
    earlyLeaveMinutes: 0,
    totalHours: 8.0,
    status: "approved",
    reason: "",
    notes: "",
    submittedAt: "2024-01-14T21:05:00Z",
    submittedBy: "Lê Văn C",
  },
  {
    id: 4,
    employeeId: 1004,
    employeeName: "Phạm Thị D",
    employeeCode: "NV004",
    department: "Kế toán",
    position: "Kế toán viên",
    workDate: "2024-01-14",
    shiftName: "Ca sáng",
    scheduledCheckIn: "08:00",
    scheduledCheckOut: "17:00",
    actualCheckIn: "09:30",
    actualCheckOut: "17:00",
    lateMinutes: 90,
    earlyLeaveMinutes: 0,
    totalHours: 6.5,
    status: "rejected",
    reason: "Không có lý do chính đáng",
    notes: "Không thông báo trước",
    submittedAt: "2024-01-14T09:45:00Z",
    submittedBy: "Phạm Thị D",
  },
  {
    id: 5,
    employeeId: 1005,
    employeeName: "Hoàng Văn E",
    employeeCode: "NV005",
    department: "IT",
    position: "Lập trình viên",
    workDate: "2024-01-16",
    shiftName: "Ca sáng",
    scheduledCheckIn: "08:00",
    scheduledCheckOut: "17:00",
    actualCheckIn: "08:00",
    actualCheckOut: "20:00",
    lateMinutes: 0,
    earlyLeaveMinutes: 0,
    totalHours: 11.0,
    status: "pending",
    reason: "Làm thêm giờ dự án",
    notes: "Có phê duyệt OT",
    submittedAt: "2024-01-16T20:15:00Z",
    submittedBy: "Hoàng Văn E",
  },
];

// Filter options for attendance approval
export const approvalFilterOptions = {
  status: [
    { value: "all", label: "Tất cả trạng thái" },
    { value: "pending", label: "Chờ phê duyệt" },
    { value: "approved", label: "Đã phê duyệt" },
    { value: "rejected", label: "Từ chối" },
  ],
  department: [
    { value: "all", label: "Tất cả phòng ban" },
    { value: "Kỹ thuật", label: "Kỹ thuật" },
    { value: "Kinh doanh", label: "Kinh doanh" },
    { value: "Nhân sự", label: "Nhân sự" },
    { value: "Kế toán", label: "Kế toán" },
    { value: "IT", label: "IT" },
  ],
  dateRange: [
    { value: "today", label: "Hôm nay" },
    { value: "yesterday", label: "Hôm qua" },
    { value: "thisWeek", label: "Tuần này" },
    { value: "lastWeek", label: "Tuần trước" },
    { value: "thisMonth", label: "Tháng này" },
  ],
};

// Utility functions
export const getStatusColor = (status: string) => {
  switch (status) {
    case "approved":
      return "success";
    case "rejected":
      return "error";
    case "pending":
    default:
      return "warning";
  }
};

export const getStatusText = (status: string) => {
  switch (status) {
    case "approved":
      return "Đã phê duyệt";
    case "rejected":
      return "Từ chối";
    case "pending":
    default:
      return "Chờ phê duyệt";
  }
};

// Mock API functions
export const attendanceApprovalApi = {
  getPendingApprovals: async () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: sampleAttendanceApprovals.filter(
            (item) => item.status === "pending"
          ),
        });
      }, 1000);
    });
  },

  approveAttendance: async (id: number, notes?: string) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ success: true, message: "Đã phê duyệt chấm công" });
      }, 1000);
    });
  },

  rejectAttendance: async (id: number, reason: string) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ success: true, message: "Đã từ chối chấm công" });
      }, 1000);
    });
  },

  getAttendanceDetail: async (id: number) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const detail = sampleAttendanceApprovals.find((item) => item.id === id);
        resolve({ success: true, data: detail });
      }, 500);
    });
  },
};

// data-tmpl/data.tsx
import { Box, Chip } from "@mui/material";
import { Schedule, AccessTime, PowerSettingsNew } from "@mui/icons-material";
import { type WorkShift } from "../../../../../types/shiftTypes";
import { type Column } from "../../../../components/table-header";

export const columns: Column[] = [
  {
    id: "name",
    label: "Tên ca làm việc",
    minWidth: 200,
    align: "left" as const,
    render: (value, row) => {
      const shift = row as WorkShift;
      return (
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Box>
            <Box sx={{ fontWeight: 600, fontSize: "14px" }}>{shift.name}</Box>
            {shift.description && (
              <Box sx={{ fontSize: "12px", color: "text.secondary", mt: 0.5 }}>
                {shift.description}
              </Box>
            )}
          </Box>
        </Box>
      );
    },
  },
  {
    id: "timeRange",
    label: "Thời gian làm việc",
    minWidth: 200,
    align: "left" as const,
    render: (value, row) => {
      const shift = row as WorkShift;
      const formatTime = (timeString: string) => {
        const time = timeString.split(":").slice(0, 2).join(":");
        return new Date(`1970-01-01T${time}`).toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
        });
      };

      return (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Schedule sx={{ fontSize: 18, color: "primary.main" }} />
          <Box>
            <Box sx={{ fontWeight: 500, fontSize: "14px" }}>
              {formatTime(shift.startTime)} - {formatTime(shift.endTime)}
            </Box>
            <Box sx={{ fontSize: "12px", color: "text.secondary" }}>
              {shift.totalHours} giờ làm việc
            </Box>
          </Box>
        </Box>
      );
    },
  },
  {
    id: "breakTime",
    label: "Thời gian nghỉ",
    minWidth: 130,
    align: "center" as const,
    render: (value, row) => {
      const shift = row as WorkShift;
      const breakTime = shift.breakTime || 0;
      return (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            justifyContent: "center",
          }}
        >
          <AccessTime sx={{ fontSize: 18, color: "warning.main" }} />
          <Box sx={{ fontWeight: 500 }}>{breakTime} phút</Box>
        </Box>
      );
    },
  },
  {
    id: "totalHours",
    label: "Tổng giờ làm",
    minWidth: 120,
    align: "center" as const,
    render: (value, row) => {
      const shift = row as WorkShift;
      return (
        <Box sx={{ textAlign: "center" }}>
          <Box
            sx={{ fontWeight: 600, fontSize: "14px", color: "primary.main" }}
          >
            {shift.totalHours}h
          </Box>
        </Box>
      );
    },
  },
  {
    id: "isActive",
    label: "Trạng thái",
    minWidth: 140,
    align: "center" as const,
    render: (value, row) => {
      const shift = row as WorkShift;
      const isActive = shift.isActive ?? true;
      return (
        <Chip
          icon={<PowerSettingsNew sx={{ fontSize: 16 }} />}
          label={isActive ? "Đang hoạt động" : "Tạm ngừng"}
          color={isActive ? "success" : "default"}
          variant={isActive ? "filled" : "outlined"}
          size="small"
          sx={{
            fontWeight: 500,
            fontSize: "12px",
            "& .MuiChip-icon": {
              fontSize: "16px !important",
            },
          }}
        />
      );
    },
  },
  {
    id: "createdAt",
    label: "Ngày tạo",
    minWidth: 120,
    align: "center" as const,
    render: (value, row) => {
      const shift = row as WorkShift;
      return (
        <Box sx={{ fontSize: "13px", color: "text.secondary" }}>
          {new Date(shift.createdAt).toLocaleDateString("vi-VN")}
        </Box>
      );
    },
  },
  {
    id: "action",
    label: "Thao tác",
    minWidth: 120,
    align: "center" as const,
  },
];

// Helper function to calculate total hours
const calculateTotalHours = (row: WorkShift): number => {
  const start = new Date(`1970-01-01T${row.startTime}`);
  const end = new Date(`1970-01-01T${row.endTime}`);
  const diffMs = end.getTime() - start.getTime();
  const totalMinutes = diffMs / (1000 * 60) - (row.breakTime || 0);
  return parseFloat((totalMinutes / 60).toFixed(1));
};

// Sample data
export const sampleShifts: WorkShift[] = [
  {
    id: 1,
    name: "Ca sáng",
    startTime: "08:00:00",
    endTime: "12:00:00",
    breakTime: 15,
    description: "Ca làm việc buổi sáng",
    color: "#3b61bf",
    isActive: true,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: 2,
    name: "Ca chiều",
    startTime: "13:00:00",
    endTime: "17:00:00",
    breakTime: 15,
    description: "Ca làm việc buổi chiều",
    color: "#059669",
    isActive: true,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: 3,
    name: "Ca tối",
    startTime: "18:00:00",
    endTime: "22:00:00",
    breakTime: 20,
    description: "Ca làm việc buổi tối",
    color: "#d97706",
    isActive: false,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
];

export const statusOptions = [
  { value: "active", label: "Đang hoạt động" },
  { value: "inactive", label: "Tạm ngừng" },
];

export const timeRangeOptions = [
  { value: "morning", label: "Sáng (6h-12h)" },
  { value: "afternoon", label: "Chiều (12h-18h)" },
  { value: "evening", label: "Tối (18h-24h)" },
  { value: "night", label: "Đêm (0h-6h)" },
];

export const colorOptions = [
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

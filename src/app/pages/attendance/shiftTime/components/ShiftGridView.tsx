import { Box, Card, CardContent, Typography } from "@mui/material";
import { Schedule } from "@mui/icons-material";
import PaginationComponent from "../../../../components/pagination";
import type { WorkShift } from "../../../../../types/shiftTypes";

interface ShiftGridViewProps {
  data: WorkShift[];
  page: number;
  pageSize: number;
  total: number;
  onEdit: (row: WorkShift) => void;
  onDelete: (row: WorkShift) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export default function ShiftGridView({
  data,
  page,
  pageSize,
  total,
  onEdit,
  onDelete,
  onPageChange,
  onPageSizeChange,
}: ShiftGridViewProps) {
  const formatTime = (timeString: string): string => {
    const time = timeString.split(":").slice(0, 2).join(":");
    return new Date(`1970-01-01T${time}`).toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getShiftColor = (color?: string): string => {
    return color || "#3b61bf";
  };

  return (
    <>
      <Box className="shift-grid-view">
        {data.map((shift, i) => (
          <Card key={shift.id || i} className="shift-card">
            <CardContent className="shift-card-content">
              <Box
                className="shift-color-bar"
                sx={{ backgroundColor: getShiftColor(shift.color) }}
              />
              <Box className="shift-info">
                <Typography className="shift-name">{shift.name}</Typography>
                <Box className="shift-time-info">
                  <Schedule className="shift-time-icon" />
                  <Typography className="shift-time">
                    {formatTime(shift.startTime)} - {formatTime(shift.endTime)}
                  </Typography>
                </Box>
                <Box className="shift-details">
                  <Typography className="shift-detail">
                    Tổng giờ: <strong>{shift.totalHours}h</strong>
                  </Typography>
                  <Typography className="shift-detail">
                    Nghỉ giữa ca: <strong>{shift.breakTime || 0} phút</strong>
                  </Typography>
                </Box>
                {shift.description && (
                  <Typography className="shift-description">
                    {shift.description}
                  </Typography>
                )}
                <Typography
                  className={`status-badge ${
                    shift.isActive ? "status-active" : "status-inactive"
                  }`}
                >
                  {shift.isActive ? "Đang hoạt động" : "Tạm ngừng"}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        ))}
      </Box>

      <Box className="shift-pagination">
        <PaginationComponent
          page={page}
          pageSize={pageSize}
          total={total}
          onChange={onPageChange}
        />
      </Box>
    </>
  );
}

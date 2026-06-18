// src/pages/attendance-detail/components/AttendanceDetailTable.tsx
import { useMemo, useState } from "react";
import {
  Box,
  Chip,
  Typography,
  Tooltip,
  IconButton,
  Button,
} from "@mui/material";
import {
  Schedule,
  Person,
  AccessTime,
  Warning,
  CheckCircle,
  Cancel,
  LocationOn,
  Computer,
  Edit,
} from "@mui/icons-material";
import TableComponent from "../../../../components/table";
import PaginationComponent from "../../../../components/pagination";
import type { AttendanceDetail } from "../AttendanceDetailPage";
import "./AttendanceDetailTable.css";

interface Props {
  data: AttendanceDetail[];
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onApprove: (record: AttendanceDetail) => void;
  getStatusInfo: (status: string) => {
    label: string;
    color: string;
  };
}

export default function AttendanceDetailTable({
  data,
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  onApprove,
  getStatusInfo,
}: Props) {
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const formatTime = (time: string) => {
    if (!time) return "--:--";
    return new Date(`1970-01-01T${time}`).toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "present":
        return <CheckCircle sx={{ fontSize: 16 }} />;
      case "absent":
        return <Cancel sx={{ fontSize: 16 }} />;
      case "late":
        return <Warning sx={{ fontSize: 16 }} />;
      case "halfday":
        return <AccessTime sx={{ fontSize: 16 }} />;
      default:
        return <Schedule sx={{ fontSize: 16 }} />;
    }
  };

  // Định nghĩa columns cho bảng chi tiết chấm công
  const attendanceDetailColumns = [
    {
      id: "employeeInfo",
      label: "Nhân viên",
      sortable: true,
      width: 180,
      render: (_: any, row: AttendanceDetail) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Person sx={{ color: "#3b61bf", fontSize: 20 }} />
          <Box>
            <Typography variant="body2" fontWeight={600}>
              {row.employeeName}
            </Typography>
            <Typography
              variant="caption"
              color="text.secondary"
              display="block"
            >
              {row.employeeCode}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {row.department} • {row.position}
            </Typography>
          </Box>
        </Box>
      ),
    },
    {
      id: "workShift",
      label: "Ca làm",
      sortable: true,
      width: 100,
    },
    {
      id: "checkIn",
      label: "Check-in",
      sortable: true,
      width: 100,
      render: (value: string, row: AttendanceDetail) => (
        <Box
          className="time-display"
          sx={{
            backgroundColor: row.lateMinutes > 0 ? "#fff3f3" : "#f8f9fa",
            borderColor: row.lateMinutes > 0 ? "#f44336" : "#e9ecef",
          }}
        >
          {formatTime(value)}
          {row.lateMinutes > 0 && (
            <Typography
              variant="caption"
              color="error"
              display="block"
              sx={{ mt: 0.5 }}
            >
              +{row.lateMinutes}p
            </Typography>
          )}
        </Box>
      ),
    },
    {
      id: "checkOut",
      label: "Check-out",
      sortable: true,
      width: 100,
      render: (value: string, row: AttendanceDetail) => (
        <Box
          className="time-display"
          sx={{
            backgroundColor: row.earlyMinutes > 0 ? "#fff3f3" : "#f8f9fa",
            borderColor: row.earlyMinutes > 0 ? "#ff9800" : "#e9ecef",
          }}
        >
          {formatTime(value)}
          {row.earlyMinutes > 0 && (
            <Typography
              variant="caption"
              color="warning"
              display="block"
              sx={{ mt: 0.5 }}
            >
              -{row.earlyMinutes}p
            </Typography>
          )}
        </Box>
      ),
    },
    {
      id: "hours",
      label: "Giờ làm",
      sortable: true,
      width: 120,
      render: (_: any, row: AttendanceDetail) => (
        <Box sx={{ textAlign: "center" }}>
          <Typography
            variant="body2"
            fontWeight={600}
            color={row.actualHours < row.scheduledHours ? "#f44336" : "#4caf50"}
          >
            {row.actualHours}h
          </Typography>
          <Typography variant="caption" color="text.secondary">
            / {row.scheduledHours}h
          </Typography>
          {row.overtimeHours > 0 && (
            <Typography
              variant="caption"
              color="secondary"
              display="block"
              sx={{ mt: 0.5 }}
            >
              OT: +{row.overtimeHours}h
            </Typography>
          )}
        </Box>
      ),
    },
    {
      id: "location",
      label: "Thông tin",
      sortable: false,
      width: 140,
      render: (_: any, row: AttendanceDetail) => (
        <Box>
          {row.location && (
            <Box
              sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.5 }}
            >
              <LocationOn sx={{ fontSize: 14, color: "#666" }} />
              <Typography variant="caption">{row.location}</Typography>
            </Box>
          )}
          {row.device && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              <Computer sx={{ fontSize: 14, color: "#666" }} />
              <Typography variant="caption">{row.device}</Typography>
            </Box>
          )}
        </Box>
      ),
    },
    {
      id: "status",
      label: "Trạng thái",
      sortable: true,
      width: 120,
      render: (value: string, row: AttendanceDetail) => {
        const statusInfo = getStatusInfo(value);
        return (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
            <Chip
              label={statusInfo.label}
              size="small"
              icon={getStatusIcon(value)}
              sx={{
                backgroundColor: statusInfo.color,
                color: "white",
                fontWeight: 600,
                "& .MuiChip-icon": { color: "white" },
              }}
            />
            {!row.approved && (
              <Chip
                label="Chờ duyệt"
                size="small"
                variant="outlined"
                color="warning"
              />
            )}
          </Box>
        );
      },
    },
    {
      id: "notes",
      label: "Ghi chú",
      sortable: false,
      width: 150,
      render: (value: string) => (
        <Tooltip title={value} arrow>
          <Typography
            variant="body2"
            sx={{
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              textOverflow: "ellipsis",
              fontSize: "12px",
            }}
          >
            {value || "—"}
          </Typography>
        </Tooltip>
      ),
    },
    {
      id: "actions",
      label: "Thao tác",
      width: 120,
      render: (_: any, row: AttendanceDetail) => (
        <Box sx={{ display: "flex", gap: 1 }} className="action-buttons">
          {!row.approved && (
            <Tooltip title="Phê duyệt">
              <Button
                variant="contained"
                size="small"
                onClick={() => onApprove(row)}
                sx={{
                  minWidth: "auto",
                  px: 1,
                  backgroundColor: "#4caf50",
                  "&:hover": {
                    backgroundColor: "#45a045",
                  },
                }}
              >
                <CheckCircle fontSize="small" />
              </Button>
            </Tooltip>
          )}
          <Tooltip title="Chỉnh sửa">
            <IconButton size="small" color="primary">
              <Edit fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ];

  // Sắp xếp
  const sortedData = useMemo((): AttendanceDetail[] => {
    let list = [...data];
    if (sortColumn) {
      list.sort((a: AttendanceDetail, b: AttendanceDetail) => {
        const isAsc = sortDirection === "asc";
        const aValue = a[sortColumn as keyof AttendanceDetail];
        const bValue = b[sortColumn as keyof AttendanceDetail];

        if (aValue < bValue) return isAsc ? -1 : 1;
        if (aValue > bValue) return isAsc ? 1 : -1;
        return 0;
      });
    }
    return list;
  }, [data, sortColumn, sortDirection]);

  const handleSort = (columnId: string): void => {
    if (sortColumn === columnId) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(columnId);
      setSortDirection("asc");
    }
  };

  if (data.length === 0) {
    return (
      <Box className="attendance-detail-empty">
        <Schedule sx={{ fontSize: 64, color: "#ccc", mb: 2 }} />
        <Typography variant="h6" color="text.secondary">
          Không có dữ liệu chấm công
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Không tìm thấy bản ghi chấm công cho ngày đã chọn
        </Typography>
      </Box>
    );
  }

  return (
    <>
      <Box className="attendance-detail-table-container">
        <TableComponent
          columns={attendanceDetailColumns}
          data={sortedData}
          sortColumn={sortColumn || undefined}
          sortDirection={sortDirection}
          onSort={handleSort}
          style={{ minWidth: "1300px" }}
          className="attendance-detail-table"
        />
      </Box>

      <Box className="attendance-detail-pagination">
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

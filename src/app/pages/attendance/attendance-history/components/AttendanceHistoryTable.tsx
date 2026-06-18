// src/pages/attendance-history/components/AttendanceHistoryTable.tsx
import { useMemo, useState } from "react";
import {
  Box,
  Checkbox,
  Chip,
  Typography,
  Tooltip,
  Avatar,
} from "@mui/material";
import {
  Schedule,
  Person,
  AccessTime,
  Warning,
  CheckCircle,
  Cancel,
  Business,
} from "@mui/icons-material";

import TableComponent from "../../../../components/table";
import EnhancedPagination from "../../../../components/EnhancedPagination";
import type { AttendanceRecord } from "../AttendanceHistoryPage";
import "./AttendanceHistoryTable.css";

interface Props {
  data: AttendanceRecord[];
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  getStatusInfo: (status: string) => {
    label: string;
    color: string;
  };
  selectedRows: string[];
  onSelectedRowsChange: (rows: string[]) => void;
  loading?: boolean;
}

export default function AttendanceHistoryTable({
  data,
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  getStatusInfo,
  selectedRows = [],
  onSelectedRowsChange,
  loading = false,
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("vi-VN", {
      weekday: "short",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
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

  // Hàm tạo avatar từ tên nhân viên
  const getAvatarText = (name: string) => {
    if (!name) return "NV";
    const nameParts = name.split(" ");
    if (nameParts.length >= 2) {
      return `${nameParts[0][0]}${
        nameParts[nameParts.length - 1][0]
      }`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  // Hàm tạo màu avatar dựa trên mã nhân viên
  const getAvatarColor = (employeeCode: string) => {
    if (!employeeCode) return "#3b61bf";

    const colors = [
      "#3b61bf", // Blue
      "#4caf50", // Green
      "#ff9800", // Orange
      "#9c27b0", // Purple
      "#f44336", // Red
      "#00bcd4", // Cyan
      "#ff5722", // Deep Orange
      "#673ab7", // Deep Purple
    ];

    // Tạo hash từ mã nhân viên
    let hash = 0;
    for (let i = 0; i < employeeCode.length; i++) {
      hash = employeeCode.charCodeAt(i) + ((hash << 5) - hash);
    }

    const index = Math.abs(hash) % colors.length;
    return colors[index];
  };

  // Thêm STT vào data
  const dataWithSTT = useMemo(() => {
    return data.map((item, index) => ({
      ...item,
      stt: (page - 1) * pageSize + index + 1,
    }));
  }, [data, page, pageSize]);

  // Xử lý chọn tất cả
  const handleSelectAll = (checked: boolean): void => {
    if (checked) {
      const allIds = sortedData.map((row) => row.id);
      onSelectedRowsChange(allIds);
    } else {
      onSelectedRowsChange([]);
    }
  };

  // Xử lý chọn một hàng
  const handleSelectRow = (id: string, checked: boolean): void => {
    if (checked) {
      onSelectedRowsChange([...selectedRows, id]);
    } else {
      onSelectedRowsChange(selectedRows.filter((rowId) => rowId !== id));
    }
  };

  // Kiểm tra xem tất cả có được chọn không
  const isAllSelected = data.length > 0 && selectedRows.length === data.length;

  // Kiểm tra xem một hàng có được chọn không
  const isRowSelected = (id: string): boolean => {
    return selectedRows.includes(id);
  };

  // Định nghĩa columns cho bảng lịch sử chấm công với STT và checkbox
  const attendanceColumns = [
    {
      id: "selection",
      label: (
        <Checkbox
          checked={isAllSelected}
          indeterminate={!isAllSelected && selectedRows.length > 0}
          onChange={(e) => handleSelectAll(e.target.checked)}
          color="primary"
        />
      ),
      width: 60,
      align: "center" as const,
      sortable: false,
      render: (_: any, row: AttendanceRecord) => (
        <Checkbox
          checked={isRowSelected(row.id)}
          onChange={(e) => handleSelectRow(row.id, e.target.checked)}
          color="primary"
          onClick={(e) => e.stopPropagation()}
        />
      ),
    },
    {
      id: "stt",
      label: "STT",
      sortable: true,
      width: 60,
      align: "center" as const,
      render: (value: number) => (
        <Typography variant="body2" color="text.secondary">
          {value}
        </Typography>
      ),
    },
    {
      id: "employeeName",
      label: "Nhân viên",
      sortable: true,
      width: 260,
      render: (value: string, row: AttendanceRecord) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Avatar
            sx={{
              bgcolor: getAvatarColor(row.employeeCode),
              width: 32,
              height: 32,
              fontSize: 14,
              fontWeight: 600,
            }}
          >
            {getAvatarText(value)}
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Typography variant="body2" fontWeight={600} noWrap>
              {value}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap>
              {row.employeeCode}
            </Typography>
          </Box>
        </Box>
      ),
    },
    // 🆕 THÊM CỘT DEPARTMENT (PHÒNG BAN)
    {
      id: "department",
      label: "Phòng ban",
      sortable: true,
      width: 180,
      render: (value: string, row: AttendanceRecord) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Business sx={{ color: "#3b61bf", fontSize: 18 }} />
          <Tooltip title={value || "Chưa có dữ liệu"} arrow>
            <Typography
              variant="body2"
              sx={{
                fontWeight: 500,
                display: "-webkit-box",
                WebkitLineClamp: 1,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {value || "Chưa có dữ liệu"}
            </Typography>
          </Tooltip>
        </Box>
      ),
    },
    {
      id: "date",
      label: "Ngày làm",
      sortable: true,
      width: 120,
      render: (value: string) => (
        <Typography variant="body2" fontWeight={500}>
          {formatDate(value)}
        </Typography>
      ),
    },
    {
      id: "workShift",
      label: "Ca làm",
      sortable: true,
      width: 100,
      render: (value: string) => (
        <Chip
          label={value || "Chưa có"}
          size="small"
          variant="outlined"
          sx={{
            borderColor: "#3b61bf",
            color: "#3b61bf",
            fontSize: "12px",
            fontWeight: 500,
          }}
        />
      ),
    },
    {
      id: "checkIn",
      label: "Check-in",
      sortable: true,
      width: 100,
      render: (value: string) => (
        <Box className="time-display">
          {value ? (
            <Typography variant="body2" fontWeight={600} color="#4caf50">
              {formatTime(value)}
            </Typography>
          ) : (
            <Typography
              variant="body2"
              color="text.secondary"
              fontStyle="italic"
            >
              --:--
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
      render: (value: string) => (
        <Box className="time-display">
          {value ? (
            <Typography variant="body2" fontWeight={600} color="#f44336">
              {formatTime(value)}
            </Typography>
          ) : (
            <Typography
              variant="body2"
              color="text.secondary"
              fontStyle="italic"
            >
              --:--
            </Typography>
          )}
        </Box>
      ),
    },
    {
      id: "actualHours",
      label: "Giờ thực tế",
      sortable: true,
      width: 110,
      render: (value: number, row: AttendanceRecord) => (
        <Box sx={{ textAlign: "center" }}>
          <Typography
            variant="body2"
            fontWeight={600}
            color={value < row.totalHours ? "#f44336" : "#4caf50"}
          >
            {value.toFixed(1)}h
          </Typography>
          <Typography variant="caption" color="text.secondary">
            / {row.totalHours}h
          </Typography>
        </Box>
      ),
    },
    {
      id: "timeDifference",
      label: "Chênh lệch",
      sortable: false,
      width: 120,
      render: (_: any, row: AttendanceRecord) => (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
          {row.lateMinutes > 0 && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              <Warning sx={{ fontSize: 14, color: "#f44336" }} />
              <Typography variant="caption" fontWeight={600} color="#f44336">
                +{row.lateMinutes}p
              </Typography>
            </Box>
          )}
          {row.earlyMinutes > 0 && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              <Warning sx={{ fontSize: 14, color: "#ff9800" }} />
              <Typography variant="caption" fontWeight={600} color="#ff9800">
                -{row.earlyMinutes}p
              </Typography>
            </Box>
          )}
          {row.overtimeHours > 0 && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              <AccessTime sx={{ fontSize: 14, color: "#9c27b0" }} />
              <Typography variant="caption" fontWeight={600} color="#9c27b0">
                +{row.overtimeHours.toFixed(1)}h
              </Typography>
            </Box>
          )}
          {!row.lateMinutes && !row.earlyMinutes && !row.overtimeHours && (
            <Typography variant="caption" color="text.secondary">
              —
            </Typography>
          )}
        </Box>
      ),
    },
    {
      id: "status",
      label: "Trạng thái",
      sortable: true,
      width: 120,
      render: (value: string) => {
        const statusInfo = getStatusInfo(value);
        return (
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
        );
      },
    },
    {
      id: "notes",
      label: "Ghi chú",
      sortable: false,
      width: 150,
      render: (value: string) => (
        <Tooltip title={value || "Không có ghi chú"} arrow>
          <Typography
            variant="body2"
            sx={{
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              textOverflow: "ellipsis",
              fontSize: "12px",
              fontStyle: !value ? "italic" : "normal",
              color: !value ? "text.secondary" : "inherit",
            }}
          >
            {value || "Không có ghi chú"}
          </Typography>
        </Tooltip>
      ),
    },
  ];

  // Sắp xếp
  const sortedData = useMemo((): AttendanceRecord[] => {
    let list = [...dataWithSTT];
    if (sortColumn) {
      list.sort((a: AttendanceRecord, b: AttendanceRecord) => {
        const isAsc = sortDirection === "asc";
        const aValue = a[sortColumn as keyof AttendanceRecord];
        const bValue = b[sortColumn as keyof AttendanceRecord];

        if (aValue < bValue) return isAsc ? -1 : 1;
        if (aValue > bValue) return isAsc ? 1 : -1;
        return 0;
      });
    }
    return list;
  }, [dataWithSTT, sortColumn, sortDirection]);

  const handleSort = (columnId: string): void => {
    if (sortColumn === columnId) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(columnId);
      setSortDirection("asc");
    }
  };

  // Hiển thị loading
  if (loading) {
    return (
      <Box className="attendance-history-table-wrapper">
        <Box display="flex" justifyContent="center" alignItems="center" py={4}>
          <Typography>Đang tải dữ liệu lịch sử chấm công...</Typography>
        </Box>
      </Box>
    );
  }

  if (data.length === 0) {
    return (
      <Box
        className="attendance-history-empty"
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          py: 8,
          textAlign: "center",
        }}
      >
        <Schedule sx={{ fontSize: 64, color: "#ccc", mb: 2 }} />
        <Typography variant="h6" color="text.secondary" gutterBottom>
          Không có dữ liệu chấm công
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Không tìm thấy bản ghi chấm công phù hợp với bộ lọc
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ height: "100%" }}>
      <TableComponent
        columns={attendanceColumns}
        data={sortedData}
        sortColumn={sortColumn || undefined}
        sortDirection={sortDirection}
        onSort={handleSort}
        className="attendance-history-table"
      />

      {/* Thay thế PaginationComponent bằng EnhancedPagination */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "flex-end",
          mt: 1,
          mr: 2,
          pb: 2,
        }}
      >
        <EnhancedPagination
          current={page}
          pageSize={pageSize}
          total={total}
          showSizeChanger={true}
          showQuickJumper={true}
          showTotal={true}
          showPageControls={false}
          showPageSizeSelector={true}
          pageSizeOptions={["10", "20", "50", "100"]}
          size="default"
          simple={false}
          disabled={loading}
          align="space-between"
          theme="default"
          onPageChange={(newPage, newSize) => {
            if (newPage !== page) {
              onPageChange(newPage);
            }
            if (newSize && newSize !== pageSize) {
              onPageSizeChange(newSize);
            }
          }}
          onShowSizeChange={(current, newSize) => {
            onPageSizeChange(newSize);
            onPageChange(1);
          }}
        />
      </Box>
    </Box>
  );
}

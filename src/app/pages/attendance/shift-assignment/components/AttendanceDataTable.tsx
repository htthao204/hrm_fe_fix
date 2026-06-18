import { useMemo, useState } from "react";
import {
  Box,
  Checkbox,
  Typography,
  IconButton,
  Tooltip,
  Chip,
} from "@mui/material";
import { Edit, Delete, Visibility } from "@mui/icons-material";
import TableComponent from "../../../../components/table";
import "./AttendanceDataTable.css";
import type { AttendanceRecord } from "../../../../../types/attendanceTypes";

interface AttendanceDataTableProps {
  data: AttendanceRecord[];
  page: number;
  pageSize: number;
  selectedRows: number[];
  onSelectedRowsChange: (rows: number[]) => void;
  onEdit: (row: AttendanceRecord) => void;
  onDelete: (row: AttendanceRecord) => void;
  onUpdateStatus: (id: number, status: string) => void;
  getStatusInfo: (status: string) => any;
  formatTime: (timeString: string) => string;
  formatDate: (dateString: string) => string;
}

export default function AttendanceDataTable({
  data,
  page,
  pageSize,
  selectedRows = [],
  onSelectedRowsChange,
  onEdit,
  onDelete,
  onUpdateStatus,
  getStatusInfo,
  formatTime,
  formatDate,
}: AttendanceDataTableProps) {
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  // Thêm STT vào data
  const dataWithSTT = useMemo(() => {
    return data.map((item, index) => ({
      ...item,
      stt: (page - 1) * pageSize + index + 1,
    }));
  }, [data, page, pageSize]);

  // Sắp xếp dữ liệu
  const sortedData = useMemo(() => {
    let list = [...dataWithSTT];

    if (sortColumn) {
      list.sort((a: any, b: any) => {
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

  // Xử lý chọn tất cả
  const handleSelectAll = (checked: boolean): void => {
    if (checked) {
      const allIds = sortedData.map((row) => row.id!);
      onSelectedRowsChange(allIds);
    } else {
      onSelectedRowsChange([]);
    }
  };

  // Xử lý chọn một hàng
  const handleSelectRow = (id: number, checked: boolean): void => {
    if (checked) {
      onSelectedRowsChange([...selectedRows, id]);
    } else {
      onSelectedRowsChange(selectedRows.filter((rowId) => rowId !== id));
    }
  };

  // Kiểm tra xem tất cả có được chọn không
  const isAllSelected =
    sortedData.length > 0 && selectedRows.length === sortedData.length;

  // Kiểm tra xem một hàng có được chọn không
  const isRowSelected = (id: number): boolean => {
    return selectedRows.includes(id);
  };

  // Định nghĩa columns
  const columns = useMemo(() => {
    const selectionColumn = {
      id: "selection",
      label: (
        <Checkbox
          checked={isAllSelected}
          indeterminate={!isAllSelected && selectedRows.length > 0}
          onChange={(e) => handleSelectAll(e.target.checked)}
          color="primary"
        />
      ),
      minWidth: 60,
      align: "center" as const,
      sortable: false,
      render: (_: any, row: AttendanceRecord) => (
        <Checkbox
          checked={isRowSelected(row.id!)}
          onChange={(e) => handleSelectRow(row.id!, e.target.checked)}
          color="primary"
          onClick={(e) => e.stopPropagation()}
        />
      ),
    };

    const sttColumn = {
      id: "stt",
      label: "STT",
      minWidth: 60,
      align: "center" as const,
      sortable: true,
      render: (value: number) => (
        <Typography variant="body2" color="text.secondary">
          {value}
        </Typography>
      ),
    };

    const dataColumns = [
      {
        id: "employee",
        label: "Nhân viên",
        minWidth: 200,
        sortable: true,
        render: (value: any, row: AttendanceRecord) => (
          <Box>
            <Typography variant="body2" fontWeight={500}>
              {row.employee?.fullName}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {row.employee?.employeeCode}
            </Typography>
          </Box>
        ),
      },
      {
        id: "department",
        label: "Phòng ban",
        minWidth: 150,
        sortable: true,
        render: (value: any, row: AttendanceRecord) => (
          <Typography variant="body2">
            {row.employee?.department?.name || "Chưa xác định"}
          </Typography>
        ),
      },
      {
        id: "workDate",
        label: "Ngày làm việc",
        minWidth: 120,
        sortable: true,
        render: (value: string) => (
          <Typography variant="body2">{formatDate(value)}</Typography>
        ),
      },
      {
        id: "checkIn",
        label: "Giờ vào",
        minWidth: 100,
        sortable: true,
        render: (value: string) => (
          <Typography variant="body2">{formatTime(value)}</Typography>
        ),
      },
      {
        id: "checkOut",
        label: "Giờ ra",
        minWidth: 100,
        sortable: true,
        render: (value: string) => (
          <Typography variant="body2">{formatTime(value)}</Typography>
        ),
      },
      {
        id: "status",
        label: "Trạng thái",
        minWidth: 120,
        sortable: true,
        render: (value: string) => {
          const statusInfo = getStatusInfo(value);
          return (
            <Chip
              label={statusInfo.label}
              size="small"
              sx={{
                backgroundColor: `${statusInfo.color}15`,
                color: statusInfo.color,
                border: `1px solid ${statusInfo.color}30`,
                fontWeight: 500,
              }}
            />
          );
        },
      },
      {
        id: "notes",
        label: "Ghi chú",
        minWidth: 150,
        sortable: false,
        render: (value: string) => (
          <Typography variant="body2" noWrap title={value}>
            {value || "-"}
          </Typography>
        ),
      },
      {
        id: "actions",
        label: "Thao tác",
        minWidth: 120,
        align: "center" as const,
        sortable: false,
        render: (value: any, row: AttendanceRecord) => (
          <Box sx={{ display: "flex", gap: 0.5, justifyContent: "center" }}>
            <Tooltip title="Sửa">
              <IconButton
                size="small"
                color="primary"
                onClick={() => onEdit(row)}
                sx={{
                  "&:hover": { backgroundColor: "rgba(59, 130, 246, 0.1)" },
                }}
              >
                <Edit fontSize="small" />
              </IconButton>
            </Tooltip>

            <Tooltip title="Xóa">
              <IconButton
                size="small"
                color="error"
                onClick={() => onDelete(row)}
                sx={{
                  "&:hover": { backgroundColor: "rgba(239, 68, 68, 0.1)" },
                }}
              >
                <Delete fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        ),
      },
    ];

    return [selectionColumn, sttColumn, ...dataColumns];
  }, [
    isAllSelected,
    selectedRows.length,
    onEdit,
    onDelete,
    getStatusInfo,
    formatTime,
    formatDate,
  ]);

  const handleRowClick = (row: AttendanceRecord) => {
    // Có thể thêm xử lý khi click vào hàng nếu cần
    console.log("Row clicked:", row);
  };

  return (
    <Box className="attendance-data-table-wrapper">
      <Box className="attendance-data-table-container">
        <TableComponent
          columns={columns}
          data={sortedData}
          sortColumn={sortColumn || undefined}
          sortDirection={sortDirection}
          onSort={handleSort}
          onRowClick={handleRowClick}
          style={{ minWidth: "1200px" }}
        />
      </Box>
    </Box>
  );
}

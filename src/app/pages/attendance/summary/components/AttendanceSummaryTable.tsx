// components/AttendanceSummaryTable.tsx
import { useMemo, useState } from "react";
import {
  Box,
  Chip,
  Typography,
  Checkbox,
  Tooltip,
  IconButton,
} from "@mui/material";
import { Visibility, Edit, Delete } from "@mui/icons-material";
import type { AttendanceSummary } from "../AttendanceSummaryPage";
import TableComponent from "../../../../components/table";
import EnhancedPagination from "../../../../components/EnhancedPagination";

interface AttendanceSummaryTableProps {
  data: AttendanceSummary[];
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  getStatusInfo: (status: string) => any;
  onEdit?: (row: AttendanceSummary) => void;
  onDelete?: (row: AttendanceSummary) => void;
  onViewDetail?: (row: AttendanceSummary) => void;
  onRowClick?: (row: AttendanceSummary) => void;
  selectedRows?: number[];
  onSelectedRowsChange?: (rows: number[]) => void;
  loading?: boolean;
}

const AttendanceSummaryTable: React.FC<AttendanceSummaryTableProps> = ({
  data,
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  getStatusInfo,
  onEdit,
  onDelete,
  onViewDetail,
  onRowClick,
  selectedRows = [],
  onSelectedRowsChange,
  loading = false,
}) => {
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
        const aValue = a[sortColumn];
        const bValue = b[sortColumn];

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
    if (onSelectedRowsChange) {
      if (checked) {
        const allIds = sortedData
          .map((row) => row.id)
          .filter((id): id is number => id !== undefined && id !== null);
        onSelectedRowsChange(allIds);
      } else {
        onSelectedRowsChange([]);
      }
    }
  };

  // Xử lý chọn một hàng
  const handleSelectRow = (id: number, checked: boolean): void => {
    if (onSelectedRowsChange) {
      if (checked) {
        onSelectedRowsChange([...selectedRows, id]);
      } else {
        onSelectedRowsChange(selectedRows.filter((rowId) => rowId !== id));
      }
    }
  };

  // Kiểm tra xem tất cả có được chọn không
  const isAllSelected =
    sortedData.length > 0 && selectedRows.length === sortedData.length;

  // Kiểm tra xem một hàng có được chọn không
  const isRowSelected = (id: number): boolean => selectedRows.includes(id);

  const getRateColor = (rate: number) => {
    if (rate >= 90) return "#4caf50";
    if (rate >= 80) return "#8bc34a";
    if (rate >= 70) return "#ff9800";
    return "#f44336";
  };

  // Xử lý xem chi tiết
  const handleViewDetailClick = (row: AttendanceSummary) => {
    if (onViewDetail) {
      onViewDetail(row);
    }
  };

  // Định nghĩa base columns (không bao gồm selection và STT)
  const baseColumns = useMemo(
    () => [
      {
        id: "employeeInfo",
        label: "Nhân viên",
        sortable: true,
        minWidth: 200,
        render: (_: any, row: AttendanceSummary) => (
          <Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              {row.employeeName}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {row.employeeCode} • {row.position}
            </Typography>
          </Box>
        ),
      },
      {
        id: "department",
        label: "Phòng ban",
        sortable: true,
        minWidth: 120,
      },
      {
        id: "totalWorkingDays",
        label: "Ngày công",
        sortable: true,
        minWidth: 100,
        align: "center" as const,
        render: (value: number) => (
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {value}
          </Typography>
        ),
      },
      {
        id: "presentDays",
        label: "Có mặt",
        sortable: true,
        minWidth: 80,
        align: "center" as const,
        render: (value: number, row: AttendanceSummary) => (
          <Typography
            variant="body2"
            sx={{
              fontWeight: 600,
              color: value === row.totalWorkingDays ? "#4caf50" : "inherit",
            }}
          >
            {value}
          </Typography>
        ),
      },
      {
        id: "absentDays",
        label: "Vắng",
        sortable: true,
        minWidth: 80,
        align: "center" as const,
        render: (value: number) => (
          <Typography
            variant="body2"
            sx={{
              fontWeight: 600,
              color: value > 0 ? "#f44336" : "inherit",
            }}
          >
            {value}
          </Typography>
        ),
      },
      {
        id: "lateDays",
        label: "Muộn",
        sortable: true,
        minWidth: 80,
        align: "center" as const,
        render: (value: number) => (
          <Typography
            variant="body2"
            sx={{
              fontWeight: 600,
              color: value > 0 ? "#ff9800" : "inherit",
            }}
          >
            {value}
          </Typography>
        ),
      },
      {
        id: "totalHours",
        label: "Tổng giờ",
        sortable: true,
        minWidth: 100,
        align: "center" as const,
        render: (value: number) => (
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {value}h
          </Typography>
        ),
      },
      {
        id: "overtimeHours",
        label: "OT",
        sortable: true,
        minWidth: 80,
        align: "center" as const,
        render: (value: number) => (
          <Typography
            variant="body2"
            sx={{
              fontWeight: 600,
              color: value > 0 ? "#2196f3" : "inherit",
            }}
          >
            {value}h
          </Typography>
        ),
      },
      {
        id: "attendanceRate",
        label: "Tỷ lệ chấm công",
        sortable: true,
        minWidth: 120,
        align: "center" as const,
        render: (value: number) => (
          <Typography
            variant="body2"
            sx={{
              fontWeight: 600,
              color: getRateColor(value),
            }}
          >
            {value}%
          </Typography>
        ),
      },
      {
        id: "onTimeRate",
        label: "Đúng giờ",
        sortable: true,
        minWidth: 100,
        align: "center" as const,
        render: (value: number) => (
          <Typography
            variant="body2"
            sx={{
              fontWeight: 600,
              color: getRateColor(value),
            }}
          >
            {value}%
          </Typography>
        ),
      },
      {
        id: "status",
        label: "Trạng thái",
        sortable: true,
        minWidth: 120,
        align: "center" as const,
        render: (value: string) => {
          const statusInfo = getStatusInfo(value);
          return (
            <Chip
              label={statusInfo.label}
              size="small"
              sx={{
                backgroundColor: `${statusInfo.color}15`,
                color: statusInfo.color,
                fontWeight: 500,
              }}
            />
          );
        },
      },
      // Thêm cột actions
      {
        id: "actions",
        label: "Thao tác",
        minWidth: 120,
        align: "center" as const,
        sortable: false,
        render: (_: any, row: AttendanceSummary) => (
          <Box sx={{ display: "flex", gap: 1, justifyContent: "center" }}>
            {/* Icon Xem chi tiết */}
            <Tooltip title="Xem chi tiết">
              <IconButton
                size="small"
                color="info"
                onClick={() => handleViewDetailClick(row)}
                sx={{
                  "&:hover": {
                    backgroundColor: "rgba(59, 246, 156, 0.2)",
                  },
                }}
              >
                <Visibility fontSize="small" color="success" />
              </IconButton>
            </Tooltip>

            {/* Icon Sửa */}
            {onEdit && (
              <Tooltip title="Sửa bản ghi">
                <IconButton
                  size="small"
                  color="primary"
                  onClick={() => onEdit(row)}
                  sx={{
                    "&:hover": {
                      backgroundColor: "rgba(59, 130, 246, 0.2)",
                    },
                  }}
                >
                  <Edit fontSize="small" />
                </IconButton>
              </Tooltip>
            )}

            {/* Icon Xóa */}
            {onDelete && (
              <Tooltip title="Xóa bản ghi">
                <IconButton
                  size="small"
                  color="error"
                  onClick={() => onDelete(row)}
                  sx={{
                    "&:hover": {
                      backgroundColor: "rgba(239, 68, 68, 0.2)",
                    },
                  }}
                >
                  <Delete fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
          </Box>
        ),
      },
    ],
    [getStatusInfo, onEdit, onDelete]
  );

  // Tạo enhanced columns với selection và STT - GIỐNG DepartmentTable
  const enhancedColumns = useMemo(() => {
    const selectionColumn = {
      id: "selection",
      label: (
        <Checkbox
          checked={isAllSelected}
          indeterminate={!isAllSelected && selectedRows.length > 0}
          onChange={(e) => handleSelectAll(e.target.checked)}
          color="primary"
          disabled={!onSelectedRowsChange}
        />
      ),
      minWidth: 60,
      align: "center" as const,
      sortable: false,
      render: (_: any, row: AttendanceSummary) => (
        <Checkbox
          checked={row.id ? isRowSelected(row.id) : false}
          onChange={(e) => row.id && handleSelectRow(row.id, e.target.checked)}
          color="primary"
          onClick={(e) => e.stopPropagation()}
          disabled={!onSelectedRowsChange || !row.id}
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

    return [selectionColumn, sttColumn, ...baseColumns];
  }, [baseColumns, isAllSelected, selectedRows.length, onSelectedRowsChange]);

  // Hiển thị loading
  if (loading) {
    return (
      <Box className="attendance-summary-table-wrapper">
        <Box display="flex" justifyContent="center" alignItems="center" py={4}>
          <Typography>Đang tải dữ liệu tổng hợp chấm công...</Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box className="attendance-summary-table-wrapper">
      <Box sx={{ minHeight: "300px", width: "100%" }}>
        <TableComponent
          columns={enhancedColumns}
          data={sortedData}
          sortColumn={sortColumn || undefined}
          sortDirection={sortDirection}
          onSort={handleSort}
          onRowClick={onRowClick}
          style={{ minWidth: "1200px", minHeight: "400px" }}
        />
      </Box>

      {/* Enhanced Pagination */}
      <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 2 }}>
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
};

export default AttendanceSummaryTable;

// src/pages/leave/components/LeaveTable.tsx
import { useMemo, useState } from "react";
import { Box, Checkbox, Typography, IconButton, Tooltip } from "@mui/material";
import {
  Delete,
  Edit,
  Visibility,
  CheckCircle,
  Cancel,
} from "@mui/icons-material";

import { leaveColumns } from "../data-tmpl/data";

import TableComponent from "../../../components/table";
import "./LeaveTable.css";

interface MappedLeave {
  id: string;
  employeeName: string;
  leaveTypeName: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: string;
  createdAt: string;
  employeeCode?: string;
  department?: string;
  stt?: number;
}

interface LeaveTableProps {
  data: MappedLeave[];
  page: number;
  pageSize: number;
  total: number;
  loading: boolean;
  sortColumn?: string;
  sortDirection: "asc" | "desc";
  onSort: (columnId: string) => void;
  selectedRows: string[];
  onSelectedRowsChange: (rows: string[]) => void;
  onView?: (row: MappedLeave) => void;
  onEdit?: (row: MappedLeave) => void;
  onDelete?: (row: MappedLeave) => void;
  onApprove?: (row: MappedLeave) => void;
  onReject?: (row: MappedLeave) => void;
}

// Định nghĩa action column theo phong cách DepartmentTable
const getActionButtons = (
  row: MappedLeave,
  onView?: (row: MappedLeave) => void,
  onEdit?: (row: MappedLeave) => void,
  onDelete?: (row: MappedLeave) => void,
  onApprove?: (row: MappedLeave) => void,
  onReject?: (row: MappedLeave) => void
) => {
  return (
    <Box display="flex" justifyContent="center" gap={1}>
      {/* Nút Xem chi tiết */}
      <Tooltip title="Xem chi tiết">
        <IconButton
          size="small"
          color="info"
          onClick={(e) => {
            e.stopPropagation();
            onView?.(row);
          }}
          sx={{
            backgroundColor: "#e3f2fd",
            "&:hover": { backgroundColor: "#bbdefb" },
          }}
        >
          <Visibility fontSize="small" />
        </IconButton>
      </Tooltip>

      {/* Nút Phê duyệt - chỉ hiển thị cho trạng thái "Chờ duyệt" */}
      {row.status === "Chờ duyệt" && onApprove && (
        <Tooltip title="Phê duyệt">
          <IconButton
            size="small"
            color="success"
            onClick={(e) => {
              e.stopPropagation();
              onApprove?.(row);
            }}
            sx={{
              backgroundColor: "#e8f5e9",
              "&:hover": { backgroundColor: "#c8e6c9" },
            }}
          >
            <CheckCircle fontSize="small" />
          </IconButton>
        </Tooltip>
      )}

      {/* Nút Từ chối - chỉ hiển thị cho trạng thái "Chờ duyệt" */}
      {row.status === "Chờ duyệt" && onReject && (
        <Tooltip title="Từ chối">
          <IconButton
            size="small"
            color="error"
            onClick={(e) => {
              e.stopPropagation();
              onReject?.(row);
            }}
            sx={{
              backgroundColor: "#ffebee",
              "&:hover": { backgroundColor: "#ffcdd2" },
            }}
          >
            <Cancel fontSize="small" />
          </IconButton>
        </Tooltip>
      )}

      {/* Nút Sửa - có thể hiển thị cho mọi trạng thái hoặc chỉ "Chờ duyệt" */}
      {(row.status === "Chờ duyệt" || !onApprove) && onEdit && (
        <Tooltip title="Sửa">
          <IconButton
            size="small"
            color="primary"
            onClick={(e) => {
              e.stopPropagation();
              onEdit?.(row);
            }}
            sx={{
              backgroundColor: "#f3e5f5",
              "&:hover": { backgroundColor: "#e1bee7" },
            }}
          >
            <Edit fontSize="small" />
          </IconButton>
        </Tooltip>
      )}

      {/* Nút Xóa - có thể hiển thị cho mọi trạng thái hoặc chỉ "Chờ duyệt" */}
      {(row.status === "Chờ duyệt" || !onApprove) && onDelete && (
        <Tooltip title="Xóa">
          <IconButton
            size="small"
            color="error"
            onClick={(e) => {
              e.stopPropagation();
              onDelete?.(row);
            }}
            sx={{
              backgroundColor: "#fce4ec",
              "&:hover": { backgroundColor: "#f8bbd9" },
            }}
          >
            <Delete fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
    </Box>
  );
};

export default function LeaveTable({
  data,
  page,
  pageSize,
  total,
  loading,
  sortColumn,
  sortDirection,
  onSort,
  selectedRows = [],
  onSelectedRowsChange,
  onView,
  onEdit,
  onDelete,
  onApprove,
  onReject,
}: LeaveTableProps) {
  const [internalSortColumn, setInternalSortColumn] = useState<string | null>(
    sortColumn || null
  );
  const [internalSortDirection, setInternalSortDirection] = useState<
    "asc" | "desc"
  >(sortDirection || "asc");

  // Thêm STT vào data
  const dataWithSTT = useMemo((): MappedLeave[] => {
    return data.map((item, index) => ({
      ...item,
      stt: (page - 1) * pageSize + index + 1,
    }));
  }, [data, page, pageSize]);

  // Sắp xếp dữ liệu
  const sortedData = useMemo((): MappedLeave[] => {
    let list = [...dataWithSTT];
    const currentSortColumn = sortColumn || internalSortColumn;
    const currentSortDirection = sortDirection || internalSortDirection;

    if (currentSortColumn) {
      list.sort((a: MappedLeave, b: MappedLeave) => {
        const isAsc = currentSortDirection === "asc";
        const aValue = a[currentSortColumn as keyof MappedLeave];
        const bValue = b[currentSortColumn as keyof MappedLeave];

        if (aValue < bValue) return isAsc ? -1 : 1;
        if (aValue > bValue) return isAsc ? 1 : -1;
        return 0;
      });
    }
    return list;
  }, [
    dataWithSTT,
    sortColumn,
    internalSortColumn,
    sortDirection,
    internalSortDirection,
  ]);

  const handleSort = (columnId: string): void => {
    if (internalSortColumn === columnId) {
      const newDirection = internalSortDirection === "asc" ? "desc" : "asc";
      setInternalSortDirection(newDirection);
      onSort(columnId);
    } else {
      setInternalSortColumn(columnId);
      setInternalSortDirection("asc");
      onSort(columnId);
    }
  };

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
  const isAllSelected =
    sortedData.length > 0 && selectedRows.length === sortedData.length;

  // Kiểm tra xem một hàng có được chọn không
  const isRowSelected = (id: string): boolean => {
    return selectedRows.includes(id);
  };

  // Xử lý xem chi tiết
  const handleView = (row: MappedLeave): void => {
    onView?.(row);
  };

  // Xử lý sửa
  const handleEdit = (row: MappedLeave): void => {
    onEdit?.(row);
  };

  // Xử lý xóa
  const handleDelete = (row: MappedLeave): void => {
    onDelete?.(row);
  };

  // Xử lý phê duyệt
  const handleApprove = (row: MappedLeave): void => {
    onApprove?.(row);
  };

  // Xử lý từ chối
  const handleReject = (row: MappedLeave): void => {
    onReject?.(row);
  };

  // Hàm để tăng kích thước các cột
  const getEnhancedColumns = useMemo(() => {
    // Tăng kích thước cho các cột hiện có
    const enlargedLeaveColumns = leaveColumns.map((column) => {
      const baseWidths: { [key: string]: number } = {
        employeeName: 180,
        leaveTypeName: 150,
        startDate: 140,
        endDate: 140,
        reason: 250,
        status: 120,
        createdAt: 150,
        employeeCode: 120,
        department: 150,
      };

      return {
        ...column,
        minWidth: baseWidths[column.id] || column.minWidth || 120,
      };
    });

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
      minWidth: 80,
      align: "center" as const,
      sortable: false,
      render: (_: any, row: MappedLeave) => (
        <Checkbox
          checked={isRowSelected(row.id)}
          onChange={(e) => handleSelectRow(row.id, e.target.checked)}
          color="primary"
          onClick={(e) => e.stopPropagation()}
        />
      ),
    };

    const sttColumn = {
      id: "stt",
      label: "STT",
      minWidth: 80,
      align: "center" as const,
      sortable: true,
      render: (value: number) => (
        <Typography variant="body2" color="text.secondary">
          {value}
        </Typography>
      ),
    };

    // Tạo columns mới với action column
    const tableColumns = [
      ...enlargedLeaveColumns.filter((col) => col.id !== "actions"),
    ];

    // Thêm cột hành động
    const actionColumn = {
      id: "actions",
      label: "Thao tác",
      minWidth: 200,
      align: "center" as const,
      sortable: false,
      render: (_: any, row: MappedLeave) =>
        getActionButtons(
          row,
          () => handleView(row),
          () => handleEdit(row),
          () => handleDelete(row),
          () => handleApprove(row),
          () => handleReject(row)
        ),
    };

    return [selectionColumn, sttColumn, ...tableColumns, actionColumn];
  }, [
    leaveColumns,
    isAllSelected,
    selectedRows.length,
    handleView,
    handleEdit,
    handleDelete,
    handleApprove,
    handleReject,
  ]);

  // Hiển thị loading
  if (loading) {
    return (
      <Box className="leave-table-wrapper">
        <Box display="flex" justifyContent="center" py={4}>
          <Typography variant="h6">Đang tải dữ liệu...</Typography>
        </Box>
      </Box>
    );
  }

  // Hiển thị empty state
  if (data.length === 0 && !loading) {
    return (
      <Box sx={{ height: "100%", backgroundColor: "white" }}>
        <Box textAlign="center" py={4}>
          <Typography variant="h5" color="text.secondary">
            Không có đơn nghỉ phép nào
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box className="leave-table-wrapper">
      {/* Table Container */}
      <Box className="leave-table-container">
        <TableComponent
          columns={getEnhancedColumns}
          data={sortedData}
          sortColumn={internalSortColumn || undefined}
          sortDirection={internalSortDirection}
          onSort={handleSort}
        />
      </Box>
    </Box>
  );
}

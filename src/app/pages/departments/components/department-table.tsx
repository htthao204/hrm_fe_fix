// src/app/pages/department/components/DepartmentTable.tsx
import { Box, Checkbox, Typography, IconButton, Tooltip } from "@mui/material";
import { Visibility, Edit, Delete } from "@mui/icons-material";
import TableComponent from "../../../components/table";
import { useMemo } from "react";
import { FaEyeSlash } from "react-icons/fa";

interface DepartmentTableProps {
  columns: any[];
  data: any[];
  sortColumn?: string;
  sortDirection: "asc" | "desc";
  onSort: (columnId: string) => void;
  onEdit: (row: any) => void;
  onDelete: (row: any) => void;
  onViewDetail?: (row: any) => void;
  selectedDepartments?: number[];
  onSelectedDepartmentsChange?: (selected: number[]) => void;
}

export default function DepartmentTable({
  columns,
  data,
  sortColumn,
  sortDirection,
  onSort,
  onEdit,
  onDelete,
  onViewDetail,
  selectedDepartments = [],
  onSelectedDepartmentsChange,
}: DepartmentTableProps) {
  const handleSelectAll = (checked: boolean): void => {
    if (onSelectedDepartmentsChange) {
      if (checked) {
        const allIds = data
          .map((dept) => dept.id)
          .filter((id): id is number => id !== undefined && id !== null);
        onSelectedDepartmentsChange(allIds);
      } else {
        onSelectedDepartmentsChange([]);
      }
    }
  };

  // Xử lý chọn một hàng
  const handleSelectRow = (id: number, checked: boolean): void => {
    if (onSelectedDepartmentsChange) {
      if (checked) {
        onSelectedDepartmentsChange([...selectedDepartments, id]);
      } else {
        onSelectedDepartmentsChange(
          selectedDepartments.filter((rowId) => rowId !== id)
        );
      }
    }
  };

  // Kiểm tra xem tất cả có được chọn không
  const isAllSelected =
    data.length > 0 && selectedDepartments.length === data.length;

  // Kiểm tra xem một hàng có được chọn không
  const isRowSelected = (id: number): boolean => {
    return selectedDepartments.includes(id);
  };

  // Xử lý xem chi tiết
  const handleViewDetailClick = (row: any) => {
    if (onViewDetail) {
      onViewDetail(row);
    }
  };

  const enhancedColumns = useMemo(() => {
    const selectionColumn = {
      id: "selection",
      label: (
        <Checkbox
          checked={isAllSelected}
          indeterminate={!isAllSelected && selectedDepartments.length > 0}
          onChange={(e) => handleSelectAll(e.target.checked)}
          color="primary"
          disabled={!onSelectedDepartmentsChange}
        />
      ),
      minWidth: 60,
      align: "center" as const,
      sortable: false,
      render: (_: any, row: any) => (
        <Checkbox
          checked={row.id ? isRowSelected(row.id) : false}
          onChange={(e) => row.id && handleSelectRow(row.id, e.target.checked)}
          color="primary"
          onClick={(e) => e.stopPropagation()}
          disabled={!onSelectedDepartmentsChange || !row.id}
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

    // Tìm cột actions hiện tại và cập nhật - SỬA CHỖ NÀY
    const updatedColumns = columns.map((column) => {
      if (column.id === "actions") {
        return {
          ...column,
          render: (value: any, row: any) => (
            <Box sx={{ display: "flex", gap: 1, justifyContent: "center" }}>
              {/* Icon Xem chi tiết - THÊM VÀO */}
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
              <Tooltip title="Sửa phòng ban">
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

              {/* Icon Xóa */}
              <Tooltip title="Xóa phòng ban">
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
            </Box>
          ),
        };
      }
      return column;
    });

    return [selectionColumn, sttColumn, ...updatedColumns];
  }, [
    columns,
    isAllSelected,
    selectedDepartments.length,
    onSelectedDepartmentsChange,
    onEdit,
    onDelete,
    onViewDetail,
  ]);
  return (
    <Box>
      <TableComponent
        columns={enhancedColumns}
        data={data}
        sortColumn={sortColumn}
        sortDirection={sortDirection}
        onSort={onSort}
        onEdit={onEdit}
        onDelete={onDelete}
        style={{ minWidth: "1000px", minHeight: "500px" }}
      />
    </Box>
  );
}

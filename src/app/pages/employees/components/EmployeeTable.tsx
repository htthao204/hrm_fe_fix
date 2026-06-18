// src/pages/employee/components/EmployeeTable.tsx
import { useMemo, useState } from "react";
import {
  Box,
  Checkbox,
  Typography,
  IconButton,
  Tooltip,
  Button,
} from "@mui/material";
import { Visibility, Edit, Delete } from "@mui/icons-material";

import { columns } from "../data-tmpl/data";
import "./EmployeeTable.css";
import TableComponent from "../../../components/table";

interface MappedEmployee {
  stt: number;
  employeeId: string;
  fullName: string;
  gender: string;
  dob: string;
  age: number | string;
  email: string;
  phone: string;
  department: string;
  position: string;
  hireDate: string;
  status: string;
  avatar?: string;
}

interface EmployeeTableProps {
  data: MappedEmployee[];
  page: number;
  pageSize: number;
  total: number;
  loading: boolean;
  sortColumn?: string;
  sortDirection: "asc" | "desc";
  onSort: (columnId: string) => void;
  onEdit: (row: MappedEmployee) => void;
  onDelete: (row: MappedEmployee) => void;
  onViewDetail?: (row: MappedEmployee) => void;
  onRowClick: (row: MappedEmployee) => void;
  onPageSizeChange: (size: number) => void;
  selectedRows: string[];
  onSelectedRowsChange: (rows: string[]) => void;
  // 🟪 THÊM PROP MỚI: Tổng số nhân viên trên tất cả trang
  totalItems?: number;
  // 🟪 THÊM PROP MỚI: Hàm chọn tất cả trên tất cả trang
  onSelectAllAllPages?: () => void;
}

export default function EmployeeTable({
  data,
  page,
  pageSize,
  total,
  loading,
  sortColumn,
  sortDirection,
  onSort,
  onEdit,
  onDelete,
  onViewDetail,
  onRowClick,
  onPageSizeChange,
  selectedRows = [],
  onSelectedRowsChange,
  // 🟪 NHẬN THÊM PROPS MỚI
  totalItems = 0,
  onSelectAllAllPages,
}: EmployeeTableProps) {
  const [internalSortColumn, setInternalSortColumn] = useState<string | null>(
    sortColumn || null
  );
  const [internalSortDirection, setInternalSortDirection] = useState<
    "asc" | "desc"
  >(sortDirection || "asc");

  // Thêm STT vào data
  const dataWithSTT = useMemo((): MappedEmployee[] => {
    return data.map((item, index) => ({
      ...item,
      stt: (page - 1) * pageSize + index + 1,
    }));
  }, [data, page, pageSize]);

  // Sắp xếp dữ liệu
  const sortedData = useMemo((): MappedEmployee[] => {
    let list = [...dataWithSTT];
    const currentSortColumn = sortColumn || internalSortColumn;
    const currentSortDirection = sortDirection || internalSortDirection;

    if (currentSortColumn) {
      list.sort((a: MappedEmployee, b: MappedEmployee) => {
        const isAsc = currentSortDirection === "asc";
        const aValue = a[currentSortColumn as keyof MappedEmployee];
        const bValue = b[currentSortColumn as keyof MappedEmployee];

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

  // 🟪 CẬP NHẬT: Xử lý chọn tất cả trên trang hiện tại
  const handleSelectAll = (checked: boolean): void => {
    if (checked) {
      const allIdsOnCurrentPage = sortedData.map((row) => row.employeeId);
      const newSelectedRows = Array.from(
        new Set([...selectedRows, ...allIdsOnCurrentPage])
      );
      onSelectedRowsChange(newSelectedRows);
    } else {
      // Chỉ bỏ chọn các nhân viên trên trang hiện tại
      const idsOnCurrentPage = sortedData.map((row) => row.employeeId);
      const newSelectedRows = selectedRows.filter(
        (id) => !idsOnCurrentPage.includes(id)
      );
      onSelectedRowsChange(newSelectedRows);
    }
  };

  // 🟪 CẬP NHẬT: Tính toán trạng thái checkbox
  const isAllSelectedOnCurrentPage =
    sortedData.length > 0 &&
    sortedData.every((row) => selectedRows.includes(row.employeeId));

  const isSomeSelectedOnCurrentPage =
    sortedData.length > 0 &&
    sortedData.some((row) => selectedRows.includes(row.employeeId));

  // 🟪 THÊM: Kiểm tra xem đã chọn tất cả nhân viên trên tất cả trang chưa
  const isAllSelectedAllPages =
    totalItems > 0 && selectedRows.length === totalItems;

  // 🟪 CẬP NHẬT: Xử lý chọn một hàng
  const handleSelectRow = (id: string, checked: boolean): void => {
    if (checked) {
      onSelectedRowsChange([...selectedRows, id]);
    } else {
      onSelectedRowsChange(selectedRows.filter((rowId) => rowId !== id));
    }
  };

  // 🟪 CẬP NHẬT: Thêm nút "Chọn tất cả trên tất cả trang"
  const renderSelectAllButton = () => {
    if (totalItems > pageSize) {
      return (
        <Box
          sx={{
            mb: 2,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Typography variant="body2" color="text.secondary">
            Đã chọn {selectedRows.length} nhân viên
          </Typography>
          <Button
            size="small"
            variant="outlined"
            onClick={onSelectAllAllPages}
            disabled={isAllSelectedAllPages}
          >
            {isAllSelectedAllPages
              ? "Đã chọn tất cả"
              : "Chọn tất cả (" + totalItems + " nhân viên)"}
          </Button>
        </Box>
      );
    }
    return null;
  };

  // Xử lý xem chi tiết
  const handleViewDetailClick = (row: MappedEmployee) => {
    if (onViewDetail) {
      onViewDetail(row);
    }
  };

  // Thêm cột checkbox và STT vào columns, cập nhật cột actions
  const enhancedColumns = useMemo(() => {
    const selectionColumn = {
      id: "selection",
      label: (
        <Checkbox
          checked={isAllSelectedOnCurrentPage}
          indeterminate={
            isSomeSelectedOnCurrentPage && !isAllSelectedOnCurrentPage
          }
          onChange={(e) => handleSelectAll(e.target.checked)}
          color="primary"
        />
      ),
      minWidth: 80,
      width: 80,
      align: "center" as const,
      sortable: false,
      render: (_: any, row: MappedEmployee) => (
        <Checkbox
          checked={selectedRows.includes(row.employeeId)}
          onChange={(e) => handleSelectRow(row.employeeId, e.target.checked)}
          color="primary"
          onClick={(e) => e.stopPropagation()}
        />
      ),
    };

    const sttColumn = {
      id: "stt",
      label: "STT",
      minWidth: 80,
      width: 80,
      align: "center" as const,
      sortable: true,
      render: (value: number) => (
        <Typography variant="body2" color="text.secondary">
          {value}
        </Typography>
      ),
    };

    // Tìm cột actions hiện tại và cập nhật với các icon
    const updatedColumns = columns.map((column) => {
      // Cập nhật kích thước cho từng cột
      let columnConfig = { ...column };

      switch (column.id) {
        case "employeeId":
          columnConfig.minWidth = 120;
          columnConfig.width = 120;
          break;
        case "fullName":
          columnConfig.minWidth = 180;
          columnConfig.width = 180;
          break;
        case "gender":
          columnConfig.minWidth = 100;
          columnConfig.width = 100;
          break;
        case "dob":
          columnConfig.minWidth = 120;
          columnConfig.width = 120;
          break;
        case "age":
          columnConfig.minWidth = 80;
          columnConfig.width = 80;
          break;
        case "email":
          columnConfig.minWidth = 200;
          columnConfig.width = 200;
          break;
        case "phone":
          columnConfig.minWidth = 130;
          columnConfig.width = 130;
          break;
        case "department":
          columnConfig.minWidth = 150;
          columnConfig.width = 150;
          break;
        case "position":
          columnConfig.minWidth = 150;
          columnConfig.width = 150;
          break;
        case "hireDate":
          columnConfig.minWidth = 130;
          columnConfig.width = 130;
          break;
        case "status":
          columnConfig.minWidth = 120;
          columnConfig.width = 120;
          break;
        case "actions":
          columnConfig.minWidth = 200;
          columnConfig.width = 200;
          columnConfig.render = (value: any, row: MappedEmployee) => (
            <Box sx={{ display: "flex", gap: 1, justifyContent: "center" }}>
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

              <Tooltip title="Sửa nhân viên">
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

              <Tooltip title="Xóa nhân viên">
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
          );
          break;
        default:
          // Mặc định tăng kích thước cho các cột khác
          if (column.minWidth && column.minWidth < 100) {
            columnConfig.minWidth = 100;
          }
          break;
      }

      return columnConfig;
    });

    return [selectionColumn, sttColumn, ...updatedColumns];
  }, [
    columns,
    isAllSelectedOnCurrentPage,
    isSomeSelectedOnCurrentPage,
    selectedRows,
    onEdit,
    onDelete,
    onViewDetail,
  ]);

  // Hiển thị loading
  if (loading) {
    return (
      <Box className="employee-table-wrapper">
        <Box display="flex" justifyContent="center" alignItems="center" py={4}>
          <Typography>Đang tải dữ liệu nhân viên...</Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box className="employee-table-wrapper">
      {/* 🟪 THÊM: Hiển thị nút chọn tất cả */}
      {renderSelectAllButton()}

      <Box className="employee-table-container">
        <TableComponent
          columns={enhancedColumns}
          data={sortedData}
          sortColumn={internalSortColumn || undefined}
          sortDirection={internalSortDirection}
          onSort={handleSort}
          onEdit={onEdit}
          onDelete={onDelete}
          onRowClick={onRowClick}
          style={{
            minWidth: "1400px",
            width: "100%",
          }}
          emptyMessage="Không có nhân viên nào"
        />
      </Box>
    </Box>
  );
}

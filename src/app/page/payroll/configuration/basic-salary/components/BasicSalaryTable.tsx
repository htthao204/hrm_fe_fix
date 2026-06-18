// src/pages/payroll/configuration/basic-salary/components/BasicSalaryTable.tsx
import React, { useMemo, useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  IconButton,
  Checkbox,
  Switch,
  FormControlLabel,
  Tooltip,
} from "@mui/material";
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  CheckCircle as ActiveIcon,
  Cancel as InactiveIcon,
} from "@mui/icons-material";
import TableComponent from "../../../../../components/table";
import PaginationComponent from "../../../../../components/pagination";
import "./BasicSalaryTable.css";
interface SalaryGrade {
  id: number;
  grade: string;
  position: string;
  basicSalary: number;
  coefficient: number;
  status: "active" | "inactive";
  min: number;
  max: number;
  stt?: number;
}

interface Props {
  data: SalaryGrade[];
  page: number;
  pageSize: number;
  total: number;
  selectedRows: number[];
  onSelectedRowsChange: (selected: number[]) => void;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
  onToggleStatus: (id: number, status: string) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  loading?: boolean;
  sortColumn?: string;
  sortDirection?: "asc" | "desc";
  onSort?: (columnId: string) => void;
  onRowClick?: (row: SalaryGrade) => void;
}

const BasicSalaryTable: React.FC<Props> = ({
  data,
  page,
  pageSize,
  total,
  selectedRows = [],
  onSelectedRowsChange,
  onEdit,
  onDelete,
  onToggleStatus,
  onPageChange,
  onPageSizeChange,
  loading = false,
  sortColumn,
  sortDirection = "asc",
  onSort,
  onRowClick,
}) => {
  const [internalSortColumn, setInternalSortColumn] = useState<string | null>(
    sortColumn || null
  );
  const [internalSortDirection, setInternalSortDirection] = useState<
    "asc" | "desc"
  >(sortDirection || "asc");

  // Thêm STT vào data
  const dataWithSTT = useMemo((): SalaryGrade[] => {
    return data.map((item, index) => ({
      ...item,
      stt: (page - 1) * pageSize + index + 1,
    }));
  }, [data, page, pageSize]);

  // Sắp xếp dữ liệu
  const sortedData = useMemo((): SalaryGrade[] => {
    let list = [...dataWithSTT];
    const currentSortColumn = sortColumn || internalSortColumn;
    const currentSortDirection = sortDirection || internalSortDirection;

    if (currentSortColumn) {
      list.sort((a: SalaryGrade, b: SalaryGrade) => {
        const isAsc = currentSortDirection === "asc";
        const aValue = a[currentSortColumn as keyof SalaryGrade];
        const bValue = b[currentSortColumn as keyof SalaryGrade];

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
      onSort?.(columnId);
    } else {
      setInternalSortColumn(columnId);
      setInternalSortDirection("asc");
      onSort?.(columnId);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  // Xử lý chọn tất cả
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const allIds = sortedData.map((row) => row.id);
      onSelectedRowsChange(allIds);
    } else {
      onSelectedRowsChange([]);
    }
  };

  // Xử lý chọn một hàng
  const handleSelectRow = (id: number, checked: boolean) => {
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
  const isRowSelected = (id: number) => selectedRows.includes(id);

  // Xử lý thay đổi trạng thái
  const handleStatusChange = (id: number, currentStatus: string) => {
    const newStatus = currentStatus === "active" ? "inactive" : "active";
    onToggleStatus(id, newStatus);
  };

  // Định nghĩa columns cho TableComponent
  const columns: Column[] = [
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
      minWidth: 60,
      align: "center" as const,
      sortable: false,
      render: (_: any, row: SalaryGrade) => (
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
      minWidth: 60,
      align: "center" as const,
      sortable: true,
      render: (value: number) => (
        <Typography variant="body2" color="textSecondary">
          {value}
        </Typography>
      ),
    },
    {
      id: "grade",
      label: "Bậc lương",
      minWidth: 100,
      sortable: true,
      render: (value: string) => (
        <Typography variant="subtitle1" fontWeight="bold">
          {value}
        </Typography>
      ),
    },
    {
      id: "position",
      label: "Chức danh",
      minWidth: 150,
      sortable: true,
      render: (value: string) => (
        <Typography variant="body2">{value}</Typography>
      ),
    },
    {
      id: "basicSalary",
      label: "Lương cơ bản",
      minWidth: 130,
      align: "right" as const,
      sortable: true,
      render: (value: number) => (
        <Typography variant="body1" fontWeight="bold" color="primary">
          {formatCurrency(value)}
        </Typography>
      ),
    },
    {
      id: "coefficient",
      label: "Hệ số",
      minWidth: 80,
      align: "center" as const,
      sortable: true,
      render: (value: number) => (
        <Chip label={value} color="primary" variant="outlined" size="small" />
      ),
    },
    {
      id: "min",
      label: "Mức tối thiểu",
      minWidth: 130,
      align: "right" as const,
      sortable: true,
      render: (value: number) => (
        <Typography variant="body2" color="textSecondary">
          {formatCurrency(value)}
        </Typography>
      ),
    },
    {
      id: "max",
      label: "Mức tối đa",
      minWidth: 130,
      align: "right" as const,
      sortable: true,
      render: (value: number) => (
        <Typography variant="body2" color="textSecondary">
          {formatCurrency(value)}
        </Typography>
      ),
    },
    {
      id: "status",
      label: "Trạng thái",
      minWidth: 140,
      align: "center" as const,
      sortable: true,
      render: (value: string, row: SalaryGrade) => (
        <FormControlLabel
          control={
            <Switch
              checked={value === "active"}
              onChange={() => handleStatusChange(row.id, value)}
              color="success"
              size="small"
              onClick={(e) => e.stopPropagation()}
            />
          }
          label={
            <Chip
              icon={value === "active" ? <ActiveIcon /> : <InactiveIcon />}
              label={value === "active" ? "Hoạt động" : "Không hoạt động"}
              color={value === "active" ? "success" : "default"}
              variant="outlined"
              size="small"
            />
          }
          labelPlacement="end"
        />
      ),
    },
    {
      id: "actions",
      label: "Thao tác",
      minWidth: 120,
      align: "center" as const,
      sortable: false,
      render: (_: any, row: SalaryGrade) => (
        <Box sx={{ display: "flex", gap: 0.5, justifyContent: "center" }}>
          <Tooltip title="Chỉnh sửa">
            <IconButton
              color="primary"
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(row.id);
              }}
            >
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Xóa">
            <IconButton
              color="error"
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(row.id);
              }}
            >
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ];

  // Xử lý edit và delete cho TableComponent
  const handleEditRow = (row: SalaryGrade) => {
    onEdit(row.id);
  };

  const handleDeleteRow = (row: SalaryGrade) => {
    onDelete(row.id);
  };

  // Hiển thị loading
  if (loading) {
    return (
      <Box className="basic-salary-table-wrapper">
        <Box display="flex" justifyContent="center" alignItems="center" py={4}>
          <Typography>Đang tải dữ liệu bậc lương...</Typography>
        </Box>
      </Box>
    );
  }

  // Hiển thị empty state
  if (data.length === 0 && !loading) {
    return (
      <Box className="basic-salary-table-wrapper">
        <Box textAlign="center" py={4}>
          <Typography variant="h6" color="text.secondary">
            Không có bậc lương nào
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Không tìm thấy bậc lương phù hợp với bộ lọc
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box className="basic-salary-table-wrapper">
      <Box className="basic-salary-table-container">
        <TableComponent
          columns={columns}
          data={sortedData}
          sortColumn={internalSortColumn || undefined}
          sortDirection={internalSortDirection}
          onSort={handleSort}
          onEdit={handleEditRow}
          onDelete={handleDeleteRow}
          onRowClick={onRowClick}
          style={{ minWidth: "1200px" }}
        />
      </Box>

      {/* Pagination */}
      <Box className="basic-salary-pagination">
        <PaginationComponent
          page={page}
          pageSize={pageSize}
          total={total}
          onChange={onPageChange}
        />
      </Box>
    </Box>
  );
};

export default BasicSalaryTable;

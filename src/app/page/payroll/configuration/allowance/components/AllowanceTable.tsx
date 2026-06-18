// src/pages/payroll/configuration/allowance/components/AllowanceTable.tsx
import { useMemo, useState } from "react";
import {
  Box,
  IconButton,
  Chip,
  Switch,
  FormControlLabel,
  Tooltip,
  Typography,
  Checkbox,
} from "@mui/material";
import {
  Edit,
  Delete,
  Visibility,
  MonetizationOn,
  MoneyOff,
} from "@mui/icons-material";
import TableComponent from "../../../../../components/table";
import PaginationComponent from "../../../../../components/pagination";
import type { SalaryTypeItem } from "../../../../../../types/salaryTypeTypes";

interface AllowanceTableProps {
  data: SalaryTypeItem[];
  page: number;
  pageSize: number;
  total: number;
  loading: boolean;
  sortColumn?: string;
  sortDirection: "asc" | "desc";
  onSort: (columnId: string) => void;
  onEdit: (row: SalaryTypeItem) => void;
  onDelete: (row: SalaryTypeItem) => void;
  onToggleActive: (id: number, active: boolean) => Promise<void>;
  onViewDetail?: (row: SalaryTypeItem) => void;
  onRowClick?: (row: SalaryTypeItem) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  selectedRows: number[];
  onSelectedRowsChange: (rows: number[]) => void;
}

export default function AllowanceTable({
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
  onToggleActive,
  onViewDetail,
  onRowClick,
  onPageChange,
  onPageSizeChange,
  selectedRows = [],
  onSelectedRowsChange,
}: AllowanceTableProps) {
  const [internalSortColumn, setInternalSortColumn] = useState<string | null>(
    sortColumn || null
  );
  const [internalSortDirection, setInternalSortDirection] = useState<
    "asc" | "desc"
  >(sortDirection || "asc");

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
    const currentSortColumn = sortColumn || internalSortColumn;
    const currentSortDirection = sortDirection || internalSortDirection;

    if (currentSortColumn) {
      list.sort((a: SalaryTypeItem, b: SalaryTypeItem) => {
        const isAsc = currentSortDirection === "asc";
        const aValue = a[currentSortColumn as keyof SalaryTypeItem];
        const bValue = b[currentSortColumn as keyof SalaryTypeItem];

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

  const handleToggleActive = async (id: number, active: boolean) => {
    if (onToggleActive) {
      await onToggleActive(id, active);
    } else {
      console.log(`Chuyển trạng thái ID ${id} thành: ${active}`);
      alert(`Đã ${active ? "kích hoạt" : "vô hiệu hóa"}`);
    }
  };

  const handleEdit = (item: SalaryTypeItem) => {
    if (onEdit) {
      onEdit(item);
    } else {
      console.log("Sửa:", item);
      alert(`Sửa: ${item.name}`);
    }
  };

  const handleDelete = (item: SalaryTypeItem) => {
    if (onDelete) {
      onDelete(item);
    } else {
      console.log("Xóa:", item);
      if (window.confirm(`Bạn có chắc muốn xóa "${item.name}"?`)) {
        alert(`Đã xóa: ${item.name}`);
      }
    }
  };

  // Xử lý xem chi tiết
  const handleViewDetail = (item: SalaryTypeItem) => {
    if (onViewDetail) {
      onViewDetail(item);
    } else {
      console.log("Xem chi tiết:", item);
      alert(
        `Xem chi tiết: ${item.name}\nMã: ${item.code}\nLoại: ${
          item.category === "allowance" ? "Phụ cấp" : "Khấu trừ"
        }\nMô tả: ${item.description || "Không có"}\nChịu thuế: ${
          item.is_taxable ? "Có" : "Không"
        }\nTrạng thái: ${item.is_active ? "Hoạt động" : "Tạm ngừng"}`
      );
    }
  };

  // Xử lý click row
  const handleRowClick = (item: SalaryTypeItem) => {
    if (onRowClick) {
      onRowClick(item);
    }
  };

  // Xử lý chọn tất cả
  const handleSelectAll = (checked: boolean): void => {
    if (checked) {
      const allIds = sortedData
        .map((row) => row.id)
        .filter((id): id is number => !!id);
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
    sortedData.length > 0 &&
    sortedData.every((item) => item.id && selectedRows.includes(item.id));

  // Kiểm tra xem một hàng có được chọn không
  const isRowSelected = (id: number): boolean => {
    return selectedRows.includes(id);
  };

  // Lấy thông tin loại
  const getCategoryInfo = (category: string) => {
    switch (category) {
      case "allowance":
        return {
          label: "Phụ cấp",
          icon: <MonetizationOn />,
          color: "#22c55e", // green-500
        };
      case "deduction":
        return {
          label: "Khấu trừ",
          icon: <MoneyOff />,
          color: "#ef4444", // red-500
        };
      default:
        return {
          label: category,
          icon: <MonetizationOn />,
          color: "#6b7280",
        };
    }
  };

  // Định nghĩa columns
  const columns = useMemo(() => {
    const baseColumns = [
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
        render: (_: any, row: SalaryTypeItem) => (
          <Checkbox
            checked={row.id ? isRowSelected(row.id) : false}
            onChange={(e) =>
              row.id && handleSelectRow(row.id, e.target.checked)
            }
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
          <Typography variant="body2" color="text.secondary">
            {value}
          </Typography>
        ),
      },
      {
        id: "code",
        label: "Mã",
        minWidth: 100,
        sortable: true,
        render: (value: string, row: SalaryTypeItem) => {
          const info = getCategoryInfo(row.category);
          return (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              {info.icon}
              <Typography
                variant="body2"
                fontWeight={600}
                color={
                  row.category === "allowance" ? "success.main" : "error.main"
                }
              >
                {value}
              </Typography>
            </Box>
          );
        },
      },
      {
        id: "name",
        label: "Tên",
        minWidth: 200,
        sortable: true,
        render: (value: string, row: SalaryTypeItem) => (
          <Box>
            <Typography variant="body2" fontWeight={600}>
              {value}
            </Typography>
            {row.description && (
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  mt: 0.5,
                }}
              >
                {row.description}
              </Typography>
            )}
          </Box>
        ),
      },
      {
        id: "category",
        label: "Loại",
        minWidth: 120,
        align: "center" as const,
        sortable: true,
        render: (value: string) => {
          const info = getCategoryInfo(value);
          return (
            <Chip
              icon={info.icon}
              label={info.label}
              size="small"
              sx={{
                bgcolor: info.color,
                color: "#fff",
                "& .MuiChip-icon": { color: "#fff" },
              }}
            />
          );
        },
      },
      {
        id: "is_taxable",
        label: "Chịu thuế",
        minWidth: 100,
        align: "center" as const,
        sortable: true,
        render: (value: boolean) => (
          <Chip
            label={value ? "Có" : "Không"}
            color={value ? "warning" : "success"}
            size="small"
            variant={value ? "filled" : "outlined"}
          />
        ),
      },
      {
        id: "is_active",
        label: "Trạng thái",
        minWidth: 90,
        align: "center" as const,
        sortable: true,
        render: (_: any, row: SalaryTypeItem) => (
          <FormControlLabel
            control={
              <Switch
                size="small"
                checked={row.is_active}
                onChange={(e) => {
                  e.stopPropagation();
                  row.id && handleToggleActive(row.id, e.target.checked);
                }}
                color="success"
              />
            }
            label=""
          />
        ),
      },
      {
        id: "actions",
        label: "Thao tác",
        minWidth: 140,
        align: "center" as const,
        sortable: false,
        render: (_: any, row: SalaryTypeItem) => (
          <Box sx={{ display: "flex", gap: 0.5, justifyContent: "center" }}>
            {/* Nút Xem chi tiết */}
            <Tooltip title="Xem chi tiết">
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  handleViewDetail(row);
                }}
                color="info"
                sx={{
                  "&:hover": {
                    backgroundColor: "rgba(59, 130, 246, 0.1)",
                  },
                }}
              >
                <Visibility fontSize="small" />
              </IconButton>
            </Tooltip>

            {/* Nút Sửa */}
            <Tooltip title="Sửa">
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  handleEdit(row);
                }}
                color="primary"
                sx={{
                  "&:hover": {
                    backgroundColor: "rgba(59, 130, 246, 0.1)",
                  },
                }}
              >
                <Edit fontSize="small" />
              </IconButton>
            </Tooltip>

            {/* Nút Xóa */}
            <Tooltip title="Xóa">
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(row);
                }}
                color="error"
                sx={{
                  "&:hover": {
                    backgroundColor: "rgba(239, 68, 68, 0.1)",
                  },
                }}
              >
                <Delete fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        ),
      },
    ];

    return baseColumns;
  }, [isAllSelected, selectedRows.length, sortedData]);

  // Hiển thị loading
  if (loading) {
    return (
      <Box className="allowance-table-wrapper">
        <Box display="flex" justifyContent="center" alignItems="center" py={4}>
          <Typography>Đang tải dữ liệu...</Typography>
        </Box>
      </Box>
    );
  }

  // Hiển thị empty state
  if (data.length === 0 && !loading) {
    return (
      <Box className="allowance-table-wrapper">
        <Box
          className="allowance-empty"
          sx={{
            textAlign: "center",
            py: 8,
            color: "text.secondary",
          }}
        >
          <MonetizationOn sx={{ fontSize: 64, color: "#ccc", mb: 2 }} />
          <Typography variant="h6" color="text.secondary">
            Không có dữ liệu nào
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Không tìm thấy phụ cấp/khấu trừ phù hợp với bộ lọc
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box className="allowance-table-wrapper">
      <Box className="allowance-table-container">
        <TableComponent
          columns={columns}
          data={sortedData}
          sortColumn={internalSortColumn || undefined}
          sortDirection={internalSortDirection}
          onSort={handleSort}
          onEdit={onEdit}
          onDelete={onDelete}
          onRowClick={handleRowClick}
          style={{ minWidth: "1000px" }}
        />
      </Box>

      {/* Pagination */}
      <Box sx={{ mt: 2, display: "flex", justifyContent: "flex-end" }}>
        <PaginationComponent
          page={page}
          pageSize={pageSize}
          total={total}
          onChange={onPageChange}
        />
      </Box>
    </Box>
  );
}

// src/pages/employees/components/ContractTable.tsx
import { Box, Checkbox, Typography, IconButton, Tooltip } from "@mui/material";
import { Visibility, Edit, Delete } from "@mui/icons-material";
import TableComponent from "../../../../components/table";
import { useMemo } from "react";
import "../ContractManagement.css";

interface MappedContract {
  stt: number;
  contractId: string;
  employeeId: string;
  fullName: string;
  department: string;
  position: string;
  contractType: string;
  startDate: string;
  endDate: string;
  status: string;
  salary: string;
  signedDate: string;
  remainingDays: number;
  id?: number; // Thêm id để hỗ trợ selection
}

interface ContractTableProps {
  data: MappedContract[];
  page: number;
  pageSize: number;
  total: number;
  loading: boolean;
  sortColumn?: string;
  sortDirection: "asc" | "desc";
  onSort: (columnId: string) => void;
  onEdit: (contract: MappedContract) => void;
  onDelete: (contract: MappedContract) => void;
  onRowClick: (contract: MappedContract) => void;
  onPageChange?: (newPage: number) => void;
  onPageSizeChange?: (newSize: number) => void;
  selectedContracts?: number[];
  onSelectedContractsChange?: (selected: number[]) => void;
}

const ContractTable: React.FC<ContractTableProps> = ({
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
  onRowClick,
  selectedContracts = [],
  onSelectedContractsChange,
}) => {
  // Xử lý chọn tất cả
  const handleSelectAll = (checked: boolean): void => {
    if (onSelectedContractsChange) {
      if (checked) {
        const allIds = data
          .map((contract) => contract.id)
          .filter((id): id is number => id !== undefined && id !== null);
        onSelectedContractsChange(allIds);
      } else {
        onSelectedContractsChange([]);
      }
    }
  };

  // Xử lý chọn một hàng
  const handleSelectRow = (id: number, checked: boolean): void => {
    if (onSelectedContractsChange) {
      if (checked) {
        onSelectedContractsChange([...selectedContracts, id]);
      } else {
        onSelectedContractsChange(
          selectedContracts.filter((rowId) => rowId !== id)
        );
      }
    }
  };

  // Kiểm tra xem tất cả có được chọn không
  const isAllSelected =
    data.length > 0 && selectedContracts.length === data.length;

  // Kiểm tra xem một hàng có được chọn không
  const isRowSelected = (id: number): boolean => {
    return selectedContracts.includes(id);
  };

  const getStatusClass = (status: string) => {
    switch (status.toLowerCase()) {
      case "active":
        return "status-active";
      case "expired":
        return "status-expired";
      case "draft":
        return "status-draft";
      case "terminated":
        return "status-terminated";
      case "đang hiệu lực":
        return "status-active";
      case "đã hết hạn":
        return "status-expired";
      case "chưa ký":
        return "status-draft";
      case "sắp hết hạn":
        return "status-warning";
      case "chưa hiệu lực":
        return "status-info";
      default:
        return "status-draft";
    }
  };

  const enhancedColumns = useMemo(() => {
    // Column chọn tất cả
    const selectionColumn = {
      id: "selection",
      label: (
        <Checkbox
          checked={isAllSelected}
          indeterminate={!isAllSelected && selectedContracts.length > 0}
          onChange={(e) => handleSelectAll(e.target.checked)}
          color="primary"
          disabled={!onSelectedContractsChange}
        />
      ),
      minWidth: 60,
      align: "center" as const,
      sortable: false,
      render: (_: any, row: MappedContract) => (
        <Checkbox
          checked={row.id ? isRowSelected(row.id) : false}
          onChange={(e) => row.id && handleSelectRow(row.id, e.target.checked)}
          color="primary"
          onClick={(e) => e.stopPropagation()}
          disabled={!onSelectedContractsChange || !row.id}
        />
      ),
    };

    // Các columns chính
    const mainColumns = [
      {
        id: "stt",
        label: "STT",
        sortable: true,
        minWidth: 60,
        align: "center" as const,
        render: (value: number) => (
          <Typography variant="body2" color="text.secondary">
            {value}
          </Typography>
        ),
      },
      {
        id: "contractId",
        label: "Mã hợp đồng",
        sortable: true,
        minWidth: 150,
        className: "column-contract-id",
      },
      {
        id: "employeeId",
        label: "Mã NV",
        sortable: true,
        minWidth: 100,
        className: "column-employee-id",
      },
      {
        id: "fullName",
        label: "Họ và tên",
        sortable: true,
        minWidth: 180,
        className: "column-full-name",
      },
      {
        id: "department",
        label: "Phòng ban",
        sortable: true,
        minWidth: 140,
        className: "column-department",
      },
      {
        id: "position",
        label: "Chức vụ",
        sortable: true,
        minWidth: 140,
        className: "column-position",
      },
      {
        id: "contractType",
        label: "Loại hợp đồng",
        sortable: true,
        minWidth: 160,
        className: "column-contract-type",
      },
      {
        id: "startDate",
        label: "Ngày bắt đầu",
        sortable: true,
        minWidth: 120,
        className: "column-date",
      },
      {
        id: "endDate",
        label: "Ngày kết thúc",
        sortable: true,
        minWidth: 120,
        className: "column-date",
      },
      {
        id: "remainingDays",
        label: "Còn lại (ngày)",
        sortable: true,
        minWidth: 120,
        className: "column-remaining-days",
        align: "center" as const,
        render: (value: number) => (
          <Typography
            variant="body2"
            sx={{
              color:
                value <= 0 ? "#ef4444" : value <= 30 ? "#f59e0b" : "#059669",
              fontWeight: 600,
            }}
          >
            {value <= 0 ? "Hết hạn" : value}
          </Typography>
        ),
      },
      {
        id: "salary",
        label: "Mức lương",
        sortable: true,
        minWidth: 130,
        className: "column-salary",
        render: (value: string) => (
          <Typography
            variant="body2"
            sx={{ fontWeight: 600, color: "#059669" }}
          >
            {value}
          </Typography>
        ),
      },
      {
        id: "status",
        label: "Trạng thái",
        sortable: true,
        minWidth: 120,
        className: "column-status",
        render: (value: string) => (
          <span className={`status-badge ${getStatusClass(value)}`}>
            {value}
          </span>
        ),
      },
      {
        id: "actions",
        label: "Thao tác",
        sortable: false,
        minWidth: 150,
        align: "center" as const,
        className: "actions-column",
        render: (_: any, row: MappedContract) => (
          <Box sx={{ display: "flex", gap: 1, justifyContent: "center" }}>
            {/* Icon Xem chi tiết */}
            <Tooltip title="Xem chi tiết">
              <IconButton
                size="small"
                color="info"
                onClick={() => onRowClick(row)}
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
            <Tooltip title="Sửa hợp đồng">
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
            <Tooltip title="Xóa hợp đồng">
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
      },
    ];

    return [selectionColumn, ...mainColumns];
  }, [
    isAllSelected,
    selectedContracts.length,
    onSelectedContractsChange,
    onEdit,
    onDelete,
    onRowClick,
  ]);

  const sortedContracts = useMemo((): MappedContract[] => {
    const contractData = [...data];
    if (sortColumn) {
      contractData.sort((a: MappedContract, b: MappedContract) => {
        const isAsc = sortDirection === "asc";
        const aValue = a[sortColumn as keyof MappedContract];
        const bValue = b[sortColumn as keyof MappedContract];

        if (aValue < bValue) return isAsc ? -1 : 1;
        if (aValue > bValue) return isAsc ? 1 : -1;
        return 0;
      });
    }
    return contractData;
  }, [data, sortColumn, sortDirection]);

  return (
    <Box className="contract-layout">
      {/* Table */}
      <Box className="contract-table-container">
        <TableComponent
          columns={enhancedColumns}
          data={sortedContracts}
          sortColumn={sortColumn}
          sortDirection={sortDirection}
          onSort={onSort}
          onEdit={onEdit}
          rowHeight="60px"
          onDelete={onDelete}
          loading={loading}
          style={{ minWidth: "1400px", minHeight: "500px" }}
        />
      </Box>

      {/* Đã loại bỏ EnhancedPagination ở đây */}
    </Box>
  );
};

export default ContractTable;

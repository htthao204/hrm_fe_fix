// src/pages/employee/components/MyLeaveTable.tsx
import React, { useMemo } from "react";
import {
  Box,
  Checkbox,
  Typography,
  Chip,
  IconButton,
  Tooltip,
  useTheme,
} from "@mui/material";
import { Visibility, Cancel } from "@mui/icons-material";
import TableComponent from "../../../../components/table";

interface MappedLeave {
  id: string;
  stt: number;
  leaveTypeName: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: string;
  createdAt: string;
  totalDays: number;
}

interface MyLeaveTableProps {
  data: MappedLeave[];
  loading: boolean;
  onViewDetail: (row: MappedLeave) => void;
  onCancelLeave: (row: MappedLeave) => void;
  onRowClick?: (row: MappedLeave) => void;
  selectedRows?: string[];
  onSelectedRowsChange?: (rows: string[]) => void;
}

const statusColors: {
  [key: string]:
    | "default"
    | "primary"
    | "secondary"
    | "error"
    | "info"
    | "success"
    | "warning";
} = {
  "Chờ duyệt": "warning",
  "Đã duyệt": "success",
  "Từ chối": "error",
  "Đã hủy": "default",
};

const baseColumns = [
  {
    id: "leaveTypeName",
    label: "Loại nghỉ phép",
    minWidth: 200,
    sortable: true,
    render: (value: string) => (
      <Typography variant="body1" noWrap title={value}>
        {value}
      </Typography>
    ),
  },
  {
    id: "startDate",
    label: "Từ ngày",
    minWidth: 150,
    sortable: true,
    render: (value: string) => (
      <Typography variant="body1">
        {new Date(value).toLocaleDateString("vi-VN")}
      </Typography>
    ),
  },
  {
    id: "endDate",
    label: "Đến ngày",
    minWidth: 150,
    sortable: true,
    render: (value: string) => (
      <Typography variant="body1">
        {new Date(value).toLocaleDateString("vi-VN")}
      </Typography>
    ),
  },
  {
    id: "totalDays",
    label: "Số ngày",
    minWidth: 120,
    align: "center" as const,
    sortable: true,
    render: (value: number) => (
      <Chip
        label={`${value} ngày`}
        variant="outlined"
        color="primary"
        size="medium"
      />
    ),
  },
  {
    id: "reason",
    label: "Lý do",
    minWidth: 300,
    sortable: true,
    render: (value: string) => (
      <Tooltip title={value} arrow>
        <Typography
          variant="body1"
          noWrap
          sx={{
            maxWidth: 280,
            cursor: "help",
          }}
        >
          {value || "Không có lý do"}
        </Typography>
      </Tooltip>
    ),
  },
  {
    id: "status",
    label: "Trạng thái",
    minWidth: 180,
    align: "center" as const,
    sortable: true,
    render: (value: string) => (
      <Chip
        label={value}
        color={statusColors[value] || "default"}
        size="medium"
        sx={{
          fontWeight: 600,
          minWidth: 120,
          fontSize: "0.875rem",
        }}
      />
    ),
  },
  {
    id: "createdAt",
    label: "Ngày gửi",
    minWidth: 160,
    sortable: true,
    render: (value: string) => (
      <Typography variant="body1">
        {new Date(value).toLocaleDateString("vi-VN")}
      </Typography>
    ),
  },
  {
    id: "actions",
    label: "Thao tác",
    minWidth: 200,
    align: "center" as const,
    sortable: false,
  },
];

const MyLeaveTable: React.FC<MyLeaveTableProps> = ({
  data,
  loading,
  onViewDetail,
  onCancelLeave,
  onRowClick,
  selectedRows = [],
  onSelectedRowsChange,
}) => {
  const theme = useTheme();

  // Xử lý chọn tất cả
  const handleSelectAll = (checked: boolean): void => {
    if (onSelectedRowsChange) {
      if (checked) {
        const allIds = data.map((row) => row.id);
        onSelectedRowsChange(allIds);
      } else {
        onSelectedRowsChange([]);
      }
    }
  };

  // Xử lý chọn một hàng
  const handleSelectRow = (id: string, checked: boolean): void => {
    if (onSelectedRowsChange) {
      if (checked) {
        onSelectedRowsChange([...selectedRows, id]);
      } else {
        onSelectedRowsChange(selectedRows.filter((rowId) => rowId !== id));
      }
    }
  };

  // Kiểm tra xem tất cả có được chọn không
  const isAllSelected = data.length > 0 && selectedRows.length === data.length;

  // Kiểm tra xem một hàng có được chọn không
  const isRowSelected = (id: string): boolean => {
    return selectedRows.includes(id);
  };

  // Enhanced columns với checkbox, STT và actions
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
      minWidth: 80,
      align: "center" as const,
      sortable: false,
      render: (_: any, row: MappedLeave) => (
        <Checkbox
          checked={isRowSelected(row.id)}
          onChange={(e) => handleSelectRow(row.id, e.target.checked)}
          color="primary"
          onClick={(e) => e.stopPropagation()}
          disabled={!onSelectedRowsChange}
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

    // Cập nhật cột actions
    const updatedColumns = baseColumns.map((column) => {
      if (column.id === "actions") {
        return {
          ...column,
          render: (value: any, row: MappedLeave) => (
            <Box sx={{ display: "flex", gap: 1, justifyContent: "center" }}>
              <Tooltip title="Xem chi tiết">
                <IconButton
                  size="small"
                  color="info"
                  onClick={(e) => {
                    e.stopPropagation();
                    onViewDetail(row);
                  }}
                  sx={{
                    "&:hover": {
                      backgroundColor: "rgba(59, 246, 156, 0.2)",
                    },
                  }}
                >
                  <Visibility fontSize="small" color="success" />
                </IconButton>
              </Tooltip>

              {row.status === "Chờ duyệt" && (
                <Tooltip title="Hủy đơn">
                  <IconButton
                    size="small"
                    color="error"
                    onClick={(e) => {
                      e.stopPropagation();
                      onCancelLeave(row);
                    }}
                    sx={{
                      "&:hover": {
                        backgroundColor: "rgba(239, 68, 68, 0.2)",
                      },
                    }}
                  >
                    <Cancel fontSize="small" />
                  </IconButton>
                </Tooltip>
              )}
            </Box>
          ),
        };
      }
      return column;
    });

    return [selectionColumn, sttColumn, ...updatedColumns];
  }, [
    isAllSelected,
    selectedRows.length,
    onSelectedRowsChange,
    onViewDetail,
    onCancelLeave,
  ]);

  // Thêm STT vào data
  const dataWithSTT = useMemo(() => {
    return data.map((item, index) => ({
      ...item,
      stt: index + 1,
    }));
  }, [data]);

  return (
    <Box
      className="table-container"
      sx={{
        borderRadius: 1,
        overflow: "hidden",
        border: `1px solid ${theme.palette.divider}`,
      }}
    >
      <TableComponent
        columns={enhancedColumns}
        data={dataWithSTT}
        loading={loading}
        onRowClick={onRowClick || onViewDetail}
        style={{ minWidth: "1400px" }}
        sx={{
          "& .MuiTableCell-head": {
            backgroundColor: theme.palette.primary.main,
            color: theme.palette.primary.contrastText,
            fontWeight: 600,
            fontSize: "0.95rem",
            py: 2,
          },
          "& .MuiTableCell-body": {
            py: 2,
            fontSize: "0.9rem",
          },
          "& .MuiTableRow-root:hover": {
            backgroundColor: theme.palette.action.hover,
          },
        }}
      />
    </Box>
  );
};

export default MyLeaveTable;

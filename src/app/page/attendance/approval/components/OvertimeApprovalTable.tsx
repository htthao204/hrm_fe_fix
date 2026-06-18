// components/OvertimeApprovalTable.tsx
import React, { useMemo } from "react";
import {
  Checkbox,
  Chip,
  IconButton,
  Tooltip,
  Box,
  Typography,
} from "@mui/material";
import {
  Check,
  Close,
  Visibility,
  AttachFile,
  Schedule,
} from "@mui/icons-material";
import type { OvertimeRecordFE } from "../../../../../types/overtimeRulesType.ts";
import type { Column } from "../../../../components/table-header";
import TableComponent from "../../../../components/table";
import PaginationComponent from "../../../../components/pagination";
import "./OvertimeApprovalTable.css";

interface OvertimeApprovalTableProps {
  data: OvertimeRecordFE[]; // Đổi từ OvertimeRecord sang OvertimeRecordFE
  page: number;
  pageSize: number;
  total: number;
  onApprove: (record: OvertimeRecordFE) => void; // Đổi type
  onReject: (record: OvertimeRecordFE) => void; // Đổi type
  onViewDetail: (record: OvertimeRecordFE) => void; // Đổi type
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  selectedRows?: string[];
  onSelectedRowsChange?: (selected: string[]) => void;
  sortColumn?: string;
  sortDirection: "asc" | "desc";
  onSort: (columnId: string) => void;
}

export default function OvertimeApprovalTable({
  data,
  page,
  pageSize,
  total,
  onApprove,
  onReject,
  onViewDetail,
  onPageChange,
  onPageSizeChange,
  selectedRows = [],
  onSelectedRowsChange,
  sortColumn,
  sortDirection,
  onSort,
}: OvertimeApprovalTableProps) {
  // XÓA phần transform data vì đã được xử lý trong OvertimeTabContent

  // Thêm STT vào data
  const dataWithSTT = useMemo(() => {
    return data.map((item, index) => ({
      ...item,
      stt: (page - 1) * pageSize + index + 1,
    }));
  }, [data, page, pageSize]);

  // Xử lý chọn tất cả
  const handleSelectAll = (checked: boolean): void => {
    if (onSelectedRowsChange) {
      if (checked) {
        const allIds = dataWithSTT
          .filter((r) => r.status === "pending")
          .map((r) => r.id);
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
  const pendingCount = dataWithSTT.filter((r) => r.status === "pending").length;
  const selectedPendingCount = selectedRows.filter((id) =>
    dataWithSTT.some((r) => r.id === id && r.status === "pending")
  ).length;

  const isAllSelected =
    pendingCount > 0 && selectedPendingCount === pendingCount;
  const isIndeterminate =
    selectedPendingCount > 0 && selectedPendingCount < pendingCount;

  // Kiểm tra xem một hàng có được chọn không
  const isRowSelected = (id: string): boolean => {
    return selectedRows.includes(id);
  };

  // Helper functions
  const getStatusChip = (status: string) => {
    switch (status) {
      case "pending":
        return <Chip label="Chờ duyệt" color="warning" size="small" />;
      case "approved":
        return <Chip label="Đã duyệt" color="success" size="small" />;
      case "rejected":
        return <Chip label="Từ chối" color="error" size="small" />;
      case "completed":
        return <Chip label="Hoàn thành" color="info" size="small" />;
      default:
        return <Chip label={status} size="small" />;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  const formatTime = (time: string) => {
    if (!time) return "—";
    return new Date(`1970-01-01T${time}`).toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDate = (date: string) => {
    if (!date) return "—";
    return new Date(date).toLocaleDateString("vi-VN");
  };

  const enhancedColumns = useMemo(() => {
    const selectionColumn = {
      id: "selection",
      label: (
        <Checkbox
          checked={isAllSelected}
          indeterminate={isIndeterminate}
          onChange={(e) => handleSelectAll(e.target.checked)}
          color="primary"
          disabled={!onSelectedRowsChange || pendingCount === 0}
        />
      ),
      minWidth: 60,
      align: "center" as const,
      sortable: false,
      render: (_: any, row: OvertimeRecordFE) => (
        <Checkbox
          checked={isRowSelected(row.id)}
          onChange={(e) => handleSelectRow(row.id, e.target.checked)}
          disabled={!onSelectedRowsChange || row.status !== "pending"}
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

    const actionColumn = {
      id: "actions",
      label: "Thao tác",
      minWidth: 150,
      align: "center" as const,
      render: (_: any, row: OvertimeRecordFE) => (
        <Box sx={{ display: "flex", gap: 1, justifyContent: "center" }}>
          {/* Icon File đính kèm */}
          {row.attachment && (
            <Tooltip title="File đính kèm">
              <IconButton
                size="small"
                color="info"
                sx={{
                  "&:hover": {
                    backgroundColor: "rgba(59, 130, 246, 0.2)",
                  },
                }}
              >
                <AttachFile fontSize="small" />
              </IconButton>
            </Tooltip>
          )}

          {/* Icon Xem chi tiết */}
          <Tooltip title="Xem chi tiết">
            <IconButton
              size="small"
              color="info"
              onClick={(e) => {
                e.stopPropagation();
                onViewDetail(row); // Truyền trực tiếp row
              }}
              sx={{
                "&:hover": {
                  backgroundColor: "rgba(59, 130, 246, 0.2)",
                },
              }}
            >
              <Visibility fontSize="small" />
            </IconButton>
          </Tooltip>

          {/* Phê duyệt / Từ chối */}
          {row.status === "pending" && (
            <>
              <Tooltip title="Phê duyệt">
                <IconButton
                  size="small"
                  color="success"
                  onClick={(e) => {
                    e.stopPropagation();
                    onApprove(row); // Truyền trực tiếp row
                  }}
                  sx={{
                    "&:hover": {
                      backgroundColor: "rgba(34, 197, 94, 0.2)",
                    },
                  }}
                >
                  <Check fontSize="small" />
                </IconButton>
              </Tooltip>

              <Tooltip title="Từ chối">
                <IconButton
                  size="small"
                  color="error"
                  onClick={(e) => {
                    e.stopPropagation();
                    onReject(row); // Truyền trực tiếp row
                  }}
                  sx={{
                    "&:hover": {
                      backgroundColor: "rgba(239, 68, 68, 0.2)",
                    },
                  }}
                >
                  <Close fontSize="small" />
                </IconButton>
              </Tooltip>
            </>
          )}
        </Box>
      ),
    };

    // Các columns cơ bản
    const baseColumns: Column[] = [
      {
        id: "employeeCode",
        label: "Mã NV",
        minWidth: 100,
        sortable: true,
        render: (value: any, row: OvertimeRecordFE) => (
          <Typography variant="body2" fontWeight={500}>
            {row.employeeCode}
          </Typography>
        ),
      },
      {
        id: "employeeName",
        label: "Tên nhân viên",
        minWidth: 150,
        sortable: true,
        render: (value: any, row: OvertimeRecordFE) => (
          <Box>
            <Typography variant="body2" fontWeight={500}>
              {row.employeeName}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {row.position}
            </Typography>
          </Box>
        ),
      },
      {
        id: "department",
        label: "Phòng ban",
        minWidth: 120,
        sortable: true,
        render: (value: any) => (
          <Typography variant="body2">{value || "—"}</Typography>
        ),
      },
      {
        id: "overtimeDate",
        label: "Ngày làm thêm",
        minWidth: 120,
        sortable: true,
        render: (value: string) => formatDate(value),
      },
      {
        id: "timeRange",
        label: "Thời gian",
        minWidth: 130,
        render: (value: any, row: OvertimeRecordFE) => (
          <Box>
            <Typography variant="body2">
              {formatTime(row.startTime)} - {formatTime(row.endTime)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {row.shiftName}
            </Typography>
          </Box>
        ),
      },
      {
        id: "totalHours",
        label: "Số giờ",
        minWidth: 80,
        align: "center" as const,
        sortable: true,
        render: (value: number) => (
          <Chip
            label={`${value}h`}
            size="small"
            color="primary"
            variant="outlined"
          />
        ),
      },
      {
        id: "multiplier",
        label: "Hệ số",
        minWidth: 80,
        align: "center" as const,
        sortable: true,
        render: (value: number) => (
          <Typography variant="body2" fontWeight={500}>
            {value}x
          </Typography>
        ),
      },
      {
        id: "calculatedAmount",
        label: "Thành tiền",
        minWidth: 120,
        align: "right" as const,
        sortable: true,
        render: (value: number, row: OvertimeRecordFE) => (
          <Box>
            <Typography variant="body2" fontWeight={500} color="success.main">
              {formatCurrency(value)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {formatCurrency(row.hourlyRate)}/h
            </Typography>
          </Box>
        ),
      },
      {
        id: "reason",
        label: "Lý do",
        minWidth: 200,
        render: (value: string, row: OvertimeRecordFE) => (
          <Tooltip title={value}>
            <Box>
              <Typography
                variant="body2"
                sx={{
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  lineHeight: 1.4,
                }}
              >
                {value}
              </Typography>
              {row.projectCode && (
                <Typography variant="caption" color="primary">
                  Dự án: {row.projectCode}
                </Typography>
              )}
            </Box>
          </Tooltip>
        ),
      },
      {
        id: "status",
        label: "Trạng thái",
        minWidth: 120,
        sortable: true,
        render: (value: string, row: OvertimeRecordFE) => (
          <Box>
            {getStatusChip(value)}
            {row.approverName && (
              <Typography
                variant="caption"
                display="block"
                color="text.secondary"
              >
                {row.approverName}
              </Typography>
            )}
          </Box>
        ),
      },
    ];

    return [selectionColumn, sttColumn, ...baseColumns, actionColumn];
  }, [
    isAllSelected,
    isIndeterminate,
    selectedRows.length,
    onSelectedRowsChange,
    pendingCount,
    onViewDetail,
    onApprove,
    onReject,
  ]);

  // Hiển thị trạng thái empty khi không có dữ liệu
  if (data.length === 0) {
    return (
      <Box className="approval-table-wrapper">
        <Box className="approval-table-empty">
          <Schedule className="empty-icon" />
          <Typography variant="h6" className="empty-title">
            Không có dữ liệu làm thêm giờ
          </Typography>
          <Typography variant="body2" className="empty-subtitle">
            Chưa có yêu cầu làm thêm giờ nào được ghi nhận
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box className="approval-table-wrapper">
      {/* Table Container */}
      <Box className="approval-table-container">
        <TableComponent
          columns={enhancedColumns}
          data={dataWithSTT}
          sortColumn={sortColumn}
          sortDirection={sortDirection}
          onSort={onSort}
          onRowClick={(row) => {
            onViewDetail(row); // Truyền trực tiếp row
          }}
          style={{ minWidth: "1400px", minHeight: "520px" }}
          emptyMessage="Không có dữ liệu làm thêm giờ"
        />
      </Box>

      {/* Pagination */}
      <Box className="approval-table-pagination">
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

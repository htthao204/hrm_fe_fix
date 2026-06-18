// components/AdjustmentApprovalTable.tsx
import React, { useMemo, useState } from "react";
import {
  Box,
  IconButton,
  Chip,
  Tooltip,
  Typography,
  Checkbox,
  CircularProgress,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Alert,
  Snackbar,
  Paper,
  Stack,
  Divider,
} from "@mui/material";
import {
  Check,
  Close,
  Visibility,
  Edit,
  Delete,
  AccessTime,
  Analytics,
  Save,
  Cancel,
  Person,
  CalendarToday,
  Schedule,
  Description,
  Business,
} from "@mui/icons-material";
import type { AdjustmentRecord } from "../../../../../types/attendanceAdjustmentTypes";
import TableComponent from "../../../../components/table";
import type { Column } from "../../../../components/table-header";
import EnhancedPagination from "../../../../components/EnhancedPagination";
import "./AdjustmentApprovalTable.css";

// Types for dialogs
type AdjustmentDialogType = "view" | "edit" | "delete";

interface AdjustmentApprovalTableProps {
  data: AdjustmentRecord[];
  page: number;
  pageSize: number;
  total: number;
  selectedRows?: string[];
  onSelectedRowsChange: (selected: string[]) => void;
  onApprove: (record: AdjustmentRecord) => void;
  onReject: (record: AdjustmentRecord) => void;
  onViewDetail?: (record: AdjustmentRecord) => void;
  onViewImpact?: (record: AdjustmentRecord) => void;
  onEdit?: (record: AdjustmentRecord) => Promise<void> | void;
  onDelete?: (record: AdjustmentRecord) => Promise<void> | void;
  showActions?: boolean;
  onPageChange?: (page: number, pageSize?: number) => void;
  onPageSizeChange?: (size: number) => void;
  sortColumn?: string;
  sortDirection?: "asc" | "desc";
  onSort?: (columnId: string) => void;
  approvingId?: number | null;
  rejectingId?: number | null;
  onBulkApprove?: (ids: number[]) => void;
  onBulkReject?: (ids: number[], reason?: string) => void;
}

export default function AdjustmentApprovalTable({
  data,
  page,
  pageSize,
  total,
  selectedRows = [],
  onSelectedRowsChange,
  onApprove,
  onReject,
  onViewDetail,
  onViewImpact,
  onEdit,
  onDelete,
  showActions = true,
  onPageChange,
  onPageSizeChange,
  sortColumn,
  sortDirection = "asc",
  onSort,
  approvingId,
  rejectingId,
  onBulkApprove,
  onBulkReject,
}: AdjustmentApprovalTableProps) {
  // State for dialogs
  const [dialogOpen, setDialogOpen] = useState<boolean>(false);
  const [dialogType, setDialogType] = useState<AdjustmentDialogType>("view");
  const [selectedRecord, setSelectedRecord] = useState<AdjustmentRecord | null>(
    null
  );
  const [editFormData, setEditFormData] = useState<any>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState<boolean>(false);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error" | "info" | "warning";
  }>({
    open: false,
    message: "",
    severity: "info",
  });

  // Loading states
  const [loading, setLoading] = useState<boolean>(false);

  // Thêm STT theo phân trang
  const dataWithSTT = useMemo(() => {
    return data.map((item, index) => ({
      ...item,
      stt: (page - 1) * pageSize + index + 1,
    }));
  }, [data, page, pageSize]);

  const displayData = dataWithSTT.length > 0 ? dataWithSTT : [];

  // Format ngày
  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });

  const formatDateTime = (date: string) =>
    new Date(date).toLocaleString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  // Xử lý selection
  const pendingRecords = displayData.filter((r) => r.status === "pending");
  const selectedPendingCount = selectedRows.filter((id) =>
    displayData.some((r) => r.id === id && r.status === "pending")
  ).length;

  const isAllSelected =
    pendingRecords.length > 0 && selectedPendingCount === pendingRecords.length;

  const isIndeterminate =
    selectedPendingCount > 0 && selectedPendingCount < pendingRecords.length;

  const safeSelectedRows = Array.isArray(selectedRows) ? selectedRows : [];

  const isRowSelected = (id: string) => safeSelectedRows.includes(id);

  // Xử lý chọn tất cả (chỉ pending)
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const ids = pendingRecords.map((r) => r.id);
      onSelectedRowsChange(ids);
    } else {
      onSelectedRowsChange([]);
    }
  };

  const handleSelectRow = (id: string, checked: boolean) => {
    if (checked) {
      onSelectedRowsChange([...safeSelectedRows, id]);
    } else {
      onSelectedRowsChange(safeSelectedRows.filter((x) => x !== id));
    }
  };

  // 🟪 Xử lý thay đổi trang
  const handleEnhancedPageChange = (newPage: number, newPageSize?: number) => {
    if (onPageChange) {
      onPageChange(newPage, newPageSize);
    }
  };

  // 🟪 Xử lý thay đổi kích thước trang
  const handleShowSizeChange = (current: number, size: number) => {
    if (onPageSizeChange) {
      onPageSizeChange(size);
    }
  };

  // Xử lý phê duyệt hàng loạt
  const handleBulkApprove = () => {
    const ids = safeSelectedRows
      .map((id) => parseInt(id))
      .filter((id) => !isNaN(id));
    if (onBulkApprove && ids.length > 0) {
      onBulkApprove(ids);
    }
  };

  // Xử lý từ chối hàng loạt
  const handleBulkReject = () => {
    const ids = safeSelectedRows
      .map((id) => parseInt(id))
      .filter((id) => !isNaN(id));
    if (onBulkReject && ids.length > 0) {
      const reason = window.prompt(
        `Nhập lý do từ chối ${ids.length} điều chỉnh:`
      );
      if (reason !== null) {
        onBulkReject(ids, reason);
      }
    }
  };

  // 🟪 Xử lý mở dialog
  const handleOpenDialog = (
    type: AdjustmentDialogType,
    record: AdjustmentRecord
  ) => {
    setSelectedRecord(record);
    setDialogType(type);

    if (type === "edit") {
      setEditFormData({
        adjustmentDate: record.adjustmentDate,
        originalHours: record.originalHours,
        adjustedHours: record.adjustedHours,
        adjustmentType: record.adjustmentType,
        reason: record.reason,
      });
    }

    setDialogOpen(true);
  };

  // 🟪 Xử lý đóng dialog
  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedRecord(null);
    setEditFormData(null);
  };

  // 🟪 Xử lý xác nhận xóa
  const handleDeleteClick = (record: AdjustmentRecord) => {
    setSelectedRecord(record);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedRecord) return;

    try {
      setLoading(true);
      if (onDelete) {
        await onDelete(selectedRecord);
      }
      setSnackbar({
        open: true,
        message: "Đã xóa điều chỉnh thành công!",
        severity: "success",
      });
    } catch (error) {
      setSnackbar({
        open: true,
        message: "Lỗi khi xóa điều chỉnh!",
        severity: "error",
      });
    } finally {
      setLoading(false);
      setDeleteConfirmOpen(false);
      setSelectedRecord(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteConfirmOpen(false);
    setSelectedRecord(null);
  };

  // 🟪 Xử lý lưu chỉnh sửa
  const handleSaveEdit = async () => {
    if (!selectedRecord || !editFormData) return;

    try {
      setLoading(true);

      // Validate data
      if (editFormData.adjustedHours < 0 || editFormData.adjustedHours > 24) {
        setSnackbar({
          open: true,
          message: "Số giờ điều chỉnh phải từ 0-24",
          severity: "error",
        });
        return;
      }

      const updatedRecord = {
        ...selectedRecord,
        ...editFormData,
      };

      if (onEdit) {
        await onEdit(updatedRecord);
      }

      setSnackbar({
        open: true,
        message: "Cập nhật điều chỉnh thành công!",
        severity: "success",
      });
      handleCloseDialog();
    } catch (error) {
      setSnackbar({
        open: true,
        message: "Lỗi khi cập nhật điều chỉnh!",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  // 🟪 Xử lý thay đổi form chỉnh sửa
  const handleEditFormChange = (field: string, value: any) => {
    setEditFormData((prev: any) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Helper functions
  const getTypeLabel = (type: string) => {
    const map: Record<string, string> = {
      missing_checkin: "Thiếu checkin",
      missing_checkout: "Thiếu checkout",
      time_correction: "Điều chỉnh giờ",
      manual_entry: "Nhập tay",
      overtime: "Làm thêm giờ",
      leave: "Nghỉ phép",
      business_trip: "Công tác",
    };
    return map[type] || type;
  };

  const getTypeOptions = () => [
    { value: "missing_checkin", label: "Thiếu checkin" },
    { value: "missing_checkout", label: "Thiếu checkout" },
    { value: "time_correction", label: "Điều chỉnh giờ" },
    { value: "manual_entry", label: "Nhập tay" },
    { value: "overtime", label: "Làm thêm giờ" },
    { value: "leave", label: "Nghỉ phép" },
    { value: "business_trip", label: "Công tác" },
  ];

  const getStatusChip = (status: string) => {
    const map: Record<string, any> = {
      pending: { label: "Chờ duyệt", color: "warning" },
      approved: { label: "Đã duyệt", color: "success" },
      rejected: { label: "Từ chối", color: "error" },
      draft: { label: "Bản nháp", color: "default" },
    };
    const info = map[status] || { label: status, color: "default" };
    return <Chip label={info.label} color={info.color} size="small" />;
  };

  const getDiffChip = (orig: number, adj: number) => {
    const diff = adj - orig;
    const label = diff > 0 ? `+${diff}h` : `${diff}h`;
    const color = diff > 0 ? "success" : diff < 0 ? "error" : "default";
    return <Chip label={label} color={color} size="small" variant="filled" />;
  };

  // Render View Dialog
  const renderViewDialog = () => {
    if (!selectedRecord) return null;

    const hoursDiff =
      selectedRecord.adjustedHours - selectedRecord.originalHours;
    const diffLabel = hoursDiff > 0 ? `+${hoursDiff}h` : `${hoursDiff}h`;
    const diffColor =
      hoursDiff > 0
        ? "success.main"
        : hoursDiff < 0
        ? "error.main"
        : "text.secondary";

    return (
      <>
        <DialogTitle>
          <Stack direction="row" alignItems="center" spacing={2}>
            <Visibility color="primary" />
            <Typography variant="h6">Chi tiết điều chỉnh</Typography>
            {getStatusChip(selectedRecord.status)}
          </Stack>
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={3}>
            {/* Thông tin chung */}
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography
                variant="subtitle2"
                color="text.secondary"
                gutterBottom
              >
                THÔNG TIN CHUNG
              </Typography>
              <Stack spacing={2}>
                <Stack direction="row" spacing={3}>
                  <Stack spacing={1} flex={1}>
                    <Typography variant="caption" color="text.secondary">
                      Mã yêu cầu
                    </Typography>
                    <Typography variant="body1" fontWeight={500}>
                      #{selectedRecord.id}
                    </Typography>
                  </Stack>
                  <Stack spacing={1} flex={1}>
                    <Typography variant="caption" color="text.secondary">
                      Ngày tạo
                    </Typography>
                    <Typography variant="body1">
                      {formatDateTime(selectedRecord.createdAt)}
                    </Typography>
                  </Stack>
                </Stack>
              </Stack>
            </Paper>

            {/* Thông tin nhân viên */}
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography
                variant="subtitle2"
                color="text.secondary"
                gutterBottom
              >
                THÔNG TIN NHÂN VIÊN
              </Typography>
              <Stack spacing={2}>
                <Stack direction="row" spacing={3}>
                  <Stack spacing={1} flex={1}>
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Person fontSize="small" color="action" />
                      <Typography variant="caption" color="text.secondary">
                        Nhân viên
                      </Typography>
                    </Stack>
                    <Typography variant="body1" fontWeight={500}>
                      {selectedRecord.employee?.fullName ||
                        `NV${selectedRecord.employeeId}`}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Mã: {selectedRecord.employee?.employeeCode || "N/A"}
                    </Typography>
                  </Stack>
                  <Stack spacing={1} flex={1}>
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Business fontSize="small" color="action" />
                      <Typography variant="caption" color="text.secondary">
                        Phòng ban
                      </Typography>
                    </Stack>
                    <Typography variant="body1">
                      {selectedRecord.employee?.department || "—"}
                    </Typography>
                  </Stack>
                </Stack>
              </Stack>
            </Paper>

            {/* Chi tiết điều chỉnh */}
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography
                variant="subtitle2"
                color="text.secondary"
                gutterBottom
              >
                CHI TIẾT ĐIỀU CHỈNH
              </Typography>
              <Stack spacing={2}>
                <Stack direction="row" spacing={3}>
                  <Stack spacing={1} flex={1}>
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <CalendarToday fontSize="small" color="action" />
                      <Typography variant="caption" color="text.secondary">
                        Ngày điều chỉnh
                      </Typography>
                    </Stack>
                    <Typography variant="body1" fontWeight={500}>
                      {formatDate(selectedRecord.adjustmentDate)}
                    </Typography>
                  </Stack>
                  <Stack spacing={1} flex={1}>
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Schedule fontSize="small" color="action" />
                      <Typography variant="caption" color="text.secondary">
                        Loại điều chỉnh
                      </Typography>
                    </Stack>
                    <Chip
                      label={getTypeLabel(selectedRecord.adjustmentType)}
                      size="small"
                      color="primary"
                      variant="outlined"
                    />
                  </Stack>
                </Stack>

                <Divider />

                {/* Giờ làm */}
                <Box>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    gutterBottom
                  >
                    GIỜ LÀM VIỆC
                  </Typography>
                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={3}
                    sx={{ mt: 1 }}
                  >
                    <Stack alignItems="center" spacing={1}>
                      <Typography variant="body2" color="text.secondary">
                        Giờ gốc
                      </Typography>
                      <Typography variant="h6" color="text.primary">
                        {selectedRecord.originalHours}h
                      </Typography>
                    </Stack>
                    <Typography variant="h6" color="text.secondary">
                      →
                    </Typography>
                    <Stack alignItems="center" spacing={1}>
                      <Typography variant="body2" color="text.secondary">
                        Giờ điều chỉnh
                      </Typography>
                      <Typography variant="h6" color="primary.main">
                        {selectedRecord.adjustedHours}h
                      </Typography>
                    </Stack>
                    <Stack alignItems="center" spacing={1}>
                      <Typography variant="body2" color="text.secondary">
                        Chênh lệch
                      </Typography>
                      <Typography variant="h6" sx={{ color: diffColor }}>
                        {diffLabel}
                      </Typography>
                    </Stack>
                  </Stack>
                </Box>

                <Divider />

                {/* Lý do */}
                <Stack spacing={1}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Description fontSize="small" color="action" />
                    <Typography variant="caption" color="text.secondary">
                      Lý do điều chỉnh
                    </Typography>
                  </Stack>
                  <Paper
                    variant="outlined"
                    sx={{ p: 2, bgcolor: "background.default" }}
                  >
                    <Typography variant="body1">
                      {selectedRecord.reason || "—"}
                    </Typography>
                  </Paper>
                </Stack>
              </Stack>
            </Paper>

            {/* Thông tin người yêu cầu */}
            {selectedRecord.requestedBy && (
              <Paper variant="outlined" sx={{ p: 2 }}>
                <Typography
                  variant="subtitle2"
                  color="text.secondary"
                  gutterBottom
                >
                  THÔNG TIN NGƯỜI YÊU CẦU
                </Typography>
                <Stack spacing={1}>
                  <Typography variant="body1">
                    {selectedRecord.requestedBy.fullName ||
                      `User ${selectedRecord.requestedBy.id}`}
                  </Typography>
                  {selectedRecord.createdAt && (
                    <Typography variant="caption" color="text.secondary">
                      Yêu cầu lúc: {formatDateTime(selectedRecord.createdAt)}
                    </Typography>
                  )}
                </Stack>
              </Paper>
            )}

            {/* Thông tin phê duyệt (nếu có) */}
            {selectedRecord.status !== "pending" &&
              selectedRecord.approvedBy && (
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography
                    variant="subtitle2"
                    color="text.secondary"
                    gutterBottom
                  >
                    THÔNG TIN PHÊ DUYỆT
                  </Typography>
                  <Stack spacing={2}>
                    <Stack direction="row" spacing={3}>
                      <Stack spacing={1} flex={1}>
                        <Typography variant="caption" color="text.secondary">
                          Người phê duyệt
                        </Typography>
                        <Typography variant="body1">
                          {selectedRecord.approvedBy.fullName ||
                            `User ${selectedRecord.approvedBy.id}`}
                        </Typography>
                      </Stack>
                      <Stack spacing={1} flex={1}>
                        <Typography variant="caption" color="text.secondary">
                          Thời gian
                        </Typography>
                        <Typography variant="body1">
                          {selectedRecord.approvedAt
                            ? formatDateTime(selectedRecord.approvedAt)
                            : "—"}
                        </Typography>
                      </Stack>
                    </Stack>
                  </Stack>
                </Paper>
              )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog} color="primary">
            Đóng
          </Button>
          {selectedRecord.status === "pending" && (
            <>
              <Button
                onClick={() => {
                  handleCloseDialog();
                  onReject(selectedRecord);
                }}
                color="error"
                startIcon={<Close />}
              >
                Từ chối
              </Button>
              <Button
                onClick={() => {
                  handleCloseDialog();
                  onApprove(selectedRecord);
                }}
                color="success"
                variant="contained"
                startIcon={<Check />}
              >
                Phê duyệt
              </Button>
            </>
          )}
        </DialogActions>
      </>
    );
  };

  // Render Edit Dialog
  const renderEditDialog = () => {
    if (!selectedRecord || !editFormData) return null;

    return (
      <>
        <DialogTitle>
          <Stack direction="row" alignItems="center" spacing={2}>
            <Edit color="primary" />
            <Typography variant="h6">Chỉnh sửa điều chỉnh</Typography>
          </Stack>
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={3} sx={{ pt: 1 }}>
            {/* Thông tin nhân viên (readonly) */}
            <Paper variant="outlined" sx={{ p: 2, bgcolor: "action.hover" }}>
              <Typography variant="caption" color="text.secondary" gutterBottom>
                NHÂN VIÊN
              </Typography>
              <Typography variant="body1" fontWeight={500}>
                {selectedRecord.employee?.fullName ||
                  `NV${selectedRecord.employeeId}`}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {selectedRecord.employee?.department || "—"}
              </Typography>
            </Paper>

            {/* Form chỉnh sửa */}
            <Stack spacing={2}>
              <TextField
                label="Ngày điều chỉnh"
                type="date"
                value={editFormData.adjustmentDate}
                onChange={(e) =>
                  handleEditFormChange("adjustmentDate", e.target.value)
                }
                InputLabelProps={{ shrink: true }}
                fullWidth
              />

              <Stack direction="row" spacing={2}>
                <TextField
                  label="Giờ gốc"
                  type="number"
                  value={editFormData.originalHours}
                  onChange={(e) =>
                    handleEditFormChange(
                      "originalHours",
                      parseFloat(e.target.value)
                    )
                  }
                  InputProps={{ inputProps: { min: 0, max: 24, step: 0.5 } }}
                  fullWidth
                />
                <TextField
                  label="Giờ điều chỉnh"
                  type="number"
                  value={editFormData.adjustedHours}
                  onChange={(e) =>
                    handleEditFormChange(
                      "adjustedHours",
                      parseFloat(e.target.value)
                    )
                  }
                  InputProps={{ inputProps: { min: 0, max: 24, step: 0.5 } }}
                  fullWidth
                />
              </Stack>

              <TextField
                select
                label="Loại điều chỉnh"
                value={editFormData.adjustmentType}
                onChange={(e) =>
                  handleEditFormChange("adjustmentType", e.target.value)
                }
                fullWidth
              >
                {getTypeOptions().map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                label="Lý do"
                multiline
                rows={4}
                value={editFormData.reason}
                onChange={(e) => handleEditFormChange("reason", e.target.value)}
                fullWidth
                placeholder="Nhập lý do điều chỉnh..."
              />
            </Stack>

            {/* Preview */}
            {editFormData.originalHours !== undefined &&
              editFormData.adjustedHours !== undefined && (
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    gutterBottom
                  >
                    XEM TRƯỚC THAY ĐỔI
                  </Typography>
                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={3}
                    sx={{ mt: 1 }}
                  >
                    <Stack alignItems="center">
                      <Typography variant="body2">Giờ gốc</Typography>
                      <Typography variant="h6">
                        {editFormData.originalHours}h
                      </Typography>
                    </Stack>
                    <Typography variant="h6">→</Typography>
                    <Stack alignItems="center">
                      <Typography variant="body2">Giờ điều chỉnh</Typography>
                      <Typography variant="h6" color="primary">
                        {editFormData.adjustedHours}h
                      </Typography>
                    </Stack>
                    <Stack alignItems="center">
                      <Typography variant="body2">Chênh lệch</Typography>
                      <Typography
                        variant="h6"
                        color={
                          editFormData.adjustedHours -
                            editFormData.originalHours >
                          0
                            ? "success.main"
                            : "error.main"
                        }
                      >
                        {editFormData.adjustedHours -
                          editFormData.originalHours >
                        0
                          ? "+"
                          : ""}
                        {(
                          editFormData.adjustedHours -
                          editFormData.originalHours
                        ).toFixed(1)}
                        h
                      </Typography>
                    </Stack>
                  </Stack>
                </Paper>
              )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleCloseDialog}
            color="inherit"
            startIcon={<Cancel />}
          >
            Hủy
          </Button>
          <Button
            onClick={handleSaveEdit}
            color="primary"
            variant="contained"
            startIcon={<Save />}
            disabled={loading}
          >
            {loading ? <CircularProgress size={24} /> : "Lưu thay đổi"}
          </Button>
        </DialogActions>
      </>
    );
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
          disabled={pendingRecords.length === 0}
        />
      ),
      minWidth: 60,
      align: "center" as const,
      sortable: false,
      render: (_: any, row: AdjustmentRecord) => (
        <Checkbox
          checked={isRowSelected(row.id)}
          onChange={(e) =>
            row.status === "pending" &&
            handleSelectRow(row.id, e.target.checked)
          }
          disabled={row.status !== "pending"}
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
      minWidth: 220,
      align: "center" as const,
      render: (_: any, row: AdjustmentRecord) => (
        <Box sx={{ display: "flex", gap: 1, justifyContent: "center" }}>
          {/* Xem chi tiết */}
          <Tooltip title="Xem chi tiết">
            <IconButton
              size="small"
              color="info"
              onClick={(e) => {
                e.stopPropagation();
                handleOpenDialog("view", row);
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

          {/* Xem ảnh hưởng */}
          {onViewImpact && row.status === "pending" && (
            <Tooltip title="Xem ảnh hưởng">
              <IconButton
                size="small"
                color="secondary"
                onClick={(e) => {
                  e.stopPropagation();
                  onViewImpact(row);
                }}
                sx={{
                  "&:hover": {
                    backgroundColor: "rgba(168, 85, 247, 0.2)",
                  },
                }}
              >
                <Analytics fontSize="small" />
              </IconButton>
            </Tooltip>
          )}

          {/* Chỉnh sửa */}
          {row.status === "pending" && (
            <Tooltip title="Chỉnh sửa">
              <IconButton
                size="small"
                color="warning"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenDialog("edit", row);
                }}
                sx={{
                  "&:hover": {
                    backgroundColor: "rgba(245, 158, 11, 0.2)",
                  },
                }}
              >
                <Edit fontSize="small" />
              </IconButton>
            </Tooltip>
          )}

          {/* Xóa */}
          {row.status === "pending" && (
            <Tooltip title="Xóa">
              <IconButton
                size="small"
                color="error"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteClick(row);
                }}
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

          {/* Phê duyệt / Từ chối */}
          {row.status === "pending" && (
            <>
              <Tooltip title="Phê duyệt">
                <IconButton
                  size="small"
                  color="success"
                  onClick={(e) => {
                    e.stopPropagation();
                    onApprove(row);
                  }}
                  disabled={approvingId === parseInt(row.id)}
                  sx={{
                    "&:hover": {
                      backgroundColor: "rgba(34, 197, 94, 0.2)",
                    },
                  }}
                >
                  {approvingId === parseInt(row.id) ? (
                    <CircularProgress size={20} />
                  ) : (
                    <Check fontSize="small" />
                  )}
                </IconButton>
              </Tooltip>

              <Tooltip title="Từ chối">
                <IconButton
                  size="small"
                  color="error"
                  onClick={(e) => {
                    e.stopPropagation();
                    onReject(row);
                  }}
                  disabled={rejectingId === parseInt(row.id)}
                  sx={{
                    "&:hover": {
                      backgroundColor: "rgba(239, 68, 68, 0.2)",
                    },
                  }}
                >
                  {rejectingId === parseInt(row.id) ? (
                    <CircularProgress size={20} />
                  ) : (
                    <Close fontSize="small" />
                  )}
                </IconButton>
              </Tooltip>
            </>
          )}
        </Box>
      ),
    };

    const baseColumns: Column[] = [
      {
        id: "employeeCode",
        label: "Mã NV",
        minWidth: 100,
        sortable: true,
        render: (value: any, row: AdjustmentRecord) => (
          <Typography variant="body2" fontWeight={500}>
            {row.employee?.employeeCode || `NV${row.employeeId}`}
          </Typography>
        ),
      },
      {
        id: "employeeName",
        label: "Tên nhân viên",
        minWidth: 150,
        sortable: true,
        render: (value: any, row: AdjustmentRecord) => (
          <Box>
            <Typography variant="body2" fontWeight={500}>
              {row.employee?.fullName || `Nhân viên ${row.employeeId}`}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              ID: {row.employeeId}
            </Typography>
          </Box>
        ),
      },
      {
        id: "department",
        label: "Phòng ban",
        minWidth: 120,
        sortable: true,
        render: (value: any, row: AdjustmentRecord) => (
          <Typography variant="body2">
            {row.employee?.department || "—"}
          </Typography>
        ),
      },
      {
        id: "adjustmentDate",
        label: "Ngày điều chỉnh",
        minWidth: 120,
        sortable: true,
        render: (value: string, row: AdjustmentRecord) =>
          formatDate(row.adjustmentDate),
      },
      {
        id: "adjustmentType",
        label: "Loại điều chỉnh",
        minWidth: 140,
        sortable: true,
        render: (value: any, row: AdjustmentRecord) => (
          <Chip
            label={getTypeLabel(row.adjustmentType)}
            size="small"
            variant="outlined"
            color="primary"
          />
        ),
      },
      {
        id: "hoursComparison",
        label: "Giờ làm",
        minWidth: 150,
        render: (value: any, row: AdjustmentRecord) => (
          <Box sx={{ textAlign: "center" }}>
            <Box
              sx={{
                display: "flex",
                gap: 1,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Typography variant="body2" color="text.secondary">
                {row.originalHours}h
              </Typography>
              <Typography variant="body2" color="text.secondary">
                →
              </Typography>
              <Typography variant="body2" fontWeight={600} color="primary">
                {row.adjustedHours}h
              </Typography>
            </Box>
            {getDiffChip(row.originalHours, row.adjustedHours)}
          </Box>
        ),
      },
      {
        id: "reason",
        label: "Lý do",
        minWidth: 200,
        render: (value: any, row: AdjustmentRecord) => (
          <Tooltip title={row.reason}>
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
              {row.reason || "—"}
            </Typography>
          </Tooltip>
        ),
      },
      {
        id: "requesterName",
        label: "Người yêu cầu",
        minWidth: 140,
        sortable: true,
        render: (value: any, row: AdjustmentRecord) => (
          <Typography variant="body2">
            {row.requestedBy?.fullName || `User ${row.requestedBy?.id}` || "—"}
          </Typography>
        ),
      },
      {
        id: "status",
        label: "Trạng thái",
        minWidth: 120,
        sortable: true,
        render: (value: any, row: AdjustmentRecord) =>
          getStatusChip(row.status),
      },
    ];

    return showActions
      ? [selectionColumn, sttColumn, ...baseColumns, actionColumn]
      : [sttColumn, ...baseColumns];
  }, [
    isAllSelected,
    isIndeterminate,
    pendingRecords.length,
    onViewDetail,
    onViewImpact,
    onApprove,
    onReject,
    showActions,
    approvingId,
    rejectingId,
  ]);

  // Empty state
  if (data.length === 0) {
    return (
      <Box className="approval-table-wrapper">
        <Box className="approval-table-empty">
          <AccessTime className="empty-icon" />
          <Typography variant="h6" className="empty-title">
            Không có yêu cầu điều chỉnh
          </Typography>
          <Typography variant="body2" className="empty-subtitle">
            Chưa có yêu cầu điều chỉnh nào được ghi nhận
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <>
      <Box className="approval-table-wrapper">
        {/* Table Container */}
        <Box className="approval-table-container">
          <TableComponent
            columns={enhancedColumns}
            data={displayData}
            sortColumn={sortColumn}
            sortDirection={sortDirection}
            onSort={onSort}
            onRowClick={(row) => handleOpenDialog("view", row)}
            style={{ minWidth: "1200px", minHeight: "520px" }}
            emptyMessage="Không có yêu cầu điều chỉnh nào"
          />
        </Box>

        {/* Pagination */}
        {onPageChange && (
          <Box
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              pr: 2,
              borderColor: "divider",
            }}
          >
            <EnhancedPagination
              current={page}
              pageSize={pageSize}
              total={total}
              onPageChange={handleEnhancedPageChange}
              onShowSizeChange={handleShowSizeChange}
              theme="default"
            />
          </Box>
        )}
      </Box>

      {/* View/Edit Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
      >
        {dialogType === "view" && renderViewDialog()}
        {dialogType === "edit" && renderEditDialog()}
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteConfirmOpen}
        onClose={handleDeleteCancel}
        maxWidth="sm"
      >
        <DialogTitle>Xác nhận xóa</DialogTitle>
        <DialogContent>
          {selectedRecord && (
            <Stack spacing={2}>
              <Alert severity="warning">
                Bạn có chắc chắn muốn xóa điều chỉnh này?
              </Alert>
              <Paper variant="outlined" sx={{ p: 2 }}>
                <Typography variant="body2">
                  <strong>Nhân viên:</strong>{" "}
                  {selectedRecord.employee?.fullName}
                </Typography>
                <Typography variant="body2">
                  <strong>Ngày:</strong>{" "}
                  {formatDate(selectedRecord.adjustmentDate)}
                </Typography>
                <Typography variant="body2">
                  <strong>Giờ:</strong> {selectedRecord.originalHours}h →{" "}
                  {selectedRecord.adjustedHours}h
                </Typography>
                <Typography variant="body2">
                  <strong>Lý do:</strong> {selectedRecord.reason}
                </Typography>
              </Paper>
              <Typography variant="caption" color="text.secondary">
                Hành động này không thể hoàn tác.
              </Typography>
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteCancel} color="inherit">
            Hủy
          </Button>
          <Button
            onClick={handleDeleteConfirm}
            color="error"
            variant="contained"
            disabled={loading}
            startIcon={<Delete />}
          >
            {loading ? <CircularProgress size={24} /> : "Xóa"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}

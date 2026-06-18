// src/pages/employee/MissingAttendancePage.tsx
import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  TextField,
  Button,
  Alert,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  IconButton,
  Tooltip,
  Stack,
  Divider,
} from "@mui/material";
import {
  WarningAmber,
  Add,
  Cancel,
  CheckCircle,
  Refresh,
  Download,
  Visibility,
  Schedule,
  Person,
  Note,
  CalendarToday,
  AccessTime,
} from "@mui/icons-material";
import { useAuth } from "../../../../contexts/AuthContext";
import PageToolbar from "../../../../components/PageToolbar";
import {
  getAllPaging,
  createAdjustment,
} from "../../../../../api/attendanceAdjustmentApi";
import "./MissingAttendancePage.css";
import type { AttendanceAdjustmentResponse } from "../../../../../types/attendanceAdjustmentTypes";

interface MissingAttendanceRequest {
  id: string;
  date: string;
  checkInTime?: string;
  checkOutTime?: string;
  reason: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  reviewedBy?: string;
  reviewNote?: string;
}

const MissingAttendancePage: React.FC = () => {
  const { employee } = useAuth();
  const [requests, setRequests] = useState<MissingAttendanceRequest[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [openDetailDialog, setOpenDetailDialog] = useState(false);
  const [selectedRequest, setSelectedRequest] =
    useState<MissingAttendanceRequest | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    date: "",
    type: "both", // 'checkin', 'checkout', 'both'
    checkInTime: "",
    checkOutTime: "",
    reason: "",
  });

  const statusColors = {
    pending: "warning",
    approved: "success",
    rejected: "error",
  };

  const statusLabels = {
    pending: "Chờ duyệt",
    approved: "Đã duyệt",
    rejected: "Từ chối",
  };

  const typeOptions = [
    { value: "both", label: "Quên cả check-in và check-out" },
    { value: "checkin", label: "Chỉ quên check-in" },
    { value: "checkout", label: "Chỉ quên check-out" },
  ];

  // Map adjustment type từ frontend sang backend
  const mapAdjustmentType = (
    type: string
  ):
    | "missing_checkin"
    | "missing_checkout"
    | "time_correction"
    | "manual_entry" => {
    switch (type) {
      case "checkin":
        return "missing_checkin";
      case "checkout":
        return "missing_checkout";
      case "both":
        return "missing_checkin"; // Default, sẽ xử lý cả hai
      default:
        return "manual_entry";
    }
  };

  // Tính toán số giờ dựa trên thời gian
  const calculateHours = (
    checkInTime?: string,
    checkOutTime?: string
  ): number => {
    if (!checkInTime || !checkOutTime) {
      // Nếu thiếu một trong hai thời gian, trả về giá trị mặc định
      if (checkInTime && !checkOutTime) return 4.0; // Chỉ có check-in: 4 giờ
      if (!checkInTime && checkOutTime) return 4.0; // Chỉ có check-out: 4 giờ
      return 8.0; // Mặc định 8 giờ cho cả ngày
    }

    try {
      const [inHour, inMinute] = checkInTime.split(":").map(Number);
      const [outHour, outMinute] = checkOutTime.split(":").map(Number);

      const totalMinutes = outHour * 60 + outMinute - (inHour * 60 + inMinute);
      const hours = (totalMinutes - 60) / 60; // Trừ 1 giờ nghỉ trưa

      return Math.max(hours, 0); // Đảm bảo không âm
    } catch (error) {
      console.error("Lỗi tính giờ:", error);
      return 8.0; // Fallback value
    }
  };

  const fetchRequests = async () => {
    if (!employee?.id) {
      setError("Không tìm thấy thông tin nhân viên");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await getAllPaging({
        employeeId: parseInt(employee.id),
        status: undefined, // Lấy tất cả status
        limit: 100, // Lấy nhiều bản ghi
      });

      if (response.data.success) {
        // Transform data từ API sang format frontend
        const transformedRequests = response.data.data.map(
          (item: AttendanceAdjustmentResponse) => {
            // Xác định loại dựa trên adjustmentType
            let checkInTime, checkOutTime;
            if (
              item.adjustmentType === "missing_checkin" ||
              item.adjustmentType === "both"
            ) {
              checkInTime = item.checkinTime || "08:00"; // Giá trị mặc định nếu không có
            }
            if (
              item.adjustmentType === "missing_checkout" ||
              item.adjustmentType === "both"
            ) {
              checkOutTime = item.checkoutTime || "17:00"; // Giá trị mặc định nếu không có
            }

            return {
              id: item.id.toString(),
              date: item.adjustmentDate,
              checkInTime: checkInTime,
              checkOutTime: checkOutTime,
              reason: item.reason,
              status: item.status as "pending" | "approved" | "rejected",
              createdAt: item.createdAt,
              reviewedBy: item.approvedBy
                ? item.approver?.fullName || `User ${item.approvedBy}` // Sử dụng approver name nếu có
                : undefined,
              reviewNote: item.reviewNote || undefined,
            };
          }
        );

        setRequests(transformedRequests);
      } else {
        setError(response.data.message || "Lỗi khi tải dữ liệu");
      }
    } catch (error: any) {
      console.error("Lỗi khi tải yêu cầu:", error);
      setError(
        error.response?.data?.errorMessage ||
          error.response?.data?.message ||
          "Lỗi kết nối khi tải dữ liệu"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [employee?.id]);

  const handleSubmit = async () => {
    if (!formData.date || !formData.reason || !employee?.id) {
      setError("Vui lòng điền đầy đủ thông tin bắt buộc");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      // Tính toán số giờ
      const originalHours = 0; // Mặc định là 0 vì quên chấm công
      const adjustedHours = calculateHours(
        formData.type !== "checkout" ? formData.checkInTime : undefined,
        formData.type !== "checkin" ? formData.checkOutTime : undefined
      );

      // Tạo request data
      const requestData = {
        employeeId: parseInt(employee.id),
        adjustmentDate: formData.date,
        originalHours,
        adjustedHours,
        adjustmentType: mapAdjustmentType(formData.type),
        reason: formData.reason,
        requestedBy: parseInt(employee.id),
        // Thêm các field mới
        checkinTime:
          formData.type !== "checkout" ? formData.checkInTime : undefined,
        checkoutTime:
          formData.type !== "checkin" ? formData.checkOutTime : undefined,
      };

      const response = await createAdjustment(requestData);

      if (response.data.success) {
        setSuccess("Gửi báo quên chấm công thành công!");
        setOpenDialog(false);
        resetForm();
        fetchRequests(); // Refresh the list
      } else {
        setError(response.data.message || "Gửi yêu cầu thất bại!");
      }
    } catch (error: any) {
      console.error("Lỗi khi gửi yêu cầu:", error);
      setError(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Gửi yêu cầu thất bại!"
      );
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      date: "",
      type: "both",
      checkInTime: "",
      checkOutTime: "",
      reason: "",
    });
  };

  const getTypeText = (request: MissingAttendanceRequest) => {
    // Dựa vào sự tồn tại của checkInTime/checkOutTime
    if (request.checkInTime && request.checkOutTime) return "Cả ngày";
    if (request.checkInTime) return "Quên check-in";
    if (request.checkOutTime) return "Quên check-out";
    return "Không xác định";
  };

  const getTypeDetail = (request: MissingAttendanceRequest) => {
    if (request.checkInTime && request.checkOutTime)
      return "Quên cả check-in và check-out";
    if (request.checkInTime) return "Quên check-in";
    if (request.checkOutTime) return "Quên check-out";
    return "Không xác định";
  };

  const calculateStatistics = () => {
    const pending = requests.filter((r) => r.status === "pending").length;
    const approved = requests.filter((r) => r.status === "approved").length;
    const rejected = requests.filter((r) => r.status === "rejected").length;
    const total = requests.length;

    return { pending, approved, rejected, total };
  };

  const handleExport = () => {
    // TODO: Implement export functionality
    alert("Tính năng xuất file sẽ được triển khai sau");
  };

  const handleViewDetail = (request: MissingAttendanceRequest) => {
    setSelectedRequest(request);
    setOpenDetailDialog(true);
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("vi-VN", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("vi-VN", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const stats = calculateStatistics();

  if (loading && requests.length === 0) {
    return (
      <Box className="missing-attendance-container">
        <PageToolbar
          breadcrumbs={[
            { label: "Trang chủ", href: "/" },
            { label: "Chấm công", href: "/employee/attendance" },
            { label: "Báo quên chấm công", active: true },
          ]}
        />
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          height="200px"
        >
          <Typography>Đang tải dữ liệu...</Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box className="missing-attendance-container">
      <PageToolbar
        breadcrumbs={[
          { label: "Trang chủ", href: "/" },
          { label: "Chấm công", href: "/employee/attendance" },
          { label: "Báo quên chấm công", active: true },
        ]}
        actions={
          <Box display="flex" gap={2} alignItems="center">
            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={fetchRequests}
              disabled={loading}
            >
              Làm mới
            </Button>

            <Button
              variant="contained"
              startIcon={<Download />}
              onClick={handleExport}
            >
              Xuất Excel
            </Button>
          </Box>
        }
      />

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert
          severity="success"
          sx={{ mb: 2 }}
          onClose={() => setSuccess(null)}
        >
          {success}
        </Alert>
      )}

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4, width: "100%" }}>
        <Grid item xs={12} sm={6} md={3} sx={{ flex: 1 }}>
          <Card className="summary-card total-card">
            <CardContent
              sx={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Typography color="text.secondary" gutterBottom>
                Tổng yêu cầu
              </Typography>
              <Typography variant="h4" color="primary">
                {stats.total}
              </Typography>
              <Typography variant="body2">yêu cầu đã gửi</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3} sx={{ flex: 1 }}>
          <Card className="summary-card pending-card">
            <CardContent
              sx={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Typography color="text.secondary" gutterBottom>
                Chờ duyệt
              </Typography>
              <Typography variant="h4" color="warning.main">
                {stats.pending}
              </Typography>
              <Typography variant="body2">yêu cầu</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3} sx={{ flex: 1 }}>
          <Card className="summary-card approved-card">
            <CardContent
              sx={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Typography color="text.secondary" gutterBottom>
                Đã duyệt
              </Typography>
              <Typography variant="h4" color="success.main">
                {stats.approved}
              </Typography>
              <Typography variant="body2">yêu cầu</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid
          item
          xs={12}
          sm={6}
          md={3}
          sx={{
            flex: 1,
          }}
        >
          <Card className="summary-card rejected-card">
            <CardContent
              sx={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Typography color="text.secondary" gutterBottom>
                Từ chối
              </Typography>
              <Typography variant="h4" color="error">
                {stats.rejected}
              </Typography>
              <Typography variant="body2">yêu cầu</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Quick Actions */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom color="primary">
                <WarningAmber sx={{ mr: 1, verticalAlign: "middle" }} />
                Gửi yêu cầu mới
              </Typography>

              <Box
                sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 2 }}
              >
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={() => setOpenDialog(true)}
                  fullWidth
                  size="large"
                >
                  Tạo yêu cầu mới
                </Button>

                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ textAlign: "center" }}
                >
                  Gửi yêu cầu bổ sung chấm công khi bạn quên check-in hoặc
                  check-out
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Requests History */}
        <Grid item xs={12} md={8} sx={{ width: "100%" }}>
          <Card>
            <CardContent>
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                mb={3}
              >
                <Typography variant="h5" color="primary">
                  Lịch sử yêu cầu
                </Typography>
              </Box>

              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>
                        <strong>Ngày quên</strong>
                      </TableCell>
                      <TableCell>
                        <strong>Loại</strong>
                      </TableCell>
                      <TableCell>
                        <strong>Thời gian báo</strong>
                      </TableCell>
                      <TableCell>
                        <strong>Lý do</strong>
                      </TableCell>
                      <TableCell align="center">
                        <strong>Trạng thái</strong>
                      </TableCell>
                      <TableCell>
                        <strong>Người duyệt</strong>
                      </TableCell>
                      <TableCell>
                        <strong>Ghi chú</strong>
                      </TableCell>
                      <TableCell align="center">
                        <strong>Thao tác</strong>
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {requests.map((request) => (
                      <TableRow key={request.id} hover>
                        <TableCell>
                          <Typography fontWeight="medium">
                            {new Date(request.date).toLocaleDateString("vi-VN")}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={getTypeText(request)}
                            size="small"
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {new Date(request.createdAt).toLocaleDateString(
                              "vi-VN"
                            )}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {new Date(request.createdAt).toLocaleTimeString(
                              "vi-VN"
                            )}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {request.reason}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Chip
                            label={statusLabels[request.status]}
                            color={statusColors[request.status] as any}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {request.reviewedBy || "-"}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {request.reviewNote || "-"}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Tooltip title="Xem chi tiết">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => handleViewDetail(request)}
                            >
                              <Visibility fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}

                    {requests.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={8} align="center" sx={{ py: 6 }}>
                          <Typography
                            variant="h6"
                            color="text.secondary"
                            gutterBottom
                          >
                            Chưa có yêu cầu nào
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Nhấn "Tạo yêu cầu mới" để gửi yêu cầu đầu tiên
                          </Typography>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Dialog for new request */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Typography variant="h5" color="primary">
            <WarningAmber sx={{ mr: 1, verticalAlign: "middle" }} />
            Gửi báo quên chấm công
          </Typography>
        </DialogTitle>

        <DialogContent>
          <Grid container spacing={3} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="date"
                label="Ngày quên chấm công *"
                value={formData.date}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, date: e.target.value }))
                }
                InputLabelProps={{ shrink: true }}
                error={!formData.date}
                helperText={!formData.date ? "Vui lòng chọn ngày" : ""}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Loại quên *</InputLabel>
                <Select
                  value={formData.type}
                  label="Loại quên *"
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, type: e.target.value }))
                  }
                >
                  {typeOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {formData.type !== "checkout" && (
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  type="time"
                  label="Giờ check-in dự kiến"
                  value={formData.checkInTime}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      checkInTime: e.target.value,
                    }))
                  }
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
            )}

            {formData.type !== "checkin" && (
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  type="time"
                  label="Giờ check-out dự kiến"
                  value={formData.checkOutTime}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      checkOutTime: e.target.value,
                    }))
                  }
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
            )}

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Lý do *"
                value={formData.reason}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, reason: e.target.value }))
                }
                placeholder="Mô tả chi tiết lý do quên chấm công..."
                error={!formData.reason}
                helperText={!formData.reason ? "Vui lòng nhập lý do" : ""}
              />
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions sx={{ p: 3 }}>
          <Button
            onClick={() => setOpenDialog(false)}
            startIcon={<Cancel />}
            variant="outlined"
          >
            Hủy
          </Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            startIcon={<CheckCircle />}
            disabled={loading || !formData.date || !formData.reason}
          >
            {loading ? "Đang gửi..." : "Gửi yêu cầu"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog
        open={openDetailDialog}
        onClose={() => setOpenDetailDialog(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
          },
        }}
      >
        {selectedRequest && (
          <>
            <DialogTitle
              sx={{
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                color: "white",
                py: 3,
              }}
            >
              <Box
                sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}
              >
                <Box
                  sx={{
                    width: 50,
                    height: 50,
                    borderRadius: "50%",
                    background: "rgba(255,255,255,0.2)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backdropFilter: "blur(10px)",
                  }}
                >
                  <Visibility sx={{ fontSize: 24, color: "white" }} />
                </Box>
                <Box>
                  <Typography variant="h5" fontWeight="700" gutterBottom>
                    Chi tiết yêu cầu
                  </Typography>
                  <Typography variant="body1" sx={{ opacity: 0.9 }}>
                    {formatDate(selectedRequest.date)}
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                <Chip
                  label={getTypeDetail(selectedRequest)}
                  sx={{
                    background: "rgba(255,255,255,0.2)",
                    color: "white",
                    border: "1px solid rgba(255,255,255,0.3)",
                  }}
                />
                <Chip
                  label={statusLabels[selectedRequest.status]}
                  color={statusColors[selectedRequest.status] as any}
                  sx={{
                    background: "rgba(255,255,255,0.2)",
                    color: "white",
                    border: "1px solid rgba(255,255,255,0.3)",
                  }}
                />
              </Box>
            </DialogTitle>

            <DialogContent dividers sx={{ p: 0 }}>
              <Box sx={{ p: 3 }}>
                <Grid container spacing={3}>
                  {/* Thông tin chính */}
                  <Grid item xs={12} md={6}>
                    <Box className="detail-section">
                      <Typography
                        variant="h6"
                        gutterBottom
                        sx={{
                          color: "#1e40af",
                          borderBottom: "2px solid #3b82f6",
                          paddingBottom: 1,
                          mb: 2,
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                        }}
                      >
                        <CalendarToday /> Thông tin ngày làm việc
                      </Typography>

                      <Stack spacing={2}>
                        <Box
                          sx={{
                            p: 2,
                            background: "white",
                            borderRadius: 2,
                            borderLeft: "4px solid #3b82f6",
                            boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                          }}
                        >
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mb: 1 }}
                          >
                            Ngày quên chấm công
                          </Typography>
                          <Typography variant="body1" fontWeight="600">
                            {formatDate(selectedRequest.date)}
                          </Typography>
                        </Box>

                        {selectedRequest.checkInTime && (
                          <Box
                            sx={{
                              p: 2,
                              background: "white",
                              borderRadius: 2,
                              borderLeft: "4px solid #10b981",
                              boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                            }}
                          >
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{
                                mb: 1,
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                              }}
                            >
                              <AccessTime /> Giờ check-in dự kiến
                            </Typography>
                            <Typography
                              variant="body1"
                              fontWeight="600"
                              color="success.main"
                            >
                              {selectedRequest.checkInTime}
                            </Typography>
                          </Box>
                        )}

                        {selectedRequest.checkOutTime && (
                          <Box
                            sx={{
                              p: 2,
                              background: "white",
                              borderRadius: 2,
                              borderLeft: "4px solid #f59e0b",
                              boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                            }}
                          >
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{
                                mb: 1,
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                              }}
                            >
                              <AccessTime /> Giờ check-out dự kiến
                            </Typography>
                            <Typography
                              variant="body1"
                              fontWeight="600"
                              color="warning.main"
                            >
                              {selectedRequest.checkOutTime}
                            </Typography>
                          </Box>
                        )}
                      </Stack>
                    </Box>
                  </Grid>

                  {/* Thông tin trạng thái */}
                  <Grid item xs={12} md={6}>
                    <Box className="detail-section">
                      <Typography
                        variant="h6"
                        gutterBottom
                        sx={{
                          color: "#1e40af",
                          borderBottom: "2px solid #3b82f6",
                          paddingBottom: 1,
                          mb: 2,
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                        }}
                      >
                        <Schedule /> Thông tin xử lý
                      </Typography>

                      <Stack spacing={2}>
                        <Box
                          sx={{
                            p: 2,
                            background: "white",
                            borderRadius: 2,
                            borderLeft: "4px solid #8b5cf6",
                            boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                          }}
                        >
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                              mb: 1,
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                            }}
                          >
                            <Schedule /> Thời gian gửi yêu cầu
                          </Typography>
                          <Typography variant="body1" fontWeight="600">
                            {formatDateTime(selectedRequest.createdAt)}
                          </Typography>
                        </Box>

                        {selectedRequest.reviewedBy && (
                          <Box
                            sx={{
                              p: 2,
                              background: "white",
                              borderRadius: 2,
                              borderLeft: "4px solid #ec4899",
                              boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                            }}
                          >
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{
                                mb: 1,
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                              }}
                            >
                              <Person /> Người duyệt
                            </Typography>
                            <Typography variant="body1" fontWeight="600">
                              {selectedRequest.reviewedBy}
                            </Typography>
                          </Box>
                        )}
                      </Stack>
                    </Box>
                  </Grid>

                  {/* Lý do và ghi chú */}
                  <Grid item xs={12}>
                    <Box className="detail-section">
                      <Typography
                        variant="h6"
                        gutterBottom
                        sx={{
                          color: "#1e40af",
                          borderBottom: "2px solid #3b82f6",
                          paddingBottom: 1,
                          mb: 2,
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                        }}
                      >
                        <Note /> Nội dung
                      </Typography>

                      <Grid container spacing={2}>
                        <Grid item xs={12} md={6}>
                          <Box
                            sx={{
                              p: 2,
                              background: "white",
                              borderRadius: 2,
                              border: "1px solid #e2e8f0",
                              boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                            }}
                          >
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{ mb: 1 }}
                            >
                              Lý do
                            </Typography>
                            <Typography variant="body1">
                              {selectedRequest.reason}
                            </Typography>
                          </Box>
                        </Grid>

                        {selectedRequest.reviewNote && (
                          <Grid item xs={12} md={6}>
                            <Box
                              sx={{
                                p: 2,
                                background: "#fef3c7",
                                borderRadius: 2,
                                border: "1px solid #f59e0b",
                                boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                              }}
                            >
                              <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{ mb: 1 }}
                              >
                                Ghi chú từ người duyệt
                              </Typography>
                              <Typography variant="body1">
                                {selectedRequest.reviewNote}
                              </Typography>
                            </Box>
                          </Grid>
                        )}
                      </Grid>
                    </Box>
                  </Grid>
                </Grid>
              </Box>
            </DialogContent>

            <DialogActions sx={{ p: 2, background: "#f8fafc" }}>
              <Button
                onClick={() => setOpenDetailDialog(false)}
                variant="outlined"
                sx={{
                  minWidth: 100,
                  borderRadius: 2,
                  fontWeight: "600",
                }}
              >
                Đóng
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
};

export default MissingAttendancePage;

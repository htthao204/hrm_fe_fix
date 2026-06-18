// src/pages/employee/RequestLeavePage.tsx
import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Alert,
  Stepper,
  Step,
  StepLabel,
  Grid,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  FormHelperText,
  Paper,
} from "@mui/material";
import { Save, Send, CalendarToday, Navigation } from "@mui/icons-material";
import { useAuth } from "../../../contexts/AuthContext";
import "./RequestLeavePage.css";
import leaveApi, {
  type LeaveType,
  type LeavePayload,
} from "../../../../api/leaveApi";
import PageToolbar from "../../../components/PageToolbar";
import { useNavigate } from "react-router-dom";

interface LeaveFormData {
  leaveTypeId: number | "";
  startDate: string;
  endDate: string;
  reason: string;
  note: string;
}

export default function RequestLeavePage() {
  const { employee } = useAuth();
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [formData, setFormData] = useState<LeaveFormData>({
    leaveTypeId: "",
    startDate: "",
    endDate: "",
    reason: "",
    note: "",
  });

  const steps = ["Chọn loại nghỉ phép", "Nhập thông tin", "Xác nhận"];

  // Fetch leave types
  useEffect(() => {
    const fetchLeaveTypes = async () => {
      try {
        const response = await leaveApi.getLeaveTypes();
        if (response.data.success) {
          setLeaveTypes(response.data.data);
        }
      } catch (error) {
        console.error("Lỗi tải loại nghỉ phép:", error);
        setError("Lỗi khi tải loại nghỉ phép");
      }
    };
    fetchLeaveTypes();
  }, []);

  const handleNext = () => {
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const handleInputChange = (field: keyof LeaveFormData, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async () => {
    if (
      !formData.leaveTypeId ||
      !formData.startDate ||
      !formData.endDate ||
      !formData.reason
    ) {
      setError("Vui lòng điền đầy đủ thông tin bắt buộc");
      return;
    }

    if (!employee?.id) {
      setError("Không tìm thấy thông tin nhân viên. Vui lòng đăng nhập lại.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const submitData: LeavePayload = {
        employeeId: employee.id, // Sử dụng employeeId từ context
        leaveTypeId: Number(formData.leaveTypeId),
        startDate: formData.startDate,
        endDate: formData.endDate,
        reason: formData.reason,
        note: formData.note,
        status: "pending", // Mặc định là chờ duyệt
      };

      const response = await leaveApi.create(submitData);

      if (response.data.success) {
        setSuccess("Đăng ký nghỉ phép thành công!");
        navigate("/employee/my-leave-requests");
        // Reset form
        setFormData({
          leaveTypeId: "",
          startDate: "",
          endDate: "",
          reason: "",
          note: "",
        });
        setActiveStep(0);
      } else {
        setError(response.data.errorMessage || "Lỗi khi đăng ký nghỉ phép");
      }
    } catch (error: any) {
      console.error("Lỗi khi đăng ký nghỉ phép:", error);
      setError(
        error.response?.data?.errorMessage ||
          "Lỗi kết nối khi đăng ký nghỉ phép"
      );
    } finally {
      setLoading(false);
    }
  };

  const calculateDays = () => {
    if (formData.startDate && formData.endDate) {
      const start = new Date(formData.startDate);
      const end = new Date(formData.endDate);

      // Kiểm tra ngày hợp lệ
      if (start > end) {
        return 0;
      }

      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      return diffDays;
    }
    return 0;
  };

  // Validate form ở mỗi bước
  const validateStep = (step: number): boolean => {
    switch (step) {
      case 0:
        return !!formData.leaveTypeId;
      case 1:
        return !!formData.startDate && !!formData.endDate && !!formData.reason;
      case 2:
        return true; // Bước xác nhận luôn valid
      default:
        return false;
    }
  };

  const getStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Chọn loại nghỉ phép
            </Typography>
            <FormControl
              fullWidth
              error={!formData.leaveTypeId && activeStep >= 0}
            >
              <InputLabel>Loại nghỉ phép *</InputLabel>
              <Select
                value={formData.leaveTypeId}
                label="Loại nghỉ phép *"
                onChange={(e) =>
                  handleInputChange("leaveTypeId", e.target.value)
                }
              >
                {leaveTypes.map((type) => (
                  <MenuItem key={type.id} value={type.id}>
                    {type.name}
                    {type.defaultDays && ` (${type.defaultDays} ngày/năm)`}
                  </MenuItem>
                ))}
              </Select>
              {!formData.leaveTypeId && activeStep >= 0 && (
                <FormHelperText>Vui lòng chọn loại nghỉ phép</FormHelperText>
              )}
            </FormControl>
          </Box>
        );

      case 1:
        const days = calculateDays();
        const isDateValid = formData.startDate && formData.endDate && days > 0;

        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Nhập thông tin nghỉ phép
            </Typography>
            <Grid container spacing={3} sx={{ width: "100%", marginTop: 5 }}>
              <Grid item xs={12} sm={6} sx={{ flex: 1 }}>
                <TextField
                  fullWidth
                  label="Từ ngày *"
                  type="date"
                  value={formData.startDate}
                  onChange={(e) =>
                    handleInputChange("startDate", e.target.value)
                  }
                  InputLabelProps={{ shrink: true }}
                  error={!formData.startDate && activeStep >= 1}
                  helperText={
                    !formData.startDate && activeStep >= 1
                      ? "Vui lòng chọn ngày bắt đầu"
                      : ""
                  }
                />
              </Grid>
              <Grid item xs={12} sm={6} sx={{ flex: 1 }}>
                <TextField
                  fullWidth
                  label="Đến ngày *"
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => handleInputChange("endDate", e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  error={!formData.endDate && activeStep >= 1}
                  helperText={
                    !formData.endDate && activeStep >= 1
                      ? "Vui lòng chọn ngày kết thúc"
                      : days === 0 && formData.startDate && formData.endDate
                      ? "Ngày kết thúc phải sau ngày bắt đầu"
                      : ""
                  }
                />
              </Grid>
              <Grid item xs={12}>
                <Typography
                  variant="body2"
                  color={isDateValid ? "primary" : "error"}
                >
                  Số ngày nghỉ: {days} ngày
                  {!isDateValid &&
                    formData.startDate &&
                    formData.endDate &&
                    " (Ngày không hợp lệ)"}
                </Typography>
              </Grid>
              <Grid item xs={12} sx={{ flex: 1.5 }}>
                <TextField
                  fullWidth
                  label="Lý do *"
                  multiline
                  rows={3}
                  value={formData.reason}
                  onChange={(e) => handleInputChange("reason", e.target.value)}
                  error={!formData.reason && activeStep >= 1}
                  helperText={
                    !formData.reason && activeStep >= 1
                      ? "Vui lòng nhập lý do"
                      : ""
                  }
                  placeholder="Vui lòng mô tả lý do nghỉ phép..."
                />
              </Grid>
              <Grid item xs={12} sx={{ flex: 1.5 }}>
                <TextField
                  fullWidth
                  label="Ghi chú (tùy chọn)"
                  multiline
                  rows={3}
                  value={formData.note}
                  onChange={(e) => handleInputChange("note", e.target.value)}
                  placeholder="Thông tin bổ sung (nếu có)..."
                />
              </Grid>
            </Grid>
          </Box>
        );

      case 2:
        const selectedLeaveType = leaveTypes.find(
          (type) => type.id === formData.leaveTypeId
        );
        const totalDays = calculateDays();

        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Xác nhận thông tin đơn nghỉ phép
            </Typography>
            <Paper elevation={1} sx={{ p: 3, mb: 3 }}>
              <Grid container spacing={2} sx={{ width: "100%" }}>
                <Grid item xs={12} sm={6} sx={{ flex: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    Loại nghỉ phép:
                  </Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {selectedLeaveType?.name || "Chưa chọn"}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6} sx={{ flex: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    Số ngày nghỉ:
                  </Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {totalDays} ngày
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6} sx={{ flex: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    Từ ngày:
                  </Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {formData.startDate
                      ? new Date(formData.startDate).toLocaleDateString("vi-VN")
                      : "Chưa chọn"}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6} sx={{ flex: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    Đến ngày:
                  </Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {formData.endDate
                      ? new Date(formData.endDate).toLocaleDateString("vi-VN")
                      : "Chưa chọn"}
                  </Typography>
                </Grid>
                <Grid item xs={12} sx={{ flex: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    Lý do:
                  </Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {formData.reason || "Chưa nhập"}
                  </Typography>
                </Grid>
                {formData.note && (
                  <Grid item xs={12} sx={{ flex: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      Ghi chú:
                    </Typography>
                    <Typography variant="body1">{formData.note}</Typography>
                  </Grid>
                )}
                <Grid item xs={12} sx={{ flex: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    Người gửi:
                  </Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {employee?.fullName || employee?.email || "Nhân viên"}
                  </Typography>
                </Grid>
              </Grid>
            </Paper>

            <Alert severity="info" sx={{ mb: 2 }}>
              Đơn nghỉ phép của bạn sẽ được gửi đến quản lý để phê duyệt. Bạn có
              thể theo dõi trạng thái trong mục "Đơn đã gửi".
            </Alert>
          </Box>
        );

      default:
        return "Bước không xác định";
    }
  };

  return (
    <Box className="request-leave-container">
      <PageToolbar
        breadcrumbs={[
          { label: "Trang chủ", href: "/" },
          { label: "Nghỉ phép", href: "/employee/leave" },
          { label: "Đăng ký nghỉ phép", active: true },
        ]}
      />

      <Card>
        <CardContent>
          <Typography variant="h4" gutterBottom color="primary">
            <CalendarToday sx={{ mr: 1, verticalAlign: "middle" }} />
            Đăng ký nghỉ phép
          </Typography>

          {error && (
            <Alert
              severity="error"
              sx={{ mb: 2 }}
              onClose={() => setError(null)}
            >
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

          <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          <Box sx={{ mb: 3 }}>{getStepContent(activeStep)}</Box>

          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <Button
              disabled={activeStep === 0}
              onClick={handleBack}
              variant="outlined"
            >
              Quay lại
            </Button>

            <Box>
              {activeStep === steps.length - 1 ? (
                <Button
                  variant="contained"
                  startIcon={<Send />}
                  onClick={handleSubmit}
                  disabled={loading || !validateStep(activeStep)}
                >
                  {loading ? "Đang gửi..." : "Gửi đơn nghỉ phép"}
                </Button>
              ) : (
                <Button
                  variant="contained"
                  onClick={handleNext}
                  disabled={!validateStep(activeStep)}
                >
                  Tiếp theo
                </Button>
              )}
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}

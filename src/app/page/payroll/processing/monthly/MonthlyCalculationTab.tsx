// src/pages/payroll/processing/monthly/MonthlyCalculationTab.tsx
import React, { useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  LinearProgress,
} from "@mui/material";
import {
  PlayArrow as RunIcon,
  Visibility as ViewIcon,
  Download as DownloadIcon,
  Edit as EditIcon,
  Calculate as CalculateIcon,
} from "@mui/icons-material";

// Mock data
const payrollData = [
  {
    id: 1,
    employeeCode: "NV001",
    employeeName: "Nguyễn Văn A",
    department: "Kỹ thuật",
    basicSalary: 15000000,
    allowances: 3000000,
    insurance: 1050000,
    tax: 1500000,
    deductions: 500000,
    netSalary: 15450000,
    status: "calculated",
  },
  {
    id: 2,
    employeeCode: "NV002",
    employeeName: "Trần Thị B",
    department: "Kinh doanh",
    basicSalary: 12000000,
    allowances: 2000000,
    insurance: 840000,
    tax: 800000,
    deductions: 300000,
    netSalary: 11960000,
    status: "calculated",
  },
  {
    id: 3,
    employeeCode: "NV003",
    employeeName: "Lê Văn C",
    department: "Nhân sự",
    basicSalary: 10000000,
    allowances: 1500000,
    insurance: 700000,
    tax: 500000,
    deductions: 200000,
    netSalary: 10300000,
    status: "pending",
  },
];

const MonthlyCalculationTab: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState("2024-12");
  const [calculationStatus, setCalculationStatus] = useState<
    "idle" | "calculating" | "completed"
  >("idle");
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
  const [detailDialog, setDetailDialog] = useState(false);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  const handleRunCalculation = () => {
    setCalculationStatus("calculating");
    // Simulate calculation process
    setTimeout(() => {
      setCalculationStatus("completed");
    }, 2000);
  };

  const handleViewDetails = (employee: any) => {
    setSelectedEmployee(employee);
    setDetailDialog(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "calculated":
        return "success";
      case "pending":
        return "warning";
      case "error":
        return "error";
      default:
        return "default";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "calculated":
        return "Đã tính";
      case "pending":
        return "Chờ tính";
      case "error":
        return "Lỗi";
      default:
        return status;
    }
  };

  const summary = {
    totalEmployees: payrollData.length,
    calculated: payrollData.filter((p) => p.status === "calculated").length,
    totalSalary: payrollData.reduce((sum, p) => sum + p.netSalary, 0),
    averageSalary:
      payrollData.reduce((sum, p) => sum + p.netSalary, 0) / payrollData.length,
  };

  return (
    <Box>
      {/* Calculation Controls */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Kỳ tính lương</InputLabel>
                <Select
                  value={selectedPeriod}
                  label="Kỳ tính lương"
                  onChange={(e) => setSelectedPeriod(e.target.value)}
                >
                  <MenuItem value="2024-12">Tháng 12/2024</MenuItem>
                  <MenuItem value="2024-11">Tháng 11/2024</MenuItem>
                  <MenuItem value="2024-10">Tháng 10/2024</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Ngày tính"
                type="date"
                defaultValue="2024-12-25"
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <Button
                fullWidth
                variant="contained"
                startIcon={<RunIcon />}
                onClick={handleRunCalculation}
                disabled={calculationStatus === "calculating"}
                sx={{
                  backgroundColor: "#2e7d32",
                  "&:hover": { backgroundColor: "#1b5e20" },
                  height: "56px",
                }}
              >
                {calculationStatus === "calculating"
                  ? "Đang tính..."
                  : "Chạy Tính Lương"}
              </Button>
            </Grid>
          </Grid>

          {calculationStatus === "calculating" && (
            <Box sx={{ mt: 2 }}>
              <LinearProgress />
              <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                Đang tính toán lương cho {payrollData.length} nhân viên...
              </Typography>
            </Box>
          )}

          {calculationStatus === "completed" && (
            <Alert severity="success" sx={{ mt: 2 }}>
              Tính lương hoàn tất! Đã tính xong lương cho {summary.calculated}{" "}
              nhân viên.
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom variant="overline">
                Tổng nhân viên
              </Typography>
              <Typography variant="h4" color="primary">
                {summary.totalEmployees}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Nhân viên
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom variant="overline">
                Đã tính
              </Typography>
              <Typography variant="h4" color="success.main">
                {summary.calculated}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Nhân viên
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom variant="overline">
                Tổng quỹ lương
              </Typography>
              <Typography variant="h4" color="info.main">
                {formatCurrency(summary.totalSalary)}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Thực chi
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom variant="overline">
                Lương TB
              </Typography>
              <Typography variant="h4" color="warning.main">
                {formatCurrency(summary.averageSalary)}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Trung bình
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Payroll Table */}
      <Card>
        <CardContent sx={{ p: 0 }}>
          <Box
            sx={{
              p: 2,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Typography variant="h6">Chi tiết bảng lương</Typography>
            <Button startIcon={<DownloadIcon />} variant="outlined">
              Xuất Excel
            </Button>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ backgroundColor: "grey.50" }}>
                  <TableCell>
                    <strong>Mã NV</strong>
                  </TableCell>
                  <TableCell>
                    <strong>Họ tên</strong>
                  </TableCell>
                  <TableCell>
                    <strong>Phòng ban</strong>
                  </TableCell>
                  <TableCell align="right">
                    <strong>Lương cơ bản</strong>
                  </TableCell>
                  <TableCell align="right">
                    <strong>Phụ cấp</strong>
                  </TableCell>
                  <TableCell align="right">
                    <strong>Bảo hiểm</strong>
                  </TableCell>
                  <TableCell align="right">
                    <strong>Thuế</strong>
                  </TableCell>
                  <TableCell align="right">
                    <strong>Thực nhận</strong>
                  </TableCell>
                  <TableCell align="center">
                    <strong>Trạng thái</strong>
                  </TableCell>
                  <TableCell align="center">
                    <strong>Thao tác</strong>
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {payrollData.map((employee) => (
                  <TableRow
                    key={employee.id}
                    sx={{ "&:hover": { backgroundColor: "grey.50" } }}
                  >
                    <TableCell>
                      <Typography variant="subtitle2" fontWeight="bold">
                        {employee.employeeCode}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="subtitle1">
                        {employee.employeeName}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={employee.department}
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2">
                        {formatCurrency(employee.basicSalary)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" color="success.main">
                        +{formatCurrency(employee.allowances)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" color="error.main">
                        -{formatCurrency(employee.insurance)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" color="error.main">
                        -{formatCurrency(employee.tax)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography
                        variant="subtitle1"
                        fontWeight="bold"
                        color="primary"
                      >
                        {formatCurrency(employee.netSalary)}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={getStatusLabel(employee.status)}
                        color={getStatusColor(employee.status) as any}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="center">
                      <IconButton
                        color="primary"
                        size="small"
                        onClick={() => handleViewDetails(employee)}
                      >
                        <ViewIcon />
                      </IconButton>
                      <IconButton color="info" size="small">
                        <CalculateIcon />
                      </IconButton>
                      <IconButton color="warning" size="small">
                        <EditIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <Dialog
        open={detailDialog}
        onClose={() => setDetailDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Chi tiết lương - {selectedEmployee?.employeeName}
        </DialogTitle>
        <DialogContent>
          {selectedEmployee && (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={6}>
                <Typography variant="body2" color="textSecondary">
                  Lương cơ bản:
                </Typography>
                <Typography variant="body1">
                  {formatCurrency(selectedEmployee.basicSalary)}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="textSecondary">
                  Phụ cấp:
                </Typography>
                <Typography variant="body1" color="success.main">
                  +{formatCurrency(selectedEmployee.allowances)}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="textSecondary">
                  Bảo hiểm:
                </Typography>
                <Typography variant="body1" color="error.main">
                  -{formatCurrency(selectedEmployee.insurance)}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="textSecondary">
                  Thuế TNCN:
                </Typography>
                <Typography variant="body1" color="error.main">
                  -{formatCurrency(selectedEmployee.tax)}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="textSecondary">
                  Khấu trừ:
                </Typography>
                <Typography variant="body1" color="error.main">
                  -{formatCurrency(selectedEmployee.deductions)}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="textSecondary">
                  Thực nhận:
                </Typography>
                <Typography variant="h6" color="primary">
                  {formatCurrency(selectedEmployee.netSalary)}
                </Typography>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailDialog(false)}>Đóng</Button>
          <Button variant="contained">In Phiếu Lương</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default MonthlyCalculationTab;

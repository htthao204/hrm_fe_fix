// src/pages/employee/SalaryEstimatePage.tsx
import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Alert,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
} from "@mui/material";
import {
  AttachMoney,
  Download,
  Refresh,
  CalendarMonth,
  Receipt,
} from "@mui/icons-material";

import "./SalaryEstimatePage.css";
import { useAuth } from "../../../../contexts/AuthContext";
import PageToolbar from "../../../../components/PageToolbar";

interface SalaryComponent {
  name: string;
  amount: number;
  type: "earning" | "deduction";
  description?: string;
}

interface SalaryEstimate {
  month: string;
  year: number;
  basicSalary: number;
  totalEarnings: number;
  totalDeductions: number;
  netSalary: number;
  components: SalaryComponent[];
  status: "estimated" | "confirmed" | "paid";
}

export default function SalaryEstimatePage() {
  const { employee } = useAuth();
  const [salary, setSalary] = useState<SalaryEstimate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<string>(
    new Date().toISOString().slice(0, 7)
  );

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  const generateMonths = () => {
    const months = [];
    const today = new Date();
    for (let i = 0; i < 6; i++) {
      const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
      months.push({
        value: date.toISOString().slice(0, 7),
        label: `Tháng ${date.getMonth() + 1}/${date.getFullYear()}`,
      });
    }
    return months;
  };

  const months = generateMonths();

  const fetchSalaryEstimate = async () => {
    if (!employee?.id) {
      setError("Không tìm thấy thông tin nhân viên");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // TODO: Replace with actual API call
      // const response = await salaryApi.getSalaryEstimate(employee.id, selectedMonth);

      // Mock data for demonstration
      const mockSalary: SalaryEstimate = {
        month: selectedMonth,
        year: parseInt(selectedMonth.split("-")[0]),
        basicSalary: 8000000,
        totalEarnings: 2500000,
        totalDeductions: 1500000,
        netSalary: 9000000,
        status: "estimated",
        components: [
          {
            name: "Lương cơ bản",
            amount: 8000000,
            type: "earning",
            description: "Lương theo hợp đồng",
          },
          {
            name: "Lương làm thêm",
            amount: 1500000,
            type: "earning",
            description: "20 giờ làm thêm",
          },
          {
            name: "Phụ cấp ăn trưa",
            amount: 500000,
            type: "earning",
            description: "Phụ cấp theo chính sách",
          },
          {
            name: "Thưởng hiệu suất",
            amount: 500000,
            type: "earning",
            description: "Thưởng tháng",
          },
          {
            name: "BHXH",
            amount: 800000,
            type: "deduction",
            description: "8% lương cơ bản",
          },
          {
            name: "BHYT",
            amount: 150000,
            type: "deduction",
            description: "1.5% lương cơ bản",
          },
          {
            name: "BHTN",
            amount: 100000,
            type: "deduction",
            description: "1% lương cơ bản",
          },
          {
            name: "Thuế TNCN",
            amount: 450000,
            type: "deduction",
            description: "Theo biểu thuế lũy tiến",
          },
        ],
      };

      setSalary(mockSalary);
    } catch (error: any) {
      console.error("Lỗi khi tải lương tạm tính:", error);
      setError(
        error.response?.data?.errorMessage ||
          "Lỗi kết nối khi tải lương tạm tính"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleExportPayslip = () => {
    // TODO: Implement export payslip functionality
    alert("Tính năng xuất phiếu lương sẽ được triển khai sau");
  };

  useEffect(() => {
    fetchSalaryEstimate();
  }, [selectedMonth, employee?.id]);

  if (loading) {
    return (
      <Box className="salary-container">
        <PageToolbar
          breadcrumbs={[
            { label: "Trang chủ", href: "/" },
            { label: "Lương", href: "/employee/salary" },
            { label: "Lương tạm tính", active: true },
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
    <Box className="salary-container">
      <PageToolbar
        breadcrumbs={[
          { label: "Trang chủ", href: "/" },
          { label: "Lương", href: "/employee/salary" },
          { label: "Lương tạm tính", active: true },
        ]}
        actions={
          <Box display="flex" gap={2} alignItems="center">
            <FormControl size="small" sx={{ minWidth: 200 }}>
              <InputLabel>Chọn tháng</InputLabel>
              <Select
                value={selectedMonth}
                label="Chọn tháng"
                onChange={(e) => setSelectedMonth(e.target.value)}
              >
                {months.map((month) => (
                  <MenuItem key={month.value} value={month.value}>
                    {month.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={fetchSalaryEstimate}
              disabled={loading}
            >
              Làm mới
            </Button>

            <Button
              variant="contained"
              startIcon={<Download />}
              onClick={handleExportPayslip}
            >
              Xuất phiếu lương
            </Button>
          </Box>
        }
      />

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {salary && (
        <>
          {/* Summary Cards */}
          <Grid container spacing={3} sx={{ mb: 4, width: "100%" }}>
            <Grid item xs={12} sm={6} md={3} sx={{ flex: 1 }}>
              <Card className="summary-card earning-card">
                <CardContent>
                  <Box display="flex" alignItems="center" mb={1}>
                    <AttachMoney color="success" sx={{ mr: 1 }} />
                    <Typography color="text.secondary">
                      Tổng thu nhập
                    </Typography>
                  </Box>
                  <Typography variant="h4" color="success.main">
                    {formatCurrency(salary.basicSalary + salary.totalEarnings)}
                  </Typography>
                  <Typography variant="body2">Trước khi trừ</Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3} sx={{ flex: 1 }}>
              <Card className="summary-card deduction-card">
                <CardContent>
                  <Box display="flex" alignItems="center" mb={1}>
                    <Receipt color="error" sx={{ mr: 1 }} />
                    <Typography color="text.secondary">
                      Tổng khấu trừ
                    </Typography>
                  </Box>
                  <Typography variant="h4" color="error">
                    {formatCurrency(salary.totalDeductions)}
                  </Typography>
                  <Typography variant="body2">BH & Thuế</Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3} sx={{ flex: 1 }}>
              <Card className="summary-card net-salary-card">
                <CardContent>
                  <Box display="flex" alignItems="center" mb={1}>
                    <AttachMoney color="primary" sx={{ mr: 1 }} />
                    <Typography color="text.secondary">
                      Lương thực nhận
                    </Typography>
                  </Box>
                  <Typography variant="h4" color="primary">
                    {formatCurrency(salary.netSalary)}
                  </Typography>
                  <Typography variant="body2">Sau khấu trừ</Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3} sx={{ flex: 1 }}>
              <Card className="summary-card status-card">
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Trạng thái
                  </Typography>
                  <Chip
                    label={
                      salary.status === "estimated"
                        ? "Tạm tính"
                        : salary.status === "confirmed"
                        ? "Đã xác nhận"
                        : "Đã thanh toán"
                    }
                    color={
                      salary.status === "estimated"
                        ? "warning"
                        : salary.status === "confirmed"
                        ? "info"
                        : "success"
                    }
                    sx={{ mb: 1 }}
                  />
                  <Typography variant="body2" color="text.secondary">
                    Dự kiến thanh toán: 05/{selectedMonth.split("-")[1]}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Salary Details */}
          <Grid container spacing={3}>
            {/* Earnings */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" color="success.main" gutterBottom>
                    📈 Thu nhập
                  </Typography>
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Khoản mục</TableCell>
                          <TableCell align="right">Số tiền</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {salary.components
                          .filter((comp) => comp.type === "earning")
                          .map((component, index) => (
                            <TableRow key={index}>
                              <TableCell>
                                <Box>
                                  <Typography
                                    variant="body2"
                                    fontWeight="medium"
                                  >
                                    {component.name}
                                  </Typography>
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                  >
                                    {component.description}
                                  </Typography>
                                </Box>
                              </TableCell>
                              <TableCell align="right">
                                <Typography
                                  variant="body2"
                                  color="success.main"
                                >
                                  +{formatCurrency(component.amount)}
                                </Typography>
                              </TableCell>
                            </TableRow>
                          ))}
                        <TableRow>
                          <TableCell>
                            <Typography variant="body2" fontWeight="bold">
                              Tổng thu nhập
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Typography
                              variant="body2"
                              fontWeight="bold"
                              color="success.main"
                            >
                              {formatCurrency(
                                salary.basicSalary + salary.totalEarnings
                              )}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </TableContainer>
                </CardContent>
              </Card>
            </Grid>

            {/* Deductions */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" color="error" gutterBottom>
                    📉 Khấu trừ
                  </Typography>
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Khoản mục</TableCell>
                          <TableCell align="right">Số tiền</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {salary.components
                          .filter((comp) => comp.type === "deduction")
                          .map((component, index) => (
                            <TableRow key={index}>
                              <TableCell>
                                <Box>
                                  <Typography
                                    variant="body2"
                                    fontWeight="medium"
                                  >
                                    {component.name}
                                  </Typography>
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                  >
                                    {component.description}
                                  </Typography>
                                </Box>
                              </TableCell>
                              <TableCell align="right">
                                <Typography variant="body2" color="error">
                                  -{formatCurrency(component.amount)}
                                </Typography>
                              </TableCell>
                            </TableRow>
                          ))}
                        <TableRow>
                          <TableCell>
                            <Typography variant="body2" fontWeight="bold">
                              Tổng khấu trừ
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Typography
                              variant="body2"
                              fontWeight="bold"
                              color="error"
                            >
                              {formatCurrency(salary.totalDeductions)}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </TableContainer>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Net Salary Summary */}
          <Card sx={{ mt: 3 }}>
            <CardContent>
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
              >
                <Typography variant="h5" color="primary">
                  Lương thực nhận
                </Typography>
                <Typography variant="h4" color="primary" fontWeight="bold">
                  {formatCurrency(salary.netSalary)}
                </Typography>
              </Box>
              <Divider sx={{ my: 2 }} />
              <Typography variant="body2" color="text.secondary">
                💡 <strong>Lưu ý:</strong> Đây là số liệu tạm tính. Số liệu
                chính thức có thể thay đổi và sẽ được cập nhật trước ngày thanh
                toán.
              </Typography>
            </CardContent>
          </Card>
        </>
      )}
    </Box>
  );
}

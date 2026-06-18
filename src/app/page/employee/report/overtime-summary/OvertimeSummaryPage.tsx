// src/pages/employee/OvertimeSummaryPage.tsx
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
  IconButton,
  Tooltip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import {
  AccessTime,
  Download,
  Refresh,
  CalendarMonth,
  Add,
  Visibility,
  Edit,
} from "@mui/icons-material";

import PageToolbar from "../../../../components/PageToolbar";
import "./OvertimeSummaryPage.css";
import { useAuth } from "../../../../contexts/AuthContext";

interface OvertimeRecord {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  totalHours: number;
  type: "normal" | "holiday" | "night";
  rate: number;
  amount: number;
  reason: string;
  status: "pending" | "approved" | "rejected";
  approvedBy?: string;
  approvedAt?: string;
}

interface OvertimeSummary {
  month: string;
  year: number;
  totalHours: number;
  totalAmount: number;
  pendingRecords: number;
  approvedRecords: number;
  records: OvertimeRecord[];
}

export default function OvertimeSummaryPage() {
  const { employee } = useAuth();
  const [overtime, setOvertime] = useState<OvertimeSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<string>(
    new Date().toISOString().slice(0, 7)
  );

  const typeColors = {
    normal: "primary",
    holiday: "warning",
    night: "secondary",
  };

  const typeLabels = {
    normal: "Thường",
    holiday: "Lễ/Tết",
    night: "Ban đêm",
  };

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

  const fetchOvertimeSummary = async () => {
    if (!employee?.id) {
      setError("Không tìm thấy thông tin nhân viên");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // TODO: Replace with actual API call
      // const response = await overtimeApi.getOvertimeSummary(employee.id, selectedMonth);

      // Mock data for demonstration
      const mockOvertime: OvertimeSummary = {
        month: selectedMonth,
        year: parseInt(selectedMonth.split("-")[0]),
        totalHours: 28,
        totalAmount: 4200000,
        pendingRecords: 1,
        approvedRecords: 4,
        records: [
          {
            id: "1",
            date: "2024-01-05",
            startTime: "18:00",
            endTime: "21:00",
            totalHours: 3,
            type: "normal",
            rate: 1.5,
            amount: 450000,
            reason: "Hoàn thành dự án khẩn cấp",
            status: "approved",
            approvedBy: "Nguyễn Văn A",
            approvedAt: "2024-01-06",
          },
          {
            id: "2",
            date: "2024-01-12",
            startTime: "18:00",
            endTime: "22:00",
            totalHours: 4,
            type: "normal",
            rate: 1.5,
            amount: 600000,
            reason: "Hỗ trợ khách hàng",
            status: "approved",
            approvedBy: "Nguyễn Văn A",
            approvedAt: "2024-01-13",
          },
          {
            id: "3",
            date: "2024-01-20",
            startTime: "08:00",
            endTime: "17:00",
            totalHours: 8,
            type: "holiday",
            rate: 3.0,
            amount: 2400000,
            reason: "Làm việc ngày lễ",
            status: "approved",
            approvedBy: "Nguyễn Văn A",
            approvedAt: "2024-01-21",
          },
          {
            id: "4",
            date: "2024-01-25",
            startTime: "22:00",
            endTime: "02:00",
            totalHours: 4,
            type: "night",
            rate: 2.0,
            amount: 600000,
            reason: "Bảo trì hệ thống",
            status: "approved",
            approvedBy: "Nguyễn Văn A",
            approvedAt: "2024-01-26",
          },
          {
            id: "5",
            date: "2024-01-28",
            startTime: "19:00",
            endTime: "22:00",
            totalHours: 3,
            type: "normal",
            rate: 1.5,
            amount: 450000,
            reason: "Chạy báo cáo cuối tháng",
            status: "pending",
          },
        ],
      };

      setOvertime(mockOvertime);
    } catch (error: any) {
      console.error("Lỗi khi tải giờ làm thêm:", error);
      setError(
        error.response?.data?.errorMessage || "Lỗi kết nối khi tải giờ làm thêm"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    // TODO: Implement export functionality
    alert("Tính năng xuất file sẽ được triển khai sau");
  };

  const handleRequestOvertime = () => {
    // TODO: Implement request overtime functionality
    alert("Tính năng đăng ký làm thêm sẽ được triển khai sau");
  };

  const handleViewDetail = (record: OvertimeRecord) => {
    // TODO: Implement view detail functionality
    console.log("Xem chi tiết:", record);
  };

  const handleEdit = (record: OvertimeRecord) => {
    // TODO: Implement edit functionality
    console.log("Sửa:", record);
  };

  useEffect(() => {
    fetchOvertimeSummary();
  }, [selectedMonth, employee?.id]);

  if (loading) {
    return (
      <Box className="overtime-container">
        <PageToolbar
          breadcrumbs={[
            { label: "Trang chủ", href: "/" },
            { label: "Làm thêm", href: "/employee/overtime" },
            { label: "Giờ làm thêm", active: true },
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
    <Box className="overtime-container">
      <PageToolbar
        breadcrumbs={[
          { label: "Trang chủ", href: "/" },
          { label: "Làm thêm", href: "/employee/overtime" },
          { label: "Giờ làm thêm", active: true },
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
              onClick={fetchOvertimeSummary}
              disabled={loading}
            >
              Làm mới
            </Button>

            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={handleRequestOvertime}
            >
              Đăng ký làm thêm
            </Button>

            <Button
              variant="outlined"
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

      {overtime && (
        <>
          {/* Summary Cards */}
          <Grid container spacing={3} sx={{ mb: 4, width: "100%" }}>
            <Grid item xs={12} sm={6} md={3} sx={{ flex: 1 }}>
              <Card className="summary-card">
                <CardContent>
                  <Box display="flex" alignItems="center" mb={1}>
                    <AccessTime color="primary" sx={{ mr: 1 }} />
                    <Typography color="text.secondary">
                      Tổng giờ làm thêm
                    </Typography>
                  </Box>
                  <Typography variant="h4" color="primary">
                    {overtime.totalHours}
                  </Typography>
                  <Typography variant="body2">giờ</Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3} sx={{ flex: 1 }}>
              <Card className="summary-card">
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Tổng tiền làm thêm
                  </Typography>
                  <Typography variant="h4" color="success.main">
                    {formatCurrency(overtime.totalAmount)}
                  </Typography>
                  <Typography variant="body2">VND</Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3} sx={{ flex: 1 }}>
              <Card className="summary-card">
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Đã duyệt
                  </Typography>
                  <Typography variant="h4" color="success.main">
                    {overtime.approvedRecords}
                  </Typography>
                  <Typography variant="body2">bản ghi</Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3} sx={{ flex: 1 }}>
              <Card className="summary-card">
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Chờ duyệt
                  </Typography>
                  <Typography variant="h4" color="warning.main">
                    {overtime.pendingRecords}
                  </Typography>
                  <Typography variant="body2">bản ghi</Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Overtime Records Table */}
          <Card>
            <CardContent>
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                mb={3}
              >
                <Typography variant="h5" color="primary">
                  <AccessTime sx={{ mr: 1, verticalAlign: "middle" }} />
                  Chi tiết giờ làm thêm tháng {overtime.month.split("-")[1]}/
                  {overtime.month.split("-")[0]}
                </Typography>
              </Box>

              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Ngày</TableCell>
                      <TableCell align="center">Thời gian</TableCell>
                      <TableCell align="center">Số giờ</TableCell>
                      <TableCell align="center">Loại</TableCell>
                      <TableCell align="center">Hệ số</TableCell>
                      <TableCell align="right">Thành tiền</TableCell>
                      <TableCell>Lý do</TableCell>
                      <TableCell align="center">Trạng thái</TableCell>
                      <TableCell align="center">Thao tác</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {overtime.records.map((record) => (
                      <TableRow key={record.id}>
                        <TableCell>
                          {new Date(record.date).toLocaleDateString("vi-VN")}
                        </TableCell>
                        <TableCell align="center">
                          {record.startTime} - {record.endTime}
                        </TableCell>
                        <TableCell align="center">
                          {record.totalHours}h
                        </TableCell>
                        <TableCell align="center">
                          <Chip
                            label={typeLabels[record.type]}
                            color={typeColors[record.type] as any}
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="center">x{record.rate}</TableCell>
                        <TableCell align="right">
                          <Typography fontWeight="medium" color="success.main">
                            {formatCurrency(record.amount)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {record.reason}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Chip
                            label={statusLabels[record.status]}
                            color={statusColors[record.status] as any}
                            size="small"
                          />
                          {record.approvedBy && (
                            <Typography
                              variant="caption"
                              display="block"
                              color="text.secondary"
                            >
                              bởi {record.approvedBy}
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell align="center">
                          <Box display="flex" justifyContent="center" gap={1}>
                            <Tooltip title="Xem chi tiết">
                              <IconButton
                                size="small"
                                color="primary"
                                onClick={() => handleViewDetail(record)}
                              >
                                <Visibility fontSize="small" />
                              </IconButton>
                            </Tooltip>

                            {record.status === "pending" && (
                              <Tooltip title="Sửa">
                                <IconButton
                                  size="small"
                                  color="secondary"
                                  onClick={() => handleEdit(record)}
                                >
                                  <Edit fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              {/* Summary */}
              <Box
                sx={{ mt: 3, p: 2, bgcolor: "primary.light", borderRadius: 1 }}
              >
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="h6" color="white">
                      Tổng kết
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6} textAlign="right">
                    <Typography variant="h6" color="white">
                      {overtime.totalHours} giờ × {formatCurrency(150000)} ={" "}
                      {formatCurrency(overtime.totalAmount)}
                    </Typography>
                  </Grid>
                </Grid>
              </Box>

              {/* Rate Legend */}
              <Box sx={{ mt: 2, p: 2, bgcolor: "grey.50", borderRadius: 1 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Hệ số tính lương làm thêm:
                </Typography>
                <Box display="flex" gap={2} flexWrap="wrap">
                  <Chip label="Thường: 1.5x" color="primary" size="small" />
                  <Chip label="Lễ/Tết: 3.0x" color="warning" size="small" />
                  <Chip label="Ban đêm: 2.0x" color="secondary" size="small" />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </>
      )}
    </Box>
  );
}

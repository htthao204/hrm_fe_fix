// src/pages/employee/AttendanceSummaryPage.tsx
import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  LinearProgress,
  Button,
  Alert,
  FormControl,
  InputLabel,
  Select,
} from "@mui/material";
import {
  Summarize,
  TrendingUp,
  AccessTime,
  Event,
  Refresh,
  Download,
  CalendarMonth,
} from "@mui/icons-material";
import { useAuth } from "../../../../contexts/AuthContext";
import PageToolbar from "../../../../components/PageToolbar";

import "./AttendanceSummaryPage.css";
import {
  attendanceSummaryApi,
  exportAttendanceReport,
  getYearlySummaryFromMonthlyData,
  type AttendanceSummary,
  type MonthlyAttendanceData,
} from "../../../../../api/attendanceSummaryApi";

// Interface cho summary data
interface YearlySummary {
  present_days: number;
  absent_days: number;
  late_days: number;
  early_days: number;
  overtime_hours: number;
  attendance_rate: number;
  average_hours_per_day: number;
  total_working_days: number;
  total_hours: number;
}

const AttendanceSummaryPage: React.FC = () => {
  const { employee } = useAuth();
  const [summary, setSummary] = useState<YearlySummary | null>(null);
  const [monthlyData, setMonthlyData] = useState<MonthlyAttendanceData[]>([]);
  const [year, setYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Helper function để xử lý số an toàn
  const safeNumber = (value: any): number => {
    const num = Number(value);
    return isNaN(num) ? 0 : num;
  };

  // Helper function để format số với toFixed an toàn
  const safeToFixed = (value: any, digits: number = 1): string => {
    const num = safeNumber(value);
    return num.toFixed(digits);
  };

  const fetchSummary = async () => {
    if (!employee?.id) {
      setError("Không tìm thấy thông tin nhân viên");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Sử dụng helper function để lấy thống kê năm
      const response = await getYearlySummaryFromMonthlyData(employee.id, year);
      console.log("Yearly Summary Response:", response);

      if (response.success && response.data) {
        // Đảm bảo tất cả giá trị đều là số hợp lệ
        const summaryData = response.data.summary;
        const processedSummary: YearlySummary = {
          present_days: safeNumber(summaryData.present_days),
          absent_days: safeNumber(summaryData.absent_days),
          late_days: safeNumber(summaryData.late_days),
          early_days: safeNumber(summaryData.early_days),
          overtime_hours: safeNumber(summaryData.overtime_hours),
          attendance_rate: safeNumber(summaryData.attendance_rate),
          average_hours_per_day: safeNumber(summaryData.average_hours_per_day),
          total_working_days: safeNumber(summaryData.total_working_days),
          total_hours: safeNumber(
            summaryData.total_hours || safeNumber(summaryData.present_days) * 8
          ), // Tính tổng giờ nếu không có
        };

        // Xử lý monthly data an toàn
        const processedMonthlyData = response.data.monthly_data.map(
          (month) => ({
            ...month,
            present: safeNumber(month.present),
            late: safeNumber(month.late),
            early: safeNumber(month.early),
            absent: safeNumber(month.absent_days),
            attendance_rate: safeNumber(month.attendance_rate),
            working_days: safeNumber(month.working_days),
          })
        );

        setSummary(processedSummary);
        setMonthlyData(processedMonthlyData);
      } else {
        setError(response.message || "Lỗi khi tải dữ liệu thống kê");
      }
    } catch (error: any) {
      console.error("Lỗi khi tải thống kê công:", error);
      setError(error.message || "Lỗi kết nối khi tải dữ liệu");
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    if (!employee?.id) return;

    try {
      setLoading(true);
      const blob = await exportAttendanceReport(employee.id, year);

      // Tạo URL tải xuống
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.style.display = "none";
      a.href = url;
      a.download = `bao-cao-diem-danh-${year}-${employee.employee_code}.xlsx`;

      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error: any) {
      console.error("Lỗi khi xuất file:", error);
      setError(error.message || "Lỗi khi xuất file báo cáo");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, [year, employee?.id]);

  const calculatePercentage = (value: number, total: number) => {
    return total > 0 ? (value / total) * 100 : 0;
  };

  const years = Array.from(
    { length: 5 },
    (_, i) => new Date().getFullYear() - i
  );

  const getAttendanceRate = () => {
    if (!summary) return 0;
    return summary.attendance_rate;
  };

  if (loading && !summary) {
    return (
      <Box className="attendance-summary-container">
        <PageToolbar
          breadcrumbs={[
            { label: "Trang chủ", href: "/" },
            { label: "Chấm công", href: "/employee/attendance" },
            { label: "Thống kê công", active: true },
          ]}
        />
        <LinearProgress />
      </Box>
    );
  }

  return (
    <Box className="attendance-summary-container">
      <PageToolbar
        breadcrumbs={[
          { label: "Trang chủ", href: "/" },
          { label: "Chấm công", href: "/employee/attendance" },
          { label: "Thống kê công", active: true },
        ]}
        actions={
          <Box display="flex" gap={2} alignItems="center">
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Năm</InputLabel>
              <Select
                value={year}
                label="Năm"
                onChange={(e) => setYear(Number(e.target.value))}
              >
                {years.map((year) => (
                  <MenuItem key={year} value={year}>
                    {year}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={fetchSummary}
              disabled={loading}
            >
              Làm mới
            </Button>

            <Button
              variant="contained"
              startIcon={<Download />}
              onClick={handleExport}
              disabled={loading || !summary}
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

      {!summary && !loading && (
        <Alert severity="info" sx={{ mb: 2 }}>
          Không có dữ liệu thống kê cho năm {year}
        </Alert>
      )}

      {summary && (
        <>
          {/* Summary Cards */}
          <Grid container spacing={3} sx={{ mb: 4, width: "100%" }}>
            <Grid item xs={12} sm={6} md={3} sx={{ flex: 1 }}>
              <Card className="summary-card total-card">
                <CardContent>
                  <Box display="flex" alignItems="center" mb={2}>
                    <Event color="primary" sx={{ mr: 1 }} />
                    <Typography variant="h6" color="primary">
                      Tổng ngày làm việc
                    </Typography>
                  </Box>
                  <Typography variant="h4" color="primary" fontWeight="bold">
                    {summary.total_working_days}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    ngày trong năm
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3} sx={{ flex: 1 }}>
              <Card className="summary-card present-card">
                <CardContent>
                  <Box display="flex" alignItems="center" mb={2}>
                    <TrendingUp color="success" sx={{ mr: 1 }} />
                    <Typography variant="h6" color="success.main">
                      Ngày đi làm
                    </Typography>
                  </Box>
                  <Typography
                    variant="h4"
                    color="success.main"
                    fontWeight="bold"
                  >
                    {summary.present_days}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {safeToFixed(getAttendanceRate(), 1)}% tỷ lệ đi làm
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3} sx={{ flex: 1 }}>
              <Card className="summary-card hours-card">
                <CardContent>
                  <Box display="flex" alignItems="center" mb={2}>
                    <AccessTime color="info" sx={{ mr: 1 }} />
                    <Typography variant="h6" color="info.main">
                      Tổng giờ làm
                    </Typography>
                  </Box>
                  <Typography variant="h4" color="info.main" fontWeight="bold">
                    {safeToFixed(summary.total_hours, 0)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {safeToFixed(summary.average_hours_per_day, 1)}h/ngày
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3} sx={{ flex: 1 }}>
              <Card className="summary-card overtime-card">
                <CardContent>
                  <Box display="flex" alignItems="center" mb={2}>
                    <TrendingUp color="warning" sx={{ mr: 1 }} />
                    <Typography variant="h6" color="warning.main">
                      Làm thêm
                    </Typography>
                  </Box>
                  <Typography
                    variant="h4"
                    color="warning.main"
                    fontWeight="bold"
                  >
                    {safeToFixed(summary.overtime_hours, 1)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    giờ làm thêm
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Detailed Statistics */}
          <Grid container spacing={3} sx={{ width: "100%" }}>
            {/* Attendance Distribution */}
            <Grid item xs={12} md={6} sx={{ flex: 1 }}>
              <Card>
                <CardContent>
                  <Typography variant="h5" gutterBottom color="primary">
                    <Summarize sx={{ mr: 1, verticalAlign: "middle" }} />
                    Phân bổ chấm công
                  </Typography>

                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 3,
                      mt: 2,
                    }}
                  >
                    {/* Present Days */}
                    <Box>
                      <Box display="flex" justifyContent="space-between" mb={1}>
                        <Typography variant="body1" fontWeight="medium">
                          Đúng giờ
                        </Typography>
                        <Typography
                          variant="body1"
                          fontWeight="bold"
                          color="success.main"
                        >
                          {summary.present_days} ngày (
                          {safeToFixed(
                            calculatePercentage(
                              summary.present_days,
                              summary.total_working_days
                            ),
                            1
                          )}
                          %)
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={calculatePercentage(
                          summary.present_days,
                          summary.total_working_days
                        )}
                        color="success"
                        sx={{ height: 8, borderRadius: 4 }}
                      />
                    </Box>

                    {/* Late Days */}
                    <Box>
                      <Box display="flex" justifyContent="space-between" mb={1}>
                        <Typography variant="body1" fontWeight="medium">
                          Đi muộn
                        </Typography>
                        <Typography
                          variant="body1"
                          fontWeight="bold"
                          color="warning.main"
                        >
                          {summary.late_days} ngày (
                          {safeToFixed(
                            calculatePercentage(
                              summary.late_days,
                              summary.total_working_days
                            ),
                            1
                          )}
                          %)
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={calculatePercentage(
                          summary.late_days,
                          summary.total_working_days
                        )}
                        color="warning"
                        sx={{ height: 8, borderRadius: 4 }}
                      />
                    </Box>

                    {/* Early Days */}
                    <Box>
                      <Box display="flex" justifyContent="space-between" mb={1}>
                        <Typography variant="body1" fontWeight="medium">
                          Về sớm
                        </Typography>
                        <Typography
                          variant="body1"
                          fontWeight="bold"
                          color="info.main"
                        >
                          {summary.early_days} ngày (
                          {safeToFixed(
                            calculatePercentage(
                              summary.early_days,
                              summary.total_working_days
                            ),
                            1
                          )}
                          %)
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={calculatePercentage(
                          summary.early_days,
                          summary.total_working_days
                        )}
                        color="info"
                        sx={{ height: 8, borderRadius: 4 }}
                      />
                    </Box>

                    {/* Absent Days */}
                    <Box>
                      <Box display="flex" justifyContent="space-between" mb={1}>
                        <Typography variant="body1" fontWeight="medium">
                          Vắng mặt
                        </Typography>
                        <Typography
                          variant="body1"
                          fontWeight="bold"
                          color="error"
                        >
                          {summary.absent_days} ngày (
                          {safeToFixed(
                            calculatePercentage(
                              summary.absent_days,
                              summary.total_working_days
                            ),
                            1
                          )}
                          %)
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={calculatePercentage(
                          summary.absent_days,
                          summary.total_working_days
                        )}
                        color="error"
                        sx={{ height: 8, borderRadius: 4 }}
                      />
                    </Box>
                  </Box>

                  {/* Summary Stats */}
                  <Box
                    sx={{
                      mt: 3,
                      p: 2,
                      bgcolor: "primary.light",
                      borderRadius: 1,
                    }}
                  >
                    <Typography variant="h6" color="white" gutterBottom>
                      Tổng kết năm {year}
                    </Typography>
                    <Grid container spacing={1}>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="white">
                          Tỷ lệ đi làm:
                        </Typography>
                      </Grid>
                      <Grid item xs={6} textAlign="right">
                        <Typography
                          variant="body2"
                          color="white"
                          fontWeight="bold"
                        >
                          {safeToFixed(getAttendanceRate(), 1)}%
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="white">
                          Giờ công trung bình:
                        </Typography>
                      </Grid>
                      <Grid item xs={6} textAlign="right">
                        <Typography
                          variant="body2"
                          color="white"
                          fontWeight="bold"
                        >
                          {safeToFixed(summary.average_hours_per_day, 1)}h/ngày
                        </Typography>
                      </Grid>
                    </Grid>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            {/* Monthly Overview */}
            <Grid item xs={12} md={6} sx={{ flex: 2.5 }}>
              <Card>
                <CardContent>
                  <Typography variant="h5" gutterBottom color="primary">
                    <CalendarMonth sx={{ mr: 1, verticalAlign: "middle" }} />
                    Theo dõi theo tháng ({year})
                  </Typography>

                  <TableContainer component={Paper} sx={{ mt: 2 }}>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>
                            <strong>Tháng</strong>
                          </TableCell>
                          <TableCell align="center">
                            <strong>Đúng giờ</strong>
                          </TableCell>
                          <TableCell align="center">
                            <strong>Muộn</strong>
                          </TableCell>
                          <TableCell align="center">
                            <strong>Sớm</strong>
                          </TableCell>
                          <TableCell align="center">
                            <strong>Vắng</strong>
                          </TableCell>
                          <TableCell align="center">
                            <strong>Tỷ lệ</strong>
                          </TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {monthlyData.map((month) => (
                          <TableRow key={month.month} hover>
                            <TableCell>
                              <Typography fontWeight="medium">
                                {month.month}
                              </Typography>
                            </TableCell>
                            <TableCell align="center">
                              <Chip
                                label={month.present}
                                color="success"
                                size="small"
                                variant={
                                  month.present > 0 ? "filled" : "outlined"
                                }
                              />
                            </TableCell>
                            <TableCell align="center">
                              <Chip
                                label={month.late}
                                color="warning"
                                size="small"
                                variant={month.late > 0 ? "filled" : "outlined"}
                              />
                            </TableCell>
                            <TableCell align="center">
                              <Chip
                                label={month.early}
                                color="info"
                                size="small"
                                variant={
                                  month.early > 0 ? "filled" : "outlined"
                                }
                              />
                            </TableCell>
                            <TableCell align="center">
                              <Chip
                                label={month.absent}
                                color="error"
                                size="small"
                                variant={
                                  month.absent > 0 ? "filled" : "outlined"
                                }
                              />
                            </TableCell>
                            <TableCell align="center">
                              <Typography
                                variant="body2"
                                fontWeight="bold"
                                color={
                                  month.attendance_rate >= 90
                                    ? "success.main"
                                    : month.attendance_rate >= 80
                                    ? "warning.main"
                                    : "error"
                                }
                              >
                                {safeToFixed(month.attendance_rate, 0)}%
                              </Typography>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>

                  {/* Legend */}
                  <Box
                    sx={{ mt: 2, p: 2, bgcolor: "grey.50", borderRadius: 1 }}
                  >
                    <Typography variant="subtitle2" gutterBottom>
                      Chú thích tỷ lệ đi làm:
                    </Typography>
                    <Box display="flex" gap={2} flexWrap="wrap">
                      <Chip label="≥90%: Tốt" color="success" size="small" />
                      <Chip label="80-89%: Khá" color="warning" size="small" />
                      <Chip
                        label="<80%: Cần cải thiện"
                        color="error"
                        size="small"
                      />
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </>
      )}
    </Box>
  );
};

export default AttendanceSummaryPage;

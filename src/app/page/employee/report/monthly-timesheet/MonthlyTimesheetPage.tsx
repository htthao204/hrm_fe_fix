// src/pages/employee/MonthlyTimesheetPage.tsx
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
  TableChart,
  Download,
  Refresh,
  Visibility,
  CalendarMonth,
} from "@mui/icons-material";

import PageToolbar from "../../../../components/PageToolbar";
import "./MonthlyTimesheetPage.css";
import { useAuth } from "../../../../contexts/AuthContext";

interface TimesheetDay {
  date: string;
  dayOfWeek: string;
  checkIn?: string;
  checkOut?: string;
  totalHours: number;
  status: "present" | "absent" | "late" | "half_day" | "holiday";
  note?: string;
}

interface MonthlyTimesheet {
  month: string;
  year: number;
  totalWorkingDays: number;
  actualWorkingDays: number;
  totalHours: number;
  averageHoursPerDay: number;
  days: TimesheetDay[];
}

export default function MonthlyTimesheetPage() {
  const { employee } = useAuth();
  const [timesheet, setTimesheet] = useState<MonthlyTimesheet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<string>(
    new Date().toISOString().slice(0, 7) // YYYY-MM
  );

  const statusColors = {
    present: "success",
    absent: "error",
    late: "warning",
    half_day: "info",
    holiday: "secondary",
  };

  const statusLabels = {
    present: "Đi làm",
    absent: "Nghỉ",
    late: "Đi muộn",
    half_day: "Nửa ngày",
    holiday: "Lễ/Tết",
  };

  // Generate months for dropdown (last 12 months)
  const generateMonths = () => {
    const months = [];
    const today = new Date();
    for (let i = 0; i < 12; i++) {
      const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
      months.push({
        value: date.toISOString().slice(0, 7),
        label: `Tháng ${date.getMonth() + 1}/${date.getFullYear()}`,
      });
    }
    return months;
  };

  const months = generateMonths();

  const fetchTimesheet = async () => {
    if (!employee?.id) {
      setError("Không tìm thấy thông tin nhân viên");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // TODO: Replace with actual API call
      // const response = await timesheetApi.getMonthlyTimesheet(employee.id, selectedMonth);

      // Mock data for demonstration
      const mockTimesheet: MonthlyTimesheet = {
        month: selectedMonth,
        year: parseInt(selectedMonth.split("-")[0]),
        totalWorkingDays: 22,
        actualWorkingDays: 20,
        totalHours: 160,
        averageHoursPerDay: 8,
        days: generateMockDays(selectedMonth),
      };

      setTimesheet(mockTimesheet);
    } catch (error: any) {
      console.error("Lỗi khi tải bảng công:", error);
      setError(
        error.response?.data?.errorMessage || "Lỗi kết nối khi tải bảng công"
      );
    } finally {
      setLoading(false);
    }
  };

  const generateMockDays = (month: string): TimesheetDay[] => {
    const days: TimesheetDay[] = [];
    const [year, monthNum] = month.split("-").map(Number);
    const daysInMonth = new Date(year, monthNum, 0).getDate();

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, monthNum - 1, day);
      const dayOfWeek = date.getDay();
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      const isHoliday = day === 1 || day === 2; // Mock holidays

      let status: TimesheetDay["status"] = "present";
      let checkIn = "08:00";
      let checkOut = "17:00";
      let totalHours = 8;
      let note = "";

      if (isHoliday) {
        status = "holiday";
        checkIn = undefined;
        checkOut = undefined;
        totalHours = 0;
        note = "Ngày lễ";
      } else if (isWeekend) {
        status = "absent";
        checkIn = undefined;
        checkOut = undefined;
        totalHours = 0;
        note = "Cuối tuần";
      } else if (day === 5) {
        status = "late";
        checkIn = "09:30";
        totalHours = 7.5;
        note = "Đi muộn";
      } else if (day === 10) {
        status = "half_day";
        checkOut = "12:00";
        totalHours = 4;
        note = "Nghỉ buổi chiều";
      } else if (day === 15) {
        status = "absent";
        checkIn = undefined;
        checkOut = undefined;
        totalHours = 0;
        note = "Nghỉ phép";
      }

      days.push({
        date: `${year}-${monthNum.toString().padStart(2, "0")}-${day
          .toString()
          .padStart(2, "0")}`,
        dayOfWeek: getDayOfWeek(dayOfWeek),
        checkIn,
        checkOut,
        totalHours,
        status,
        note,
      });
    }

    return days;
  };

  const getDayOfWeek = (day: number): string => {
    const days = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
    return days[day];
  };

  const handleExport = () => {
    // TODO: Implement export functionality
    alert("Tính năng xuất file sẽ được triển khai sau");
  };

  const handleViewDetail = (day: TimesheetDay) => {
    // TODO: Implement view detail functionality
    console.log("Xem chi tiết ngày:", day);
  };

  useEffect(() => {
    fetchTimesheet();
  }, [selectedMonth, employee?.id]);

  if (loading) {
    return (
      <Box className="timesheet-container">
        <PageToolbar
          breadcrumbs={[
            { label: "Trang chủ", href: "/" },
            { label: "Chấm công", href: "/employee/timesheet" },
            { label: "Bảng công tháng", active: true },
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
    <Box className="timesheet-container">
      <PageToolbar
        breadcrumbs={[
          { label: "Trang chủ", href: "/" },
          { label: "Chấm công", href: "/employee/timesheet" },
          { label: "Bảng công tháng", active: true },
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
              onClick={fetchTimesheet}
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

      {timesheet && (
        <>
          {/* Summary Cards */}
          <Grid container spacing={3} sx={{ mb: 4, width: "100%" }}>
            <Grid item xs={12} sm={6} md={3} sx={{ flex: 1 }}>
              <Card className="summary-card">
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Tổng ngày công
                  </Typography>
                  <Typography variant="h4" color="primary">
                    {timesheet.actualWorkingDays}/{timesheet.totalWorkingDays}
                  </Typography>
                  <Typography variant="body2">ngày làm việc</Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3} sx={{ flex: 1 }}>
              <Card className="summary-card">
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Tổng giờ công
                  </Typography>
                  <Typography variant="h4" color="secondary">
                    {timesheet.totalHours}
                  </Typography>
                  <Typography variant="body2">giờ làm việc</Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3} sx={{ flex: 1 }}>
              <Card className="summary-card">
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Giờ công TB/ngày
                  </Typography>
                  <Typography variant="h4" color="info.main">
                    {timesheet.averageHoursPerDay}
                  </Typography>
                  <Typography variant="body2">giờ/ngày</Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3} sx={{ flex: 1 }}>
              <Card className="summary-card">
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Tỷ lệ đi làm
                  </Typography>
                  <Typography variant="h4" color="success.main">
                    {Math.round(
                      (timesheet.actualWorkingDays /
                        timesheet.totalWorkingDays) *
                        100
                    )}
                    %
                  </Typography>
                  <Typography variant="body2">phần trăm</Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Timesheet Table */}
          <Card>
            <CardContent>
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                mb={3}
              >
                <Typography variant="h5" color="primary">
                  <TableChart sx={{ mr: 1, verticalAlign: "middle" }} />
                  Chi tiết bảng công tháng {timesheet.month.split("-")[1]}/
                  {timesheet.month.split("-")[0]}
                </Typography>
              </Box>

              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Ngày</TableCell>
                      <TableCell>Thứ</TableCell>
                      <TableCell align="center">Giờ vào</TableCell>
                      <TableCell align="center">Giờ ra</TableCell>
                      <TableCell align="center">Tổng giờ</TableCell>
                      <TableCell align="center">Trạng thái</TableCell>
                      <TableCell>Ghi chú</TableCell>
                      <TableCell align="center">Thao tác</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {timesheet.days.map((day) => (
                      <TableRow key={day.date}>
                        <TableCell>{new Date(day.date).getDate()}</TableCell>
                        <TableCell>
                          <Typography
                            color={day.dayOfWeek === "CN" ? "error" : "inherit"}
                            fontWeight={
                              day.dayOfWeek === "CN" ? "bold" : "normal"
                            }
                          >
                            {day.dayOfWeek}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Typography
                            color={day.status === "late" ? "error" : "inherit"}
                            fontWeight={
                              day.status === "late" ? "bold" : "normal"
                            }
                          >
                            {day.checkIn || "-"}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          {day.checkOut || "-"}
                        </TableCell>
                        <TableCell align="center">
                          {day.totalHours > 0 ? `${day.totalHours}h` : "-"}
                        </TableCell>
                        <TableCell align="center">
                          <Chip
                            label={statusLabels[day.status]}
                            color={statusColors[day.status] as any}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {day.note || "-"}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Tooltip title="Xem chi tiết">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => handleViewDetail(day)}
                            >
                              <Visibility fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              {/* Legend */}
              <Box sx={{ mt: 2, p: 2, bgcolor: "grey.50", borderRadius: 1 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Chú thích:
                </Typography>
                <Box display="flex" gap={2} flexWrap="wrap">
                  <Chip label="Đi làm" color="success" size="small" />
                  <Chip label="Nghỉ" color="error" size="small" />
                  <Chip label="Đi muộn" color="warning" size="small" />
                  <Chip label="Nửa ngày" color="info" size="small" />
                  <Chip label="Lễ/Tết" color="secondary" size="small" />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </>
      )}
    </Box>
  );
}

// src/pages/employee/AttendanceHistoryPage.tsx
import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Paper,
  Button,
  Alert,
  CircularProgress,
} from "@mui/material";
import { History, Refresh, Download } from "@mui/icons-material";
import { useAuth } from "../../../../contexts/AuthContext";
import PageToolbar from "../../../../components/PageToolbar";
import AttendanceSearchFilter from "./components/AttendanceSearchFilter";
import {
  handleGetMonthlyAttendance,
  handleExportAttendanceReport,
  handleGetAttendanceSummary,
} from "../../../../../api/faceRecognitionApi";
import "./AttendanceHistoryPage.css";

// Interface cập nhật theo API response
interface CalendarDay {
  actual_hours: number;
  check_in: string | null;
  check_out: string | null;
  date: string;
  day_of_week: string;
  early_minutes: number;
  is_holiday: boolean;
  is_weekend: boolean;
  late_minutes: number;
  notes: string | null;
  status: "present" | "absent" | "weekend" | "holiday";
}

interface AttendanceSummary {
  total_days: number;
  working_days: number;
  present_days: number;
  absent_days: number;
  late_days: number;
  half_days: number;
  holidays: number;
  weekends: number;
  total_actual_hours: number;
  total_hours: number;
  total_late_minutes: number;
  total_early_minutes: number;
  attendance_rate: number;
}

interface MonthlyAttendanceResponse {
  success: boolean;
  data: {
    calendar: CalendarDay[];
    summary: AttendanceSummary;
  };
}

interface AttendanceHistory {
  id: string;
  date: string;
  check_in?: string;
  check_out?: string;
  actual_hours: number;
  status:
    | "present"
    | "late"
    | "early"
    | "absent"
    | "half_day"
    | "weekend"
    | "holiday";
  location: string;
  notes?: string;
  day_of_week?: string;
  is_weekend?: boolean;
  is_holiday?: boolean;
  confidence?: number;
  early_minutes?: number;
  late_minutes?: number;
}

const AttendanceHistoryPage: React.FC = () => {
  const { employee } = useAuth();
  const [attendanceData, setAttendanceData] = useState<AttendanceHistory[]>([]);
  const [filteredData, setFilteredData] = useState<AttendanceHistory[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<AttendanceSummary>({
    total_days: 0,
    working_days: 0,
    present_days: 0,
    absent_days: 0,
    late_days: 0,
    half_days: 0,
    holidays: 0,
    weekends: 0,
    total_actual_hours: 0,
    total_hours: 0,
    total_late_minutes: 0,
    total_early_minutes: 0,
    attendance_rate: 0,
  });

  const [filters, setFilters] = useState({
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    status: "all",
  });

  const statusColors = {
    present: "success",
    late: "warning",
    early: "info",
    absent: "error",
    half_day: "secondary",
    weekend: "default",
    holiday: "default",
  };

  const statusLabels = {
    present: "Đúng giờ",
    late: "Đi muộn",
    early: "Về sớm",
    absent: "Vắng mặt",
    half_day: "Nửa ngày",
    weekend: "Cuối tuần",
    holiday: "Ngày lễ",
  };

  // Gọi API để lấy lịch sử chấm công
  const fetchAttendanceHistory = async () => {
    if (!employee?.id) {
      setError("Không tìm thấy thông tin nhân viên");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      console.log(
        `📅 Fetching attendance for employee ${employee.id}, ${filters.month}/${filters.year}`
      );

      // Sử dụng API monthly attendance
      const response = await handleGetMonthlyAttendance(
        employee.id.toString(),
        filters.year,
        filters.month
      );

      console.log("📊 API Response:", response);

      if (response.success) {
        const calendarData = response.data.calendar;
        const summaryData = response.data.summary;

        // Format dữ liệu từ calendar
        const formattedData: AttendanceHistory[] = calendarData.map(
          (day: CalendarDay) => ({
            id: day.date,
            date: day.date,
            check_in: day.check_in || undefined,
            check_out: day.check_out || undefined,
            actual_hours: day.actual_hours || 0,
            status: day.status,
            location: "Văn phòng",
            notes: day.is_weekend
              ? "Cuối tuần"
              : day.is_holiday
              ? "Ngày lễ"
              : day.notes || "",
            day_of_week: day.day_of_week,
            is_weekend: day.is_weekend,
            is_holiday: day.is_holiday,
            early_minutes: day.early_minutes,
            late_minutes: day.late_minutes,
          })
        );

        setAttendanceData(formattedData);
        setSummary(summaryData);

        console.log(" Data formatted successfully:", {
          totalRecords: formattedData.length,
          summary: summaryData,
        });
      } else {
        throw new Error(response.message || "Lỗi khi tải dữ liệu");
      }
    } catch (error: any) {
      console.error("❌ Lỗi khi tải lịch sử chấm công:", error);
      setError(error.message || "Lỗi kết nối khi tải dữ liệu");
    } finally {
      setLoading(false);
    }
  };

  // Gọi API để lấy summary (alternative)
  const fetchAttendanceSummary = async () => {
    if (!employee?.id) return;

    try {
      const response = await handleGetAttendanceSummary(
        employee.id.toString(),
        filters.year,
        filters.month
      );

      if (response.success) {
        console.log("📈 Summary data:", response.data);
      }
    } catch (error) {
      console.error("Lỗi khi tải summary:", error);
    }
  };

  // Xử lý thay đổi filter
  const handleFilterChange = (newFilters: any) => {
    setFilters(newFilters);
  };

  // Xử lý tìm kiếm
  const handleSearch = () => {
    fetchAttendanceHistory();
  };

  const filterData = () => {
    let filtered = attendanceData;

    // Lọc theo trạng thái
    if (filters.status && filters.status !== "all") {
      filtered = filtered.filter((item) => item.status === filters.status);
    }

    setFilteredData(filtered);
  };

  const handleExport = async () => {
    if (!employee?.id) {
      alert("Không tìm thấy thông tin nhân viên");
      return;
    }

    try {
      const exportFilters = {
        employee_id: employee.id.toString(),
        year: filters.year,
        month: filters.month,
      };

      console.log("📤 Exporting with filters:", exportFilters);

      const blob = await handleExportAttendanceReport(exportFilters);

      // Tạo URL và tải file
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.style.display = "none";
      a.href = url;
      a.download = `bao_cao_cham_cong_${employee.id}_${filters.month}_${filters.year}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);

      console.log(" Export successful");
    } catch (error: any) {
      console.error("❌ Lỗi khi xuất file:", error);
      alert("Lỗi khi xuất file: " + error.message);
    }
  };

  const formatTime = (timeString: string | undefined): string => {
    if (!timeString) return "--:--";
    try {
      const date = new Date(timeString);
      return date.toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "--:--";
    }
  };

  const formatDate = (dateString: string): string => {
    try {
      return new Date(dateString).toLocaleDateString("vi-VN");
    } catch {
      return dateString;
    }
  };

  const getDayName = (dateString: string, dayOfWeek?: string): string => {
    if (dayOfWeek) {
      const dayMap: { [key: string]: string } = {
        Monday: "T2",
        Tuesday: "T3",
        Wednesday: "T4",
        Thursday: "T5",
        Friday: "T6",
        Saturday: "T7",
        Sunday: "CN",
      };
      return dayMap[dayOfWeek] || dayOfWeek;
    }

    const date = new Date(dateString);
    const dayNames = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
    return dayNames[date.getDay()];
  };

  const getStatusDisplay = (day: AttendanceHistory) => {
    if (day.is_weekend) return { status: "weekend", label: "Cuối tuần" };
    if (day.is_holiday) return { status: "holiday", label: "Ngày lễ" };
    if (day.status === "present") {
      if (day.late_minutes && day.late_minutes > 0) {
        return { status: "late", label: `Muộn ${day.late_minutes}p` };
      }
      if (day.early_minutes && day.early_minutes > 0) {
        return { status: "early", label: `Sớm ${day.early_minutes}p` };
      }
      return { status: "present", label: "Đúng giờ" };
    }
    return {
      status: day.status,
      label: statusLabels[day.status] || day.status,
    };
  };

  useEffect(() => {
    fetchAttendanceHistory();
  }, [filters.month, filters.year, employee?.id]);

  useEffect(() => {
    filterData();
  }, [attendanceData, filters.status]);

  if (loading && attendanceData.length === 0) {
    return (
      <Box className="attendance-history-container">
        <PageToolbar
          breadcrumbs={[
            { label: "Trang chủ", href: "/" },
            { label: "Chấm công", href: "/employee/attendance" },
            { label: "Lịch sử điểm danh", active: true },
          ]}
        />
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          height="400px"
          flexDirection="column"
          gap={2}
        >
          <CircularProgress />
          <Typography>Đang tải dữ liệu chấm công...</Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box className="attendance-history-container">
      <PageToolbar
        breadcrumbs={[
          { label: "Trang chủ", href: "/" },
          { label: "Chấm công", href: "/employee/attendance" },
          { label: "Lịch sử điểm danh", active: true },
        ]}
        actions={
          <Box display="flex" gap={2} alignItems="center">
            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={fetchAttendanceHistory}
              disabled={loading}
            >
              {loading ? <CircularProgress size={20} /> : "Làm mới"}
            </Button>

            <Button
              variant="contained"
              startIcon={<Download />}
              onClick={handleExport}
              disabled={loading}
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

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4, width: "100%" }}>
        <Grid
          item
          xs={12}
          sm={6}
          md={3}
          sx={{
            flex: 1,
          }}
        >
          <Card className="summary-card">
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Tổng ngày làm việc
              </Typography>
              <Typography variant="h6" color="primary">
                {summary.working_days}
              </Typography>
              <Typography variant="body2">ngày trong tháng</Typography>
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
          <Card className="summary-card">
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Đi làm
              </Typography>
              <Typography variant="h4" color="success.main">
                {summary.present_days}
              </Typography>
              <Typography variant="body2">
                {summary.attendance_rate > 0
                  ? `(${summary.attendance_rate.toFixed(1)}%)`
                  : "ngày"}
              </Typography>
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
          <Card className="summary-card">
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Vắng mặt
              </Typography>
              <Typography variant="h4" color="error.main">
                {summary.absent_days}
              </Typography>
              <Typography variant="body2">ngày</Typography>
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
          <Card className="summary-card">
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Tổng giờ công
              </Typography>
              <Typography variant="h4" color="info.main">
                {summary.total_hours?.toFixed(1) ||
                  summary.total_actual_hours.toFixed(1)}
              </Typography>
              <Typography variant="body2">giờ làm việc</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* SỬ DỤNG COMPONENT SEARCH FILTER RIÊNG */}
      <AttendanceSearchFilter
        filters={filters}
        onFilterChange={handleFilterChange}
        onSearch={handleSearch}
        loading={loading}
      />

      {/* Attendance Table */}
      <Card>
        <CardContent>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb={3}
          >
            <Typography variant="h5" color="primary">
              <History sx={{ mr: 1, verticalAlign: "middle" }} />
              Chi tiết lịch sử chấm công tháng {filters.month}/{filters.year}
            </Typography>

            <Typography variant="body2" color="text.secondary">
              Tổng: {filteredData.length} ngày
            </Typography>
          </Box>

          <TableContainer component={Paper} sx={{ maxHeight: 600 }}>
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell>
                    <strong>Ngày</strong>
                  </TableCell>
                  <TableCell>
                    <strong>Thứ</strong>
                  </TableCell>
                  <TableCell align="center">
                    <strong>Check-in</strong>
                  </TableCell>
                  <TableCell align="center">
                    <strong>Check-out</strong>
                  </TableCell>
                  <TableCell align="center">
                    <strong>Tổng giờ</strong>
                  </TableCell>
                  <TableCell align="center">
                    <strong>Trạng thái</strong>
                  </TableCell>
                  <TableCell>
                    <strong>Ghi chú</strong>
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredData.map((record) => {
                  const statusDisplay = getStatusDisplay(record);
                  const date = new Date(record.date);
                  const isWeekend = record.is_weekend;
                  const isHoliday = record.is_holiday;

                  return (
                    <TableRow
                      key={record.id}
                      hover
                      sx={{
                        backgroundColor: isWeekend
                          ? "rgba(0, 0, 0, 0.02)"
                          : isHoliday
                          ? "rgba(255, 245, 0, 0.05)"
                          : "inherit",
                      }}
                    >
                      <TableCell>
                        <Typography fontWeight="medium">
                          {formatDate(record.date)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography
                          color={isWeekend ? "error" : "inherit"}
                          fontWeight={isWeekend ? "bold" : "normal"}
                        >
                          {getDayName(record.date, record.day_of_week)}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography
                          color={
                            statusDisplay.status === "late"
                              ? "error"
                              : "inherit"
                          }
                          fontWeight={
                            statusDisplay.status === "late" ? "bold" : "normal"
                          }
                        >
                          {formatTime(record.check_in)}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography
                          color={
                            statusDisplay.status === "early"
                              ? "warning.main"
                              : "inherit"
                          }
                          fontWeight={
                            statusDisplay.status === "early" ? "bold" : "normal"
                          }
                        >
                          {formatTime(record.check_out)}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography fontWeight="medium">
                          {record.actual_hours > 0
                            ? `${record.actual_hours.toFixed(1)}h`
                            : "--"}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={statusDisplay.label}
                          color={statusColors[statusDisplay.status] as any}
                          size="small"
                          variant={
                            isWeekend || isHoliday ? "outlined" : "filled"
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {record.notes || "-"}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  );
                })}

                {filteredData.length === 0 && !loading && (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                      <Typography
                        variant="h6"
                        color="text.secondary"
                        gutterBottom
                      >
                        Không có dữ liệu chấm công
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {filters.status !== "all"
                          ? "Không có dữ liệu phù hợp với bộ lọc đã chọn"
                          : "Hãy thử thay đổi bộ lọc hoặc chọn tháng khác"}
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Loading indicator */}
          {loading && (
            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              py={3}
            >
              <CircularProgress size={24} />
              <Typography variant="body2" sx={{ ml: 2 }}>
                Đang tải dữ liệu...
              </Typography>
            </Box>
          )}

          {/* Legend */}
          <Box sx={{ mt: 2, p: 2, bgcolor: "grey.50", borderRadius: 1 }}>
            <Typography variant="subtitle2" gutterBottom>
              Chú thích trạng thái:
            </Typography>
            <Box display="flex" gap={1} flexWrap="wrap">
              <Chip label="Đúng giờ" color="success" size="small" />
              <Chip label="Đi muộn" color="warning" size="small" />
              <Chip label="Về sớm" color="info" size="small" />
              <Chip label="Vắng mặt" color="error" size="small" />
              <Chip label="Cuối tuần" variant="outlined" size="small" />
              <Chip label="Ngày lễ" variant="outlined" size="small" />
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default AttendanceHistoryPage;

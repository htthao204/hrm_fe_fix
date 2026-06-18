import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  Alert,
} from "@mui/material";
import {
  Download,
  Upload,
  Notifications,
  Warning,
  Error,
  Info,
} from "@mui/icons-material";

import "./AttendanceAlertPage.css";
import AlertToolbar from "./components/AlertToolbar";
import AlertSearchFilter from "./components/AlertSearchFilter";
import AlertTable from "./components/AlertTable";
import AlertGridView from "./components/AlertGridView";
import { alertApi } from "../services/alertApi";
import type { AttendanceAlert } from "../../../../types/alertAttendanceType";
interface SearchFilters {
  employeeName: string;
  department: string;
  alertType: string;
  severity: string;
  status: string;
  dateRange: string;
}

interface AlertStats {
  critical: number;
  warning: number;
  info: number;
  unread: number;
  total: number;
}

export default function AttendanceAlertPage() {
  const [data, setData] = useState<AttendanceAlert[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [view, setView] = useState<"list" | "module">("list");
  const [stats, setStats] = useState<AlertStats>({
    critical: 0,
    warning: 0,
    info: 0,
    unread: 0,
    total: 0,
  });
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [searchFilters, setSearchFilters] = useState<SearchFilters>({
    employeeName: "",
    department: "",
    alertType: "",
    severity: "",
    status: "",
    dateRange: "",
  });
  const [searchLoading, setSearchLoading] = useState<boolean>(false);

  const alertTypes = [
    "Đi muộn nhiều",
    "Về sớm nhiều",
    "Không check-in",
    "Không check-out",
    "Giờ làm thiếu",
    "Overtime quá mức",
    "Làm việc ngày lễ",
    "Chấm công bất thường",
  ];

  const severities = ["Critical", "Warning", "Info"];
  const departments = ["Kinh doanh", "Kỹ thuật", "Nhân sự", "Kế toán"];
  const statuses = ["Chưa xử lý", "Đang xử lý", "Đã xử lý"];

  const fetchAlerts = async (
    filters: Partial<SearchFilters> = {}
  ): Promise<void> => {
    try {
      const res = await alertApi.getAllPaging(page, pageSize);

      if (res.data.success) {
        const { data: alerts, totalItems } = res.data;

        let filteredData = alerts;

        if (filters.employeeName) {
          filteredData = filteredData.filter((alert: AttendanceAlert) =>
            alert.employeeName
              .toLowerCase()
              .includes(filters.employeeName!.toLowerCase())
          );
        }

        if (filters.department) {
          filteredData = filteredData.filter(
            (alert: AttendanceAlert) => alert.department === filters.department
          );
        }

        if (filters.alertType) {
          filteredData = filteredData.filter(
            (alert: AttendanceAlert) => alert.alertType === filters.alertType
          );
        }

        if (filters.severity) {
          filteredData = filteredData.filter(
            (alert: AttendanceAlert) => alert.severity === filters.severity
          );
        }

        if (filters.status) {
          filteredData = filteredData.filter(
            (alert: AttendanceAlert) => alert.status === filters.status
          );
        }

        if (filters.dateRange) {
          filteredData = filteredData.filter((alert: AttendanceAlert) => {
            const alertDate = new Date(alert.alertDate);
            return isDateInRange(alertDate, filters.dateRange!);
          });
        }

        setData(filteredData);
        setTotal(totalItems);
        calculateStats(filteredData);
      } else {
        console.error("Lỗi từ server:", res.data.message);
        setData([]);
        setTotal(0);
      }
    } catch (error) {
      console.error("Lỗi tải danh sách cảnh báo:", error);
      setData([]);
      setTotal(0);
    }
  };

  const calculateStats = (alerts: AttendanceAlert[]) => {
    const newStats = {
      critical: alerts.filter((a) => a.severity === "Critical").length,
      warning: alerts.filter((a) => a.severity === "Warning").length,
      info: alerts.filter((a) => a.severity === "Info").length,
      unread: alerts.filter((a) => !a.isRead).length,
      total: alerts.length,
    };

    setStats(newStats);
  };

  const isDateInRange = (date: Date, range: string): boolean => {
    const today = new Date();
    const alertDate = new Date(date);

    switch (range) {
      case "Hôm nay":
        return alertDate.toDateString() === today.toDateString();
      case "24h qua":
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        return alertDate >= yesterday;
      case "Tuần này":
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay());
        const endOfWeek = new Date(today);
        endOfWeek.setDate(today.getDate() + (6 - today.getDay()));
        return alertDate >= startOfWeek && alertDate <= endOfWeek;
      case "Tháng này":
        return (
          alertDate.getMonth() === today.getMonth() &&
          alertDate.getFullYear() === today.getFullYear()
        );
      default:
        return true;
    }
  };

  useEffect(() => {
    fetchAlerts(searchFilters);
  }, [page, pageSize]);

  const handleSearch = async (): Promise<void> => {
    setSearchLoading(true);
    setPage(1);
    await fetchAlerts(searchFilters);
    setSearchLoading(false);
  };

  const handleFilterChange = (newFilters: Record<string, any>): void => {
    setSearchFilters(newFilters as SearchFilters);
  };

  const handleMarkAsRead = async (alert: AttendanceAlert): Promise<void> => {
    try {
      await alertApi.markAsRead(alert.id);
      fetchAlerts(searchFilters);
    } catch (error) {
      console.error("Lỗi khi đánh dấu đã đọc:", error);
      alert("Không thể đánh dấu đã đọc. Vui lòng thử lại!");
    }
  };

  const handleMarkAllAsRead = async (): Promise<void> => {
    try {
      await alertApi.markAllAsRead();
      alert("Đã đánh dấu tất cả cảnh báo là đã đọc!");
      fetchAlerts(searchFilters);
    } catch (error) {
      console.error("Lỗi khi đánh dấu tất cả đã đọc:", error);
      alert("Không thể đánh dấu đã đọc. Vui lòng thử lại!");
    }
  };

  const handleUpdateStatus = async (
    alert: AttendanceAlert,
    newStatus: string
  ): Promise<void> => {
    try {
      await alertApi.updateStatus(alert.id, newStatus);
      fetchAlerts(searchFilters);
    } catch (error) {
      console.error("Lỗi khi cập nhật trạng thái:", error);
      alert("Không thể cập nhật trạng thái. Vui lòng thử lại!");
    }
  };

  const handleAddNote = async (
    alert: AttendanceAlert,
    note: string
  ): Promise<void> => {
    try {
      await alertApi.addNote(alert.id, note);
      alert("Thêm ghi chú thành công!");
      fetchAlerts(searchFilters);
    } catch (error) {
      console.error("Lỗi khi thêm ghi chú:", error);
      alert("Không thể thêm ghi chú. Vui lòng thử lại!");
    }
  };

  const handlePageChange = (newPage: number): void => {
    setPage(newPage);
  };

  const handlePageSizeChange = (newSize: number): void => {
    setPageSize(newSize);
    setPage(1);
  };

  // Toolbar actions
  const toolbarActions: React.ReactNode = (
    <>
      <Button variant="outlined" startIcon={<Download />} size="medium">
        Xuất báo cáo
      </Button>
      <Button
        variant="contained"
        startIcon={<Notifications />}
        size="medium"
        onClick={handleMarkAllAsRead}
        disabled={stats.unread === 0}
      >
        Đánh dấu đã đọc ({stats.unread})
      </Button>
    </>
  );

  return (
    <Box className="alert-container">
      {/* Global Alert Banner */}
      {stats.critical > 0 && (
        <Box className="global-alert-banner">
          <Alert
            severity="error"
            icon={<Error />}
            action={
              <Button
                color="inherit"
                size="small"
                onClick={handleMarkAllAsRead}
              >
                Đánh dấu đã đọc
              </Button>
            }
          >
            Có {stats.critical} cảnh báo nghiêm trọng cần xử lý ngay!
          </Alert>
        </Box>
      )}

      {/* Search Filter */}
      <AlertSearchFilter
        filters={searchFilters}
        onFilterChange={handleFilterChange}
        onSearch={handleSearch}
        loading={searchLoading}
        alertTypes={alertTypes}
        departments={departments}
        severities={severities}
        statuses={statuses}
      />

      {/* Main Content */}
      <Box className="alert-main">
        <Box className="alert-layout">
          {/* Table view */}
          {view === "list" && (
            <AlertTable
              data={data}
              page={page}
              pageSize={pageSize}
              total={total}
              onMarkAsRead={handleMarkAsRead}
              onUpdateStatus={handleUpdateStatus}
              onAddNote={handleAddNote}
              onPageChange={handlePageChange}
              onPageSizeChange={handlePageSizeChange}
            />
          )}

          {/* Card view */}
          {view === "module" && (
            <AlertGridView
              data={data}
              page={page}
              pageSize={pageSize}
              total={total}
              onMarkAsRead={handleMarkAsRead}
              onUpdateStatus={handleUpdateStatus}
              onAddNote={handleAddNote}
              onPageChange={handlePageChange}
              onPageSizeChange={handlePageSizeChange}
            />
          )}
        </Box>
      </Box>
    </Box>
  );
}

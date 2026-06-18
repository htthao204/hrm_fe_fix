// src/pages/attendance-history/AttendanceHistoryPage.tsx
import { useEffect, useState, useCallback } from "react";
import {
  Box,
  Alert,
  CircularProgress,
  Card,
  CardContent,
  Grid,
  Typography,
  Button,
} from "@mui/material";
import {
  Download,
  Upload,
  Schedule,
  AccessTime,
  EventAvailable,
  EventBusy,
  Delete,
} from "@mui/icons-material";
import AttendanceHistorySearchFilter from "./components/AttendanceHistorySearchFilter";
import AttendanceHistoryTable from "./components/AttendanceHistoryTable";
import "./AttendanceHistoryPage.css";
import { attendanceLogApi } from "../../../../api/attendanceLogApi";
import AttendanceToolbar from "../components/AttendanceToolbar";

// Interface cho API response
interface ApiAttendanceLog {
  id: number;
  employeeId: number;
  logTime: string;
  action: "CHECKIN" | "CHECKOUT";
  source: string;
  status: string;
  location: string;
  deviceId: string | null;
  notes: string | null;
  createdAt: string;
  logEmployee: {
    id: number;
    fullName: string;
    employeeCode: string;
    department_id: number;
    position_id: number;
    department: {
      id: number;
      departmentName: string;
      description: string;
    } | null;
    position: {
      id: number;
      positionName: string;
      description: string;
    } | null;
  } | null;
}

export interface AttendanceRecord {
  id: string; // Đã đổi từ number? thành string để phù hợp với selectedRows
  employeeId: number;
  employeeName: string;
  employeeCode: string; // 🆕 Thêm employeeCode
  department: string;
  position: string;
  date: string;
  checkIn: string;
  checkOut: string;
  totalHours: number;
  lateMinutes: number;
  earlyMinutes: number;
  overtimeHours: number;
  status: "present" | "absent" | "late" | "halfday" | "holiday";
  notes?: string;
  workShift: string;
  actualHours: number;
  source?: string; // 🆕 Thêm source từ API
  location?: string; // 🆕 Thêm location từ API
}

interface Stats {
  totalRecords: number;
  presentDays: number;
  absentDays: number;
  lateDays: number;
  totalWorkingHours: number;
  averageHours: number;
  overtimeTotal: number;
}

interface ApiResponse {
  success: boolean;
  data: ApiAttendanceLog[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
}

export default function AttendanceHistoryPage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [filtered, setFiltered] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState<Stats>({
    totalRecords: 0,
    presentDays: 0,
    absentDays: 0,
    lateDays: 0,
    totalWorkingHours: 0,
    averageHours: 0,
    overtimeTotal: 0,
  });

  const [filters, setFilters] = useState<Record<string, any>>({
    employeeName: "",
    department: "",
    dateRange: "",
    status: "",
    startDate: "",
    endDate: "",
  });

  const [alert, setAlert] = useState<{
    type: "success" | "error";
    msg: string;
  } | null>(null);

  // 🆕 THÊM: State cho selected rows
  const [selectedRows, setSelectedRows] = useState<string[]>([]);

  /* ---------- CONSTANTS ---------- */
  // 🟢 SỬA: Cập nhật departments dựa trên API response
  const departments = [
    "Công Nghệ Thông Tin",
    "Kế Toán",
    "Nhân Sự",
    "Marketing",
    "Kinh doanh",
    "Kỹ thuật",
  ];

  const statuses = [
    { value: "present", label: "Có mặt", color: "#4caf50" },
    { value: "absent", label: "Vắng mặt", color: "#f44336" },
    { value: "late", label: "Đi muộn", color: "#ff9800" },
    { value: "halfday", label: "Nửa ngày", color: "#9c27b0" },
    { value: "holiday", label: "Ngày lễ", color: "#2196f3" },
  ];

  /* ---------- HELPERS ---------- */
  const getStatusInfo = (status: string) =>
    statuses.find((s) => s.value === status) ?? statuses[0];

  const showAlert = (type: "success" | "error", msg: string) => {
    setAlert({ type, msg });
    setTimeout(() => setAlert(null), 3000);
  };

  const calculateStats = (data: AttendanceRecord[]) => {
    const newStats = {
      totalRecords: data.length,
      presentDays: data.filter((r) => r.status === "present").length,
      absentDays: data.filter((r) => r.status === "absent").length,
      lateDays: data.filter((r) => r.status === "late").length,
      totalWorkingHours: data.reduce((sum, r) => sum + r.totalHours, 0),
      averageHours:
        data.length > 0
          ? Number(
              (
                data.reduce((sum, r) => sum + r.totalHours, 0) / data.length
              ).toFixed(1)
            )
          : 0,
      overtimeTotal: data.reduce((sum, r) => sum + r.overtimeHours, 0),
    };
    setStats(newStats);
  };

  // 🆕 THÊM: Hàm xóa nhiều bản ghi
  const handleDeleteMultiple = async (): Promise<void> => {
    if (selectedRows.length === 0) {
      showAlert("error", "Vui lòng chọn ít nhất một bản ghi để xóa");
      return;
    }

    if (
      window.confirm(
        `Bạn có chắc muốn xóa ${selectedRows.length} bản ghi chấm công?`
      )
    ) {
      try {
        // Giả sử API có endpoint để xóa nhiều attendance log
        await Promise.all(
          selectedRows.map((id) => attendanceLogApi.delete(id))
        );
        showAlert(
          "success",
          `Đã xóa ${selectedRows.length} bản ghi thành công!`
        );
        setSelectedRows([]);
        loadData(); // Reload data
      } catch (error) {
        console.error("Lỗi khi xoá nhiều bản ghi chấm công:", error);
        showAlert("error", "Không thể xoá bản ghi. Vui lòng thử lại!");
      }
    }
  };

  // 🟢 SỬA: Hàm chuyển đổi từ API response sang AttendanceRecord
  const transformApiDataToRecords = (
    apiData: ApiAttendanceLog[]
  ): AttendanceRecord[] => {
    // Nhóm các log theo employee và ngày
    const groupedData: Record<string, ApiAttendanceLog[]> = {};

    apiData.forEach((log) => {
      const date = new Date(log.logTime).toISOString().split("T")[0];
      const key = `${log.employeeId}-${date}`;

      if (!groupedData[key]) {
        groupedData[key] = [];
      }
      groupedData[key].push(log);
    });

    // Chuyển đổi thành AttendanceRecord
    const transformedRecords = Object.values(groupedData).map((logs, index) => {
      const checkInLog = logs.find((log) => log.action === "CHECKIN");
      const checkOutLog = logs.find((log) => log.action === "CHECKOUT");
      const firstLog = logs[0];
      const logEmployee = firstLog.logEmployee;

      // 🟢 Lấy thông tin từ API response
      const employeeName =
        logEmployee?.fullName || `Nhân viên ${firstLog.employeeId}`;
      const employeeCode =
        logEmployee?.employeeCode || `NV${firstLog.employeeId}`;
      const department =
        logEmployee?.department?.departmentName || "Chưa có dữ liệu";
      const position = logEmployee?.position?.positionName || "Chưa có dữ liệu";

      // Tính toán thời gian
      const checkInTime = checkInLog
        ? new Date(checkInLog.logTime).toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          })
        : "";

      const checkOutTime = checkOutLog
        ? new Date(checkOutLog.logTime).toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          })
        : "";

      // Tính tổng giờ làm
      let totalHours = 0;
      if (checkInLog && checkOutLog) {
        const startTime = new Date(checkInLog.logTime).getTime();
        const endTime = new Date(checkOutLog.logTime).getTime();
        totalHours = (endTime - startTime) / (1000 * 60 * 60);
      }

      // 🟢 Xác định status dựa trên status từ API
      let status: AttendanceRecord["status"] = "present";
      if (firstLog.status === "SUCCESS") {
        status = "present";
      } else if (firstLog.status === "LATE") {
        status = "late";
      } else if (firstLog.status === "ABSENT") {
        status = "absent";
      } else if (firstLog.status === "FAILED") {
        status = "absent";
      }

      // Tính toán phút muộn/sớm
      const lateMinutes = firstLog.status === "LATE" ? 15 : 0;
      const earlyMinutes = firstLog.status === "EARLY" ? 10 : 0;

      // Tính giờ tăng ca (giả sử 8h là giờ làm chuẩn)
      const overtimeHours = totalHours > 8 ? totalHours - 8 : 0;

      return {
        id: `attendance-${firstLog.id}`, // Sử dụng id từ API
        employeeId: firstLog.employeeId,
        employeeName,
        employeeCode, // 🆕 Thêm employeeCode
        department,
        position,
        date: new Date(firstLog.logTime).toISOString().split("T")[0],
        checkIn: checkInTime,
        checkOut: checkOutTime,
        totalHours: Math.max(0, totalHours),
        lateMinutes,
        earlyMinutes,
        overtimeHours,
        status,
        workShift: "Chưa có dữ liệu", // Cần API riêng để lấy thông tin ca làm
        actualHours: Math.max(0, totalHours),
        notes: firstLog.notes || undefined,
        source: firstLog.source, // 🆕 Thêm source
        location: firstLog.location, // 🆕 Thêm location
      };
    });

    return transformedRecords;
  };

  /* ---------- API CALLS ---------- */
  const loadData = useCallback(
    async (searchFilters?: any) => {
      setLoading(true);
      try {
        const apiFilters: any = {
          employeeName: searchFilters?.employeeName || filters.employeeName,
          startDate: searchFilters?.startDate || filters.startDate,
          endDate: searchFilters?.endDate || filters.endDate,
          page: page,
          pageSize: pageSize,
        };

        // 🟢 Gọi API với đúng tham số
        const response = await attendanceLogApi.getAllPaging(
          apiFilters.page || page,
          apiFilters.pageSize || pageSize,
          {
            employeeName: apiFilters.employeeName,
            startDate: apiFilters.startDate,
            endDate: apiFilters.endDate,
          }
        );

        console.log("API Response:", response.data); // Debug log

        if (response.data && response.data.success) {
          const apiData = response.data.data || [];
          const transformedData = transformApiDataToRecords(apiData);

          console.log("Transformed data:", transformedData); // Debug log

          setRecords(transformedData);
          setFiltered(transformedData);
          setTotal(response.data.totalItems || transformedData.length);
          calculateStats(transformedData);
          setSelectedRows([]); // 🆕 Reset selected rows khi load data mới
        } else {
          throw new Error(response.data?.error || "Lỗi tải dữ liệu");
        }
      } catch (error: any) {
        console.error("Lỗi tải dữ liệu lịch sử chấm công:", error);
        showAlert(
          "error",
          `Không thể tải dữ liệu lịch sử chấm công: ${
            error.message || "Lỗi không xác định"
          }`
        );
        setRecords([]);
        setFiltered([]);
        setTotal(0);
        setSelectedRows([]); // 🆕 Reset selected rows khi có lỗi
      } finally {
        setLoading(false);
      }
    },
    [page, pageSize, filters]
  );

  // Load data khi page hoặc pageSize thay đổi
  useEffect(() => {
    loadData();
  }, [page, pageSize]);

  // Filter locally (client-side) cho các filter đơn giản
  useEffect(() => {
    let result = [...records];

    if (filters.employeeName) {
      result = result.filter(
        (r) =>
          r.employeeName
            .toLowerCase()
            .includes(filters.employeeName.toLowerCase()) ||
          r.employeeCode
            .toLowerCase()
            .includes(filters.employeeName.toLowerCase())
      );
    }

    if (filters.department && filters.department !== "all") {
      result = result.filter((r) => r.department === filters.department);
    }

    if (filters.status && filters.status !== "all") {
      result = result.filter((r) => r.status === filters.status);
    }

    // 🟢 Xử lý date range filter
    if (filters.dateRange) {
      const today = new Date();
      result = result.filter((record) => {
        const recordDate = new Date(record.date);

        switch (filters.dateRange) {
          case "Hôm nay":
            return recordDate.toDateString() === today.toDateString();
          case "Tuần này":
            const startOfWeek = new Date(today);
            startOfWeek.setDate(today.getDate() - today.getDay());
            const endOfWeek = new Date(today);
            endOfWeek.setDate(today.getDate() + (6 - today.getDay()));
            return recordDate >= startOfWeek && recordDate <= endOfWeek;
          case "Tháng này":
            return (
              recordDate.getMonth() === today.getMonth() &&
              recordDate.getFullYear() === today.getFullYear()
            );
          case "Tháng trước":
            const lastMonth = new Date(
              today.getFullYear(),
              today.getMonth() - 1,
              1
            );
            const endOfLastMonth = new Date(
              today.getFullYear(),
              today.getMonth(),
              0
            );
            return recordDate >= lastMonth && recordDate <= endOfLastMonth;
          default:
            return true;
        }
      });
    }

    setFiltered(result);
    setTotal(result.length);
    setPage(1);
    calculateStats(result);
    setSelectedRows([]); // 🆕 Reset selected rows khi filter
  }, [
    records,
    filters.employeeName,
    filters.department,
    filters.status,
    filters.dateRange,
  ]);

  const handleSearch = async () => {
    setSearchLoading(true);
    await loadData(filters);
    setSearchLoading(false);
  };

  const handleExport = async () => {
    try {
      const response = await attendanceLogApi.exportExcel({
        employeeName: filters.employeeName,
        startDate: filters.startDate,
        endDate: filters.endDate,
        status: filters.status,
      });

      // Tạo URL tải file
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `attendance-history-${new Date().toISOString().split("T")[0]}.xlsx`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      showAlert("success", "Đã xuất dữ liệu lịch sử chấm công thành công");
    } catch (error) {
      console.error("Lỗi xuất dữ liệu:", error);
      showAlert("error", "Xuất dữ liệu thất bại");
    }
  };

  const handlePageChange = (newPage: number): void => {
    setPage(newPage);
  };

  const handlePageSizeChange = (newSize: number): void => {
    setPageSize(newSize);
    setPage(1);
  };

  // 🆕 THÊM: Toolbar actions tương tự DepartmentPage
  const toolbarActions: React.ReactNode = (
    <>
      <Button
        variant="outlined"
        startIcon={<Download />}
        size="medium"
        onClick={handleExport}
        disabled={loading}
      >
        Xuất file
      </Button>

      {selectedRows.length > 0 && (
        <Button
          variant="outlined"
          startIcon={<Delete />}
          size="medium"
          color="error"
          onClick={handleDeleteMultiple}
          disabled={loading}
        >
          Xóa ({selectedRows.length})
        </Button>
      )}
    </>
  );

  /* ---------- RENDER ---------- */
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  if (loading && records.length === 0) {
    return (
      <Box className="attendance-history-page">
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          minHeight="400px"
        >
          <CircularProgress />
          <Typography ml={2}>Đang tải dữ liệu lịch sử chấm công...</Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box className="attendance-history-page">
      {/* 🆕 THÊM: AttendanceToolbar với actions */}
      <AttendanceToolbar actions={toolbarActions} />

      <AttendanceHistorySearchFilter
        filters={filters}
        onFilterChange={setFilters}
        onSearch={handleSearch}
        loading={searchLoading}
        departments={departments}
        statuses={statuses}
      />

      {alert && (
        <Alert
          severity={alert.type}
          sx={{ mb: 2 }}
          className="attendance-history-alert"
          onClose={() => setAlert(null)}
        >
          {alert.msg}
        </Alert>
      )}

      <Box className="attendance-history-table-container">
        <AttendanceHistoryTable
          data={paginated}
          page={page}
          pageSize={pageSize}
          total={total}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          getStatusInfo={getStatusInfo}
          selectedRows={selectedRows}
          onSelectedRowsChange={setSelectedRows}
          loading={loading}
        />
      </Box>
    </Box>
  );
}

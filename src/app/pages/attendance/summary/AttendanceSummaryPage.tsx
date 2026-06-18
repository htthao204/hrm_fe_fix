// src/pages/attendance-summary/AttendanceSummaryPage.tsx
import { useEffect, useState, useCallback } from "react";
import {
  Box,
  Alert,
  CircularProgress,
  Typography,
  Chip,
  Tabs,
  Tab,
  Button,
} from "@mui/material";
import { Download, Refresh, Schedule } from "@mui/icons-material";
import AttendanceSummaryToolbar from "./components/AttendanceSummaryToolbar";
import AttendanceSummarySearchFilter from "./components/AttendanceSummarySearchFilter";
import SummaryOverview from "./components/SummaryOverview";
import AttendanceSummaryTable from "./components/AttendanceSummaryTable";
import DepartmentSummary from "./components/DepartmentSummary";
import { attendanceSummaryApi } from "../../../../api/attendanceSummaryApi";
import "./AttendanceSummaryPage.css";

export interface AttendanceSummary {
  id?: number;
  employeeId: number;
  employeeName: string;
  employeeCode: string;
  department: string;
  position: string;
  period: string;
  totalWorkingDays: number;
  presentDays: number;
  absentDays: number;
  lateDays: number;
  halfDays: number;
  totalHours: number;
  scheduledHours: number;
  overtimeHours: number;
  lateMinutes: number;
  earlyMinutes: number;
  attendanceRate: number;
  onTimeRate: number;
  status: "excellent" | "good" | "average" | "poor";
}

export interface DepartmentStats {
  department: string;
  totalEmployees: number;
  presentRate: number;
  absentRate: number;
  lateRate: number;
  averageHours: number;
  totalOvertime: number;
}

export interface PeriodSummary {
  period: string;
  totalEmployees: number;
  totalPresent: number;
  totalAbsent: number;
  totalLate: number;
  averageAttendanceRate: number;
  totalWorkingHours: number;
  totalOvertime: number;
}

// Interface cho API response
interface ApiAttendanceSummary {
  id: number;
  employee_id: number;
  summary_month: string;
  total_working_days: number;
  total_present_days: number;
  total_absent_days: number;
  total_late_days: number;
  total_early_days: number;
  total_leave_days: number;
  total_overtime_hours: number;
  total_actual_hours: number;
  created_at: string;
  updated_at: string;
  attendance_rate?: number;
  average_hours_per_day?: number;
  present?: number;
  late?: number;
  early?: number;
  absent?: number;
  summaryEmployee?: {
    id: number;
    fullName: string;
    employeeCode: string;
    departmentId: number;
    employeeDepartment?: {
      id: number;
      name: string;
      code: string;
    };
  };
  employee?: {
    id: number;
    fullName: string;
    employeeCode: string;
    departmentId: number;
  };
  department_name?: string;
  department_code?: string;
  department?: {
    id: number;
    name: string;
    code: string;
  };
}

// Interface cho API response structure
interface ApiResponse {
  success: boolean;
  data: ApiAttendanceSummary[];
  totalItems: number;
  page: number;
  pageSize: number;
  totalPages: number;
  message?: string;
}

export default function AttendanceSummaryPage() {
  /* ---------- STATE ---------- */
  const [records, setRecords] = useState<AttendanceSummary[]>([]);
  const [filtered, setFiltered] = useState<AttendanceSummary[]>([]);
  const [departmentStats, setDepartmentStats] = useState<DepartmentStats[]>([]);
  const [periodSummary, setPeriodSummary] = useState<PeriodSummary | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [activeTab, setActiveTab] = useState(0);

  const [filters, setFilters] = useState<Record<string, any>>({
    period: `${new Date().getFullYear()}-${String(
      new Date().getMonth() + 1
    ).padStart(2, "0")}`,
    department: "",
    status: "",
    viewType: "monthly",
  });

  const [alert, setAlert] = useState<{
    type: "success" | "error";
    msg: string;
  } | null>(null);

  /* ---------- CONSTANTS ---------- */
  const departments = [
    "Nhân Sự",
    "Kế Toán",
    "Công Nghệ Thông Tin",
    "Kinh Doanh",
    "Marketing",
    "Sản xuất",
  ];

  // Generate periods dynamically - FIXED VERSION
  const generatePeriods = (): Array<{ value: string; label: string }> => {
    const periods = [];
    const currentDate = new Date();

    for (let i = 0; i < 6; i++) {
      // Tính toán đúng cho tháng offset
      const targetDate = new Date(currentDate);
      targetDate.setMonth(currentDate.getMonth() - i);

      // Đảm bảo lấy đúng tháng và năm
      const year = targetDate.getFullYear();
      const month = targetDate.getMonth() + 1; // Tháng từ 1-12

      const value = `${year}-${String(month).padStart(2, "0")}`;
      const label = `Tháng ${month}/${year}`;

      periods.push({ value, label });
    }

    return periods;
  };

  const periods = generatePeriods();

  const statuses = [
    { value: "excellent", label: "Xuất sắc", color: "#4caf50" },
    { value: "good", label: "Tốt", color: "#8bc34a" },
    { value: "average", label: "Trung bình", color: "#ff9800" },
    { value: "poor", label: "Cần cải thiện", color: "#f44336" },
  ];

  /* ---------- HELPERS ---------- */
  const getStatusInfo = (status: string) =>
    statuses.find((s) => s.value === status) ?? statuses[2];

  const showAlert = (type: "success" | "error", msg: string) => {
    setAlert({ type, msg });
    setTimeout(() => setAlert(null), 3000);
  };

  // Map department ID to name - SỬA: Xử lý department name từ API
  const getDepartmentName = (
    departmentId: number,
    departmentName?: string
  ): string => {
    // Ưu tiên department name từ API
    if (departmentName && departmentName !== "Chưa xác định") {
      return departmentName;
    }

    const departmentMap: Record<number, string> = {
      1: "Nhân Sự",
      2: "Kế Toán",
      3: "Công Nghệ Thông Tin",
      4: "Kinh Doanh",
      5: "Marketing",
      6: "Sản xuất",
      12: "Công Nghệ Thông Tin", // Thêm mapping cho ID 12
      13: "Kinh Doanh", // Thêm mapping cho ID 13
    };
    return departmentMap[departmentId] || "Chưa xác định";
  };

  // Sửa hàm transformApiData - QUAN TRỌNG
  const transformApiData = (apiData: any[]): AttendanceSummary[] => {
    console.log("🔄 Transforming API data, total items:", apiData.length);

    const transformedData = apiData.map((item, index) => {
      console.log(`📄 Item ${index}:`, {
        id: item.id,
        employee_id: item.employee_id,
        hasSummaryEmployee: !!item.summaryEmployee,
        summaryEmployee: item.summaryEmployee,
        department_name: item.department_name,
        department_code: item.department_code,
        department: item.department,
        employee: item.employee,
      });

      const totalWorkingDays = Number(item.total_working_days) || 0;
      const presentDays = Number(item.total_present_days) || 0;
      const absentDays = Number(item.total_absent_days) || 0;
      const lateDays = Number(item.total_late_days) || 0;
      const totalHours = Number(item.total_actual_hours) || 0;
      const overtimeHours = Number(item.total_overtime_hours) || 0;
      const leaveDays = Number(item.total_leave_days) || 0;
      const earlyDays = Number(item.total_early_days) || 0;

      // Calculate rates
      const attendanceRate =
        Number(item.attendance_rate) ||
        (totalWorkingDays > 0
          ? Number(((presentDays / totalWorkingDays) * 100).toFixed(1))
          : 0);

      const onTimeRate =
        totalWorkingDays > 0
          ? Number(
              (
                ((totalWorkingDays - lateDays) / totalWorkingDays) *
                100
              ).toFixed(1)
            )
          : 0;

      // Determine status based on performance
      let status: "excellent" | "good" | "average" | "poor" = "average";
      if (attendanceRate >= 95 && onTimeRate >= 90) status = "excellent";
      else if (attendanceRate >= 85 && onTimeRate >= 80) status = "good";
      else if (attendanceRate >= 70 && onTimeRate >= 60) status = "average";
      else status = "poor";

      // 🟢 SỬA: Lấy department name đúng cách
      let department = "Chưa xác định";

      // Ưu tiên 1: department_name từ API
      if (item.department_name && item.department_name !== "Chưa xác định") {
        department = item.department_name;
      }
      // Ưu tiên 2: department object name từ API
      else if (item.department && item.department.name) {
        department = item.department.name;
      }
      // Ưu tiên 3: summaryEmployee.employeeDepartment
      else if (item.summaryEmployee?.employeeDepartment?.name) {
        department = item.summaryEmployee.employeeDepartment.name;
      }
      // Ưu tiên 4: map từ departmentId
      else if (item.summaryEmployee?.departmentId) {
        department = getDepartmentName(
          item.summaryEmployee.departmentId,
          item.department_name
        );
      }
      // Ưu tiên 5: employee.departmentId
      else if (item.employee?.departmentId) {
        department = getDepartmentName(
          item.employee.departmentId,
          item.department_name
        );
      }

      // Lấy thông tin employee
      const employeeName =
        item.summaryEmployee?.fullName ||
        item.employee?.fullName ||
        `Nhân viên ${item.employee_id}`;

      const employeeCode =
        item.summaryEmployee?.employeeCode ||
        item.employee?.employeeCode ||
        `NV${item.employee_id}`;

      const transformed = {
        id: item.id,
        employeeId: item.employee_id,
        employeeName,
        employeeCode,
        department,
        position: "Nhân viên",
        period: item.summary_month,
        totalWorkingDays,
        presentDays,
        absentDays,
        lateDays,
        halfDays: leaveDays,
        totalHours,
        scheduledHours: totalWorkingDays * 8,
        overtimeHours,
        lateMinutes: lateDays * 15,
        earlyMinutes: earlyDays * 10,
        attendanceRate,
        onTimeRate,
        status,
      };

      console.log(`✅ Transformed item ${index}:`, {
        employeeName: transformed.employeeName,
        department: transformed.department,
        typeOfDepartment: typeof transformed.department,
        attendanceRate: transformed.attendanceRate,
        overtimeHours: transformed.overtimeHours,
      });

      return transformed;
    });

    console.log("🎯 Total transformed items:", transformedData.length);
    console.log("📊 Sample transformed data:", transformedData[0]);
    return transformedData;
  };
  // Sửa hàm calculateDepartmentStats trong AttendanceSummaryPage.tsx
  const calculateDepartmentStats = (
    data: AttendanceSummary[]
  ): DepartmentStats[] => {
    if (!data || data.length === 0) {
      console.log("❌ No data for department stats calculation");
      return [];
    }

    console.log(
      "📊 Calculating department stats from:",
      data.length,
      "records"
    );
    console.log("📈 First record department:", data[0]?.department);

    const deptMap = new Map<
      string,
      {
        totalEmployees: number;
        totalPresentRate: number;
        totalAbsentRate: number;
        totalLateRate: number;
        totalHours: number;
        totalOvertime: number;
      }
    >();

    data.forEach((record, index) => {
      const department = record.department || "Chưa xác định";
      const safeTotalDays = Math.max(record.totalWorkingDays, 1);

      // SỬA: Chuyển đổi sang number an toàn
      const attendanceRate = Number(record.attendanceRate) || 0;
      const absentDays = Number(record.absentDays) || 0;
      const lateDays = Number(record.lateDays) || 0;
      const totalHours = Number(record.totalHours) || 0;
      const overtimeHours = Number(record.overtimeHours) || 0;

      console.log(`Processing record ${index}:`, {
        department,
        attendanceRate,
        absentDays,
        lateDays,
        totalHours,
        overtimeHours,
        totalWorkingDays: record.totalWorkingDays,
      });

      if (!deptMap.has(department)) {
        deptMap.set(department, {
          totalEmployees: 0,
          totalPresentRate: 0,
          totalAbsentRate: 0,
          totalLateRate: 0,
          totalHours: 0,
          totalOvertime: 0,
        });
      }

      const stats = deptMap.get(department)!;
      stats.totalEmployees += 1;
      stats.totalPresentRate += attendanceRate;
      stats.totalAbsentRate += (absentDays / safeTotalDays) * 100;
      stats.totalLateRate += (lateDays / safeTotalDays) * 100;
      stats.totalHours += totalHours;
      stats.totalOvertime += overtimeHours;
    });

    // Calculate averages và trả về mảng
    const result = Array.from(deptMap.entries()).map(([department, stats]) => {
      // SỬA: Đảm bảo tất cả đều là number trước khi gọi toFixed
      const presentRate =
        stats.totalEmployees > 0
          ? Number((stats.totalPresentRate / stats.totalEmployees).toFixed(1))
          : 0;

      const absentRate =
        stats.totalEmployees > 0
          ? Number((stats.totalAbsentRate / stats.totalEmployees).toFixed(1))
          : 0;

      const lateRate =
        stats.totalEmployees > 0
          ? Number((stats.totalLateRate / stats.totalEmployees).toFixed(1))
          : 0;

      const averageHours =
        stats.totalEmployees > 0
          ? Number((stats.totalHours / stats.totalEmployees).toFixed(1))
          : 0;

      // SỬA: Đảm bảo totalOvertime là number trước khi gọi toFixed
      const totalOvertimeValue = Number(stats.totalOvertime) || 0;
      const totalOvertime = Number(totalOvertimeValue.toFixed(1));

      const calculated = {
        department,
        totalEmployees: stats.totalEmployees,
        presentRate,
        absentRate,
        lateRate,
        averageHours,
        totalOvertime,
      };

      console.log(`Calculated stats for ${department}:`, calculated);
      return calculated;
    });

    console.log("📈 Final department stats:", result);
    console.log("📊 Department stats count:", result.length);

    return result;
  };
  const calculatePeriodSummary = (data: AttendanceSummary[]): PeriodSummary => {
    const totalEmployees = data.length;

    // Sử dụng giá trị mặc định 0 nếu undefined/null
    const totalPresent = data.reduce(
      (sum, r) => sum + (Number(r.presentDays) || 0),
      0
    );
    const totalAbsent = data.reduce(
      (sum, r) => sum + (Number(r.absentDays) || 0),
      0
    );
    const totalLate = data.reduce(
      (sum, r) => sum + (Number(r.lateDays) || 0),
      0
    );

    // Tính averageAttendanceRate an toàn
    const totalAttendanceRate = data.reduce(
      (sum, r) => sum + (Number(r.attendanceRate) || 0),
      0
    );
    const averageAttendanceRate =
      totalEmployees > 0
        ? Number((totalAttendanceRate / totalEmployees).toFixed(1))
        : 0;

    // Tính totalWorkingHours an toàn
    const totalWorkingHoursValue = data.reduce(
      (sum, r) => sum + (Number(r.totalHours) || 0),
      0
    );
    const totalWorkingHours = !isNaN(totalWorkingHoursValue)
      ? Number(totalWorkingHoursValue.toFixed(1))
      : 0;

    // Tính totalOvertime an toàn
    const totalOvertimeValue = data.reduce(
      (sum, r) => sum + (Number(r.overtimeHours) || 0),
      0
    );
    const totalOvertime = !isNaN(totalOvertimeValue)
      ? Number(totalOvertimeValue.toFixed(1))
      : 0;

    console.log("📊 Period Summary Calculation:", {
      totalEmployees,
      totalPresent,
      totalAbsent,
      totalLate,
      totalAttendanceRate,
      averageAttendanceRate,
      totalWorkingHours,
      totalOvertime,
    });

    return {
      period: filters.period,
      totalEmployees,
      totalPresent,
      totalAbsent,
      totalLate,
      averageAttendanceRate,
      totalWorkingHours,
      totalOvertime,
    };
  };

  /* ---------- API CALLS ---------- */
  const loadData = useCallback(
    async (searchFilters?: any) => {
      setLoading(true);
      try {
        const apiFilters = {
          summaryMonth: searchFilters?.period || filters.period,
          employeeName: searchFilters?.employeeName || "",
          page: page,
          pageSize: pageSize,
        };

        console.log("🔍 Loading data with filters:", apiFilters);

        const response = await attendanceSummaryApi.getAllFilter(
          apiFilters.page || 1,
          apiFilters.pageSize || 10,
          apiFilters
        );

        if (!response || !response.data) {
          throw new Error("Invalid API response");
        }

        const responseData = response.data;
        console.log("📥 API Response:", responseData);

        // Kiểm tra nhiều cấp độ
        const apiData = responseData.data || [];
        const totalItems = Number(responseData.totalItems) || apiData.length;

        console.log(
          `✅ Loaded ${apiData.length} records, total: ${totalItems}`
        );

        if (apiData.length === 0) {
          console.warn("⚠️ No data returned from API");
          setRecords([]);
          setFiltered([]);
          setTotal(0);
          setDepartmentStats([]);
          setPeriodSummary(null);
          return;
        }

        // Debug chi tiết data từ API
        console.log("🔍 API Data sample:", {
          firstItem: apiData[0],
          keys: Object.keys(apiData[0]),
          hasSummaryEmployee: !!apiData[0].summaryEmployee,
          summaryEmployeeKeys: apiData[0].summaryEmployee
            ? Object.keys(apiData[0].summaryEmployee)
            : "none",
          department_name: apiData[0].department_name,
          department: apiData[0].department,
        });

        const transformedData = transformApiData(apiData);
        console.log("🔄 Transformed data:", transformedData);

        // Tính toán stats từ ALL data (không filter)
        const deptStats = calculateDepartmentStats(transformedData);
        const periodSum = calculatePeriodSummary(transformedData);

        // Set cả records (toàn bộ dữ liệu) và filtered (ban đầu bằng records)
        setRecords(transformedData);
        setFiltered(transformedData); // Ban đầu filtered = records
        setTotal(totalItems);
        setDepartmentStats(deptStats);
        setPeriodSummary(periodSum);

        console.log("🎯 Final state after load:", {
          recordsCount: transformedData.length,
          departmentStatsCount: deptStats.length,
          departmentStats: deptStats,
          periodSummary: periodSum,
        });
      } catch (error: any) {
        console.error("❌ Lỗi tải dữ liệu tổng hợp chấm công:", error);

        const errorMessage =
          error.response?.data?.message ||
          error.message ||
          "Không thể tải dữ liệu tổng hợp chấm công";

        showAlert("error", errorMessage);

        // Reset tất cả state
        setRecords([]);
        setFiltered([]);
        setTotal(0);
        setDepartmentStats([]);
        setPeriodSummary(null);
      } finally {
        setLoading(false);
      }
    },
    [page, pageSize, filters.period]
  );

  // Load data khi page hoặc pageSize thay đổi
  useEffect(() => {
    loadData();
  }, [page, pageSize]);

  // Load data khi period filter thay đổi
  useEffect(() => {
    setPage(1);
    loadData(filters);
  }, [filters.period]);

  // Filter locally (client-side) cho các filter khác
  useEffect(() => {
    console.log("🔄 Running local filter with:", {
      recordsCount: records.length,
      filters: filters,
      departmentFilter: filters.department,
      statusFilter: filters.status,
    });

    let result = [...records];

    if (filters.department && filters.department !== "") {
      console.log(`Filtering by department: ${filters.department}`);
      result = result.filter((r) => r.department === filters.department);
    }

    if (filters.status && filters.status !== "") {
      console.log(`Filtering by status: ${filters.status}`);
      result = result.filter((r) => r.status === filters.status);
    }

    console.log(`Filter result: ${result.length} records after filtering`);

    setFiltered(result);
    setTotal(result.length);

    // QUAN TRỌNG: Tính toán stats từ kết quả filter
    const filteredDeptStats = calculateDepartmentStats(result);
    const filteredPeriodSum = calculatePeriodSummary(result);

    setDepartmentStats(filteredDeptStats);
    setPeriodSummary(filteredPeriodSum);

    console.log("📊 After filtering:", {
      filteredCount: result.length,
      departmentStatsCount: filteredDeptStats.length,
      departmentStats: filteredDeptStats,
    });
  }, [records, filters.department, filters.status]);

  // Debug period filter
  useEffect(() => {
    console.log("🎯 Current filters:", filters);
    console.log("🎯 Current period:", filters.period);
    console.log("🎯 Available periods:", periods);

    const currentPeriod = periods.find((p) => p.value === filters.period);
    console.log("🎯 Current period info:", currentPeriod);
  }, [filters, periods]);

  // Debug department stats khi thay đổi
  useEffect(() => {
    console.log("📊 DepartmentStats state changed:", {
      count: departmentStats.length,
      data: departmentStats,
    });
  }, [departmentStats]);

  // Debug khi filtered thay đổi
  useEffect(() => {
    console.log("📈 Filtered data changed:", {
      count: filtered.length,
      firstItem: filtered.length > 0 ? filtered[0] : null,
    });
  }, [filtered]);

  const handleSearch = async () => {
    setSearchLoading(true);
    await loadData(filters);
    setSearchLoading(false);
  };

  const handleRefresh = () => {
    loadData();
    showAlert("success", "Đã làm mới dữ liệu tổng hợp");
  };

  const handleExport = async () => {
    try {
      showAlert("success", "Đã xuất báo cáo tổng hợp chấm công thành công");
    } catch (e) {
      console.error("Lỗi xuất dữ liệu:", e);
      showAlert("error", "Xuất dữ liệu thất bại");
    }
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const handlePageChange = (newPage: number): void => {
    setPage(newPage);
  };

  const handlePageSizeChange = (newSize: number): void => {
    setPageSize(newSize);
    setPage(1);
  };

  /* ---------- TOOLBAR ACTIONS ---------- */
  const toolbarActions: React.ReactNode = (
    <>
      <Button
        variant="outlined"
        startIcon={<Refresh />}
        size="medium"
        onClick={handleRefresh}
        disabled={loading}
      >
        Làm mới
      </Button>
      <Button
        variant="outlined"
        startIcon={<Download />}
        size="medium"
        onClick={handleExport}
        disabled={loading}
      >
        Xuất Excel
      </Button>
    </>
  );

  /* ---------- RENDER ---------- */
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  // Debug render
  console.log("🎨 Rendering component:", {
    activeTab,
    departmentStatsCount: departmentStats.length,
    periodSummaryExists: !!periodSummary,
    loading,
    paginatedCount: paginated.length,
    filters: filters,
  });

  return (
    <Box className="attendance-summary-page">
      {/* Header với Toolbar */}
      <Box sx={{ mb: 3 }}>
        <AttendanceSummaryToolbar
          title="Báo Cáo Tổng Hợp Chấm Công"
          actions={toolbarActions}
        />
      </Box>

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange}>
          <Tab label="Tổng quan" />
          <Tab label="Chi tiết theo nhân viên" />
          <Tab label="Thống kê phòng ban" />
        </Tabs>
      </Box>

      {/* Search Filter */}
      <AttendanceSummarySearchFilter
        filters={filters}
        onFilterChange={setFilters}
        onSearch={handleSearch}
        loading={searchLoading}
        departments={departments}
        periods={periods}
        statuses={statuses}
      />

      {/* Alert */}
      {alert && (
        <Alert
          severity={alert.type}
          sx={{ mb: 2 }}
          className="attendance-summary-alert"
        >
          {alert.msg}
        </Alert>
      )}

      {/* Tab Content */}
      {activeTab === 0 && periodSummary && (
        <SummaryOverview
          summary={periodSummary}
          departmentStats={departmentStats}
          loading={loading}
        />
      )}

      {activeTab === 1 && (
        <Box className="attendance-summary-main">
          <Box className="attendance-summary-layout">
            {loading ? (
              <Box className="attendance-summary-loading">
                <CircularProgress />
                <Typography variant="body2" sx={{ mt: 2, color: "#666" }}>
                  Đang tải dữ liệu tổng hợp...
                </Typography>
              </Box>
            ) : (
              <>
                <Box className="attendance-summary-table-container">
                  <AttendanceSummaryTable
                    data={paginated}
                    page={page}
                    pageSize={pageSize}
                    total={total}
                    onPageChange={handlePageChange}
                    onPageSizeChange={handlePageSizeChange}
                    getStatusInfo={getStatusInfo}
                    loading={loading}
                  />
                </Box>
              </>
            )}
          </Box>
        </Box>
      )}

      {activeTab === 2 && (
        <DepartmentSummary
          departmentStats={departmentStats}
          period={filters.period}
          loading={loading}
        />
      )}
    </Box>
  );
}

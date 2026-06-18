// src/pages/attendance-detail/AttendanceDetailPage.tsx
import { useEffect, useState, useCallback } from "react";
import {
  Box,
  Alert,
  CircularProgress,
  Card,
  CardContent,
  Grid,
  Typography,
  Chip,
  Button,
} from "@mui/material";
import {
  Download,
  Upload,
  Schedule,
  AccessTime,
  People,
  TrendingUp,
  Refresh,
} from "@mui/icons-material";

import "./AttendanceDetailPage.css";
import AttendanceDetailToolbar from "./components/AttendanceDetailToolbar";
import AttendanceDetailSearchFilter from "./components/AttendanceDetailSearchFilter";
import AttendanceDetailTable from "./components/AttendanceDetailTable";
import AttendanceSummary from "./components/AttendanceSummary";

export interface AttendanceDetail {
  id?: number;
  employeeId: number;
  employeeName: string;
  employeeCode: string;
  department: string;
  position: string;
  date: string;
  checkIn: string;
  checkOut: string;
  scheduledHours: number;
  actualHours: number;
  lateMinutes: number;
  earlyMinutes: number;
  overtimeHours: number;
  status: "present" | "absent" | "late" | "halfday" | "holiday" | "weekend";
  workShift: string;
  location: string;
  device: string;
  notes?: string;
  approved: boolean;
}

interface Summary {
  totalEmployees: number;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  onTimeRate: number;
  totalWorkingHours: number;
  averageHours: number;
}

export default function AttendanceDetailPage() {
  /* ---------- STATE ---------- */
  const [records, setRecords] = useState<AttendanceDetail[]>([]);
  const [filtered, setFiltered] = useState<AttendanceDetail[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [summary, setSummary] = useState<Summary>({
    totalEmployees: 0,
    presentCount: 0,
    absentCount: 0,
    lateCount: 0,
    onTimeRate: 0,
    totalWorkingHours: 0,
    averageHours: 0,
  });

  const [filters, setFilters] = useState<Record<string, any>>({
    employeeName: "",
    department: "",
    date: new Date().toISOString().split("T")[0],
    status: "",
    workShift: "",
  });

  const [alert, setAlert] = useState<{
    type: "success" | "error";
    msg: string;
  } | null>(null);

  /* ---------- CONSTANTS ---------- */
  const departments = [
    "Kinh doanh",
    "Kỹ thuật",
    "Nhân sự",
    "Kế toán",
    "Marketing",
    "Sản xuất",
  ];
  const workShifts = [
    "Ca sáng",
    "Ca chiều",
    "Ca tối",
    "Ca linh hoạt",
    "Tất cả ca",
  ];
  const statuses = [
    { value: "present", label: "Có mặt", color: "#4caf50" },
    { value: "absent", label: "Vắng mặt", color: "#f44336" },
    { value: "late", label: "Đi muộn", color: "#ff9800" },
    { value: "halfday", label: "Nửa ngày", color: "#9c27b0" },
    { value: "holiday", label: "Ngày lễ", color: "#2196f3" },
    { value: "weekend", label: "Cuối tuần", color: "#607d8b" },
  ];

  /* ---------- HELPERS ---------- */
  const getStatusInfo = (status: string) =>
    statuses.find((s) => s.value === status) ?? statuses[0];

  const showAlert = (type: "success" | "error", msg: string) => {
    setAlert({ type, msg });
    setTimeout(() => setAlert(null), 3000);
  };

  const calculateSummary = (data: AttendanceDetail[]) => {
    const present = data.filter(
      (r) => r.status === "present" || r.status === "late"
    ).length;
    const absent = data.filter((r) => r.status === "absent").length;
    const late = data.filter((r) => r.status === "late").length;
    const totalHours = data.reduce((sum, r) => sum + r.actualHours, 0);

    const newSummary = {
      totalEmployees: data.length,
      presentCount: present,
      absentCount: absent,
      lateCount: late,
      onTimeRate:
        data.length > 0
          ? Number((((present - late) / data.length) * 100).toFixed(1))
          : 0,
      totalWorkingHours: Number(totalHours.toFixed(1)),
      averageHours:
        data.length > 0 ? Number((totalHours / data.length).toFixed(1)) : 0,
    };
    setSummary(newSummary);
  };

  /* ---------- API ---------- */
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      // Giả lập API call
      setTimeout(() => {
        const data = sampleAttendanceDetailData;
        setRecords(data);
        setFiltered(data);
        setTotal(data.length);
        calculateSummary(data);
        setLoading(false);
      }, 1000);
    } catch (e) {
      console.error("Lỗi tải dữ liệu chấm công chi tiết:", e);
      setRecords([]);
      setFiltered([]);
      setTotal(0);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Filter locally (client-side)
  useEffect(() => {
    let result = [...records];

    if (filters.employeeName) {
      result = result.filter((r) =>
        r.employeeName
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

    if (filters.workShift && filters.workShift !== "all") {
      result = result.filter((r) => r.workShift === filters.workShift);
    }

    if (filters.date) {
      result = result.filter((r) => r.date === filters.date);
    }

    setFiltered(result);
    setTotal(result.length);
    setPage(1);
    calculateSummary(result);
  }, [records, filters]);

  const handleSearch = async () => {
    setSearchLoading(true);
    await loadData();
    setSearchLoading(false);
  };

  const handleRefresh = () => {
    loadData();
    showAlert("success", "Đã làm mới dữ liệu chấm công");
  };

  const handleExport = async () => {
    try {
      // Giả lập export
      showAlert("success", "Đã xuất báo cáo chấm công chi tiết thành công");
    } catch (e) {
      console.error("Lỗi xuất dữ liệu:", e);
      showAlert("error", "Xuất dữ liệu thất bại");
    }
  };

  const handleApprove = async (record: AttendanceDetail) => {
    try {
      // Giả lập approve
      showAlert("success", `Đã phê duyệt chấm công cho ${record.employeeName}`);
    } catch (e) {
      console.error("Lỗi phê duyệt:", e);
      showAlert("error", "Phê duyệt thất bại");
    }
  };

  const handlePageChange = (newPage: number): void => {
    setPage(newPage);
  };

  const handlePageSizeChange = (newSize: number): void => {
    setPageSize(newSize);
    setPage(1);
  };

  /* ---------- RENDER ---------- */
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <Box className="attendance-detail-page">
      {/* Summary Cards */}
      <AttendanceSummary summary={summary} />
      {/* Search Filter */}
      <AttendanceDetailSearchFilter
        filters={filters}
        onFilterChange={setFilters}
        onSearch={handleSearch}
        loading={searchLoading}
        departments={departments}
        workShifts={workShifts}
        statuses={statuses}
      />
      {/* Alert */}
      {alert && (
        <Alert
          severity={alert.type}
          sx={{ mb: 2 }}
          className="attendance-detail-alert"
        >
          {alert.msg}
        </Alert>
      )}
      {/* Main Content */}
      <Box className="attendance-detail-main">
        <Box className="attendance-detail-layout">
          {/* Table Header */}
          <Box className="attendance-detail-table-header">
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <Typography variant="h6" sx={{ color: "white", fontWeight: 600 }}>
                Chi tiết chấm công
              </Typography>
              <Chip
                label={new Date(filters.date).toLocaleDateString("vi-VN")}
                size="small"
                sx={{
                  background: "rgba(255,255,255,0.2)",
                  color: "white",
                  fontWeight: 500,
                }}
              />
            </Box>
            <Box className="summary-info">
              <Typography variant="body2" sx={{ color: "white" }}>
                Tổng: {total} nhân viên
              </Typography>
            </Box>
          </Box>

          {/* Table Content */}
          {loading ? (
            <Box className="attendance-detail-loading">
              <CircularProgress />
              <Typography variant="body2" sx={{ mt: 2, color: "#666" }}>
                Đang tải dữ liệu chấm công...
              </Typography>
            </Box>
          ) : (
            <>
              <Box className="attendance-detail-table-container">
                <AttendanceDetailTable
                  data={paginated}
                  page={page}
                  pageSize={pageSize}
                  total={total}
                  onPageChange={handlePageChange}
                  onPageSizeChange={handlePageSizeChange}
                  onApprove={handleApprove}
                  getStatusInfo={getStatusInfo}
                />
              </Box>
            </>
          )}
        </Box>
      </Box>
    </Box>
  );
}

// Dữ liệu mẫu chi tiết
const sampleAttendanceDetailData: AttendanceDetail[] = [
  {
    id: 1,
    employeeId: 1001,
    employeeName: "Nguyễn Văn A",
    employeeCode: "NV1001",
    department: "Kinh doanh",
    position: "Nhân viên",
    date: "2024-01-15",
    checkIn: "08:00",
    checkOut: "17:00",
    scheduledHours: 8,
    actualHours: 8,
    lateMinutes: 0,
    earlyMinutes: 0,
    overtimeHours: 0,
    status: "present",
    workShift: "Ca sáng",
    location: "Văn phòng chính",
    device: "Máy chấm công A1",
    approved: true,
  },
  {
    id: 2,
    employeeId: 1002,
    employeeName: "Trần Thị B",
    employeeCode: "NV1002",
    department: "Kỹ thuật",
    position: "Kỹ sư",
    date: "2024-01-15",
    checkIn: "08:15",
    checkOut: "17:00",
    scheduledHours: 8,
    actualHours: 7.75,
    lateMinutes: 15,
    earlyMinutes: 0,
    overtimeHours: 0,
    status: "late",
    workShift: "Ca sáng",
    location: "Văn phòng chính",
    device: "Máy chấm công A2",
    approved: false,
    notes: "Đi muộn do kẹt xe",
  },
  {
    id: 3,
    employeeId: 1003,
    employeeName: "Lê Văn C",
    employeeCode: "NV1003",
    department: "Nhân sự",
    position: "Chuyên viên",
    date: "2024-01-15",
    checkIn: "08:00",
    checkOut: "16:30",
    scheduledHours: 8,
    actualHours: 7.5,
    lateMinutes: 0,
    earlyMinutes: 30,
    overtimeHours: 0,
    status: "present",
    workShift: "Ca sáng",
    location: "Văn phòng chính",
    device: "Máy chấm công A1",
    approved: true,
  },
  {
    id: 4,
    employeeId: 1004,
    employeeName: "Phạm Thị D",
    employeeCode: "NV1004",
    department: "Kế toán",
    position: "Kế toán",
    date: "2024-01-15",
    checkIn: "",
    checkOut: "",
    scheduledHours: 8,
    actualHours: 0,
    lateMinutes: 0,
    earlyMinutes: 0,
    overtimeHours: 0,
    status: "absent",
    workShift: "Ca sáng",
    location: "",
    device: "",
    approved: false,
    notes: "Nghỉ phép năm",
  },
  {
    id: 5,
    employeeId: 1005,
    employeeName: "Hoàng Văn E",
    employeeCode: "NV1005",
    department: "Marketing",
    position: "Chuyên viên",
    date: "2024-01-15",
    checkIn: "08:00",
    checkOut: "20:00",
    scheduledHours: 8,
    actualHours: 12,
    lateMinutes: 0,
    earlyMinutes: 0,
    overtimeHours: 4,
    status: "present",
    workShift: "Ca sáng",
    location: "Văn phòng chính",
    device: "Máy chấm công A3",
    approved: true,
  },
  {
    id: 6,
    employeeId: 1006,
    employeeName: "Vũ Thị F",
    employeeCode: "NV1006",
    department: "Kinh doanh",
    position: "Trưởng nhóm",
    date: "2024-01-15",
    checkIn: "08:00",
    checkOut: "17:00",
    scheduledHours: 8,
    actualHours: 8,
    lateMinutes: 0,
    earlyMinutes: 0,
    overtimeHours: 0,
    status: "present",
    workShift: "Ca sáng",
    location: "Văn phòng chính",
    device: "Máy chấm công A1",
    approved: true,
  },
  {
    id: 7,
    employeeId: 1007,
    employeeName: "Đặng Văn G",
    employeeCode: "NV1007",
    department: "Kỹ thuật",
    position: "Senior Developer",
    date: "2024-01-15",
    checkIn: "09:00",
    checkOut: "18:00",
    scheduledHours: 8,
    actualHours: 8,
    lateMinutes: 60,
    earlyMinutes: 0,
    overtimeHours: 0,
    status: "late",
    workShift: "Ca linh hoạt",
    location: "Văn phòng chi nhánh",
    device: "Máy chấm công B1",
    approved: false,
  },
  {
    id: 8,
    employeeId: 1008,
    employeeName: "Bùi Thị H",
    employeeCode: "NV1008",
    department: "Nhân sự",
    position: "HR Manager",
    date: "2024-01-15",
    checkIn: "08:00",
    checkOut: "12:00",
    scheduledHours: 8,
    actualHours: 4,
    lateMinutes: 0,
    earlyMinutes: 0,
    overtimeHours: 0,
    status: "halfday",
    workShift: "Ca sáng",
    location: "Văn phòng chính",
    device: "Máy chấm công A1",
    approved: true,
    notes: "Nghỉ buổi chiều khám bệnh",
  },
  {
    id: 9,
    employeeId: 1009,
    employeeName: "Ngô Văn I",
    employeeCode: "NV1009",
    department: "Kế toán",
    position: "Kế toán trưởng",
    date: "2024-01-15",
    checkIn: "08:00",
    checkOut: "17:00",
    scheduledHours: 8,
    actualHours: 8,
    lateMinutes: 0,
    earlyMinutes: 0,
    overtimeHours: 0,
    status: "present",
    workShift: "Ca sáng",
    location: "Văn phòng chính",
    device: "Máy chấm công A2",
    approved: true,
  },
  {
    id: 10,
    employeeId: 1010,
    employeeName: "Lý Thị K",
    employeeCode: "NV1010",
    department: "Marketing",
    position: "Content Creator",
    date: "2024-01-15",
    checkIn: "13:00",
    checkOut: "21:00",
    scheduledHours: 8,
    actualHours: 8,
    lateMinutes: 0,
    earlyMinutes: 0,
    overtimeHours: 0,
    status: "present",
    workShift: "Ca chiều",
    location: "Văn phòng chính",
    device: "Máy chấm công A1",
    approved: true,
  },
  {
    id: 11,
    employeeId: 1011,
    employeeName: "Trương Văn L",
    employeeCode: "NV1011",
    department: "Sản xuất",
    position: "Công nhân",
    date: "2024-01-15",
    checkIn: "07:00",
    checkOut: "15:00",
    scheduledHours: 8,
    actualHours: 8,
    lateMinutes: 0,
    earlyMinutes: 0,
    overtimeHours: 0,
    status: "present",
    workShift: "Ca sáng",
    location: "Nhà máy",
    device: "Máy chấm công C1",
    approved: true,
  },
  {
    id: 12,
    employeeId: 1012,
    employeeName: "Vương Thị M",
    employeeCode: "NV1012",
    department: "Sản xuất",
    position: "Công nhân",
    date: "2024-01-15",
    checkIn: "15:00",
    checkOut: "23:00",
    scheduledHours: 8,
    actualHours: 8,
    lateMinutes: 0,
    earlyMinutes: 0,
    overtimeHours: 0,
    status: "present",
    workShift: "Ca chiều",
    location: "Nhà máy",
    device: "Máy chấm công C2",
    approved: true,
  },
  {
    id: 13,
    employeeId: 1013,
    employeeName: "Đỗ Văn N",
    employeeCode: "NV1013",
    department: "Kỹ thuật",
    position: "Intern",
    date: "2024-01-15",
    checkIn: "08:30",
    checkOut: "17:30",
    scheduledHours: 8,
    actualHours: 8,
    lateMinutes: 30,
    earlyMinutes: 0,
    overtimeHours: 0.5,
    status: "late",
    workShift: "Ca sáng",
    location: "Văn phòng chính",
    device: "Máy chấm công A2",
    approved: false,
  },
  {
    id: 14,
    employeeId: 1014,
    employeeName: "Mai Thị O",
    employeeCode: "NV1014",
    department: "Kinh doanh",
    position: "Sales Executive",
    date: "2024-01-15",
    checkIn: "08:00",
    checkOut: "17:00",
    scheduledHours: 8,
    actualHours: 8,
    lateMinutes: 0,
    earlyMinutes: 0,
    overtimeHours: 0,
    status: "present",
    workShift: "Ca sáng",
    location: "Văn phòng chính",
    device: "Máy chấm công A1",
    approved: true,
  },
  {
    id: 15,
    employeeId: 1015,
    employeeName: "Hồ Văn P",
    employeeCode: "NV1015",
    department: "Kế toán",
    position: "Kế toán viên",
    date: "2024-01-15",
    checkIn: "",
    checkOut: "",
    scheduledHours: 8,
    actualHours: 0,
    lateMinutes: 0,
    earlyMinutes: 0,
    overtimeHours: 0,
    status: "absent",
    workShift: "Ca sáng",
    location: "",
    device: "",
    approved: false,
    notes: "Nghỉ ốm",
  },
];

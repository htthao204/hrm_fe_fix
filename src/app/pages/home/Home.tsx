// pages/HomePage.tsx
import { Box, Button, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import AttendanceChart from "./components/attendance-chart";
import LeaveSchedule from "./components/leave-schedule";
import DepartmentStats from "./components/DepartmentStats";
import QuickActions from "./components/QuickActions";
import RecentActivities from "./components/RecentActivities";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import { theme } from "../../theme";
import SummaryCard from "./components/card";
import NotificationCard from "./components/notification-card";
import UpcomingEventCard from "./components/upcoming-events";
import { employeeApi } from "../../../api/employeeApi";
import { leaveApi } from "../../../api/leaveApi";

export default function HomePage() {
  const [employeeCount, setEmployeeCount] = useState(0);
  const [pendingLeaveCount, setPendingLeaveCount] = useState(0);
  const [todayAttendanceCount, setTodayAttendanceCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Hàm helper để extract totalItems từ response
  const extractTotalItems = (response: any) => {
    if (!response.data) return 0;

    // Thử các đường dẫn có thể có của totalItems
    const paths = [
      response.data.totalItems,
      response.data.data?.totalItems,
      response.data.pagination?.totalItems,
      response.data.data?.pagination?.totalItems,
      response.data.totalItem,
    ];

    for (const item of paths) {
      if (item !== undefined && item !== null) {
        return item;
      }
    }

    return 0;
  };

  // Fetch data từ API
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        // 1. Lấy tổng số nhân viên
        console.log("Fetching employee data...");
        const employeeResponse = await employeeApi.getAll();
        console.log("Employee API response:", employeeResponse);

        const totalEmployees = extractTotalItems(employeeResponse);
        console.log("Total employees found:", totalEmployees);
        setEmployeeCount(totalEmployees);

        // 2. Lấy số đơn nghỉ phép pending
        console.log("Fetching pending leaves...");
        const leaveResponse = await leaveApi.getByFilter(
          {
            status: "pending",
          },
          1,
          1
        );

        console.log("Leave API response:", leaveResponse);

        const totalPendingLeaves = extractTotalItems(leaveResponse);
        console.log("Total pending leaves found:", totalPendingLeaves);
        setPendingLeaveCount(totalPendingLeaves);

        // 3. Giả lập số nhân viên đã điểm danh hôm nay
        const todayAttendance = Math.floor(totalEmployees * 0.85);
        setTodayAttendanceCount(todayAttendance);
      } catch (err: any) {
        console.error("Error fetching dashboard data:", err);
        const errorMessage =
          err.response?.data?.message || err.message || "Lỗi không xác định";
        setError(`Không thể tải dữ liệu dashboard: ${errorMessage}`);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Các hàm xử lý navigation
  const handleViewEmployees = () => {
    window.location.href = "/employees";
  };

  const handleViewPendingLeaves = () => {
    window.location.href = "/leave-requests";
  };

  const handleViewAttendance = () => {
    window.location.href = "/attendance/data";
  };

  const handleRealTimeRecognition = () => {
    window.location.href = "/real-time-recognition";
  };

  // Hiển thị loading
  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          flex: 1,
          flexDirection: "column",
          background: theme.light.colors.bgLightGray,
          justifyContent: "center",
          alignItems: "center",
          gap: 2,
          p: 3,
        }}
      >
        <Typography variant="h6" color={theme.light.colors.main}>
          Đang tải dữ liệu dashboard...
        </Typography>
        <Box
          sx={{
            width: 40,
            height: 40,
            border: `4px solid ${theme.light.colors.bgLightGray}`,
            borderTop: `4px solid ${theme.light.colors.main}`,
            borderRadius: "50%",
            animation: "spin 1s linear infinite",
            "@keyframes spin": {
              "0%": { transform: "rotate(0deg)" },
              "100%": { transform: "rotate(360deg)" },
            },
          }}
        />
      </Box>
    );
  }

  // Hiển thị lỗi
  if (error) {
    return (
      <Box
        sx={{
          display: "flex",
          flex: 1,
          flexDirection: "column",
          background: theme.light.colors.bgLightGray,
          justifyContent: "center",
          alignItems: "center",
          gap: 2,
          p: 3,
        }}
      >
        <ErrorOutlineIcon
          sx={{ fontSize: 64, color: theme.light.colors.iRed }}
        />
        <Typography variant="h6" color="error" align="center">
          {error}
        </Typography>
        <Button
          variant="contained"
          onClick={() => window.location.reload()}
          sx={{
            backgroundColor: theme.light.colors.main,
            "&:hover": {
              backgroundColor: theme.light.colors.darkMain,
            },
          }}
        >
          Thử lại
        </Button>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: "flex",
        flex: 1,
        overflowY: "auto",
        flexDirection: "column",
        background: theme.light.colors.bgLightGray,
        p: 2,
        gap: 2,
      }}
    >
      {/* Hàng card tóm tắt */}
      <Box sx={{ display: "flex", gap: 3 }}>
        <SummaryCard
          number={employeeCount}
          numberColor={theme.light.colors.main}
          numberBg={theme.light.colors.bgMediumGreen}
          cardBg={theme.light.colors.bgMediumBlue}
          title="Tổng số nhân viên"
          buttonText="Xem"
          onButtonClick={handleViewEmployees}
        />
        <SummaryCard
          number={todayAttendanceCount}
          numberColor={theme.light.colors.iGreen}
          numberBg={theme.light.colors.bgMediumYellow}
          cardBg={theme.light.colors.bgLightBlue}
          title="Đã điểm danh hôm nay"
          buttonText="Chi tiết"
          onButtonClick={handleViewAttendance}
        />
        <SummaryCard
          number={pendingLeaveCount}
          numberColor={theme.light.colors.iRed}
          numberBg={theme.light.colors.bgMediumPink}
          cardBg={theme.light.colors.bgLightRed}
          title="Đơn nghỉ phép chờ xử lý"
          buttonText="Kiểm tra"
          onButtonClick={handleViewPendingLeaves}
        />
      </Box>

      {/* Thao tác nhanh */}
      <Box
        sx={{
          background: theme.light.colors.bgWhite,
          borderRadius: 2,
          boxShadow: 1,
        }}
      >
        <QuickActions />
      </Box>

      {/* Hàng biểu đồ và thống kê */}
      <Box sx={{ display: "flex", gap: 2, flex: 1 }}>
        <Box
          sx={{
            flex: 2,
            background: theme.light.colors.bgWhite,
            borderRadius: 2,
            boxShadow: 1,
            minHeight: 400,
          }}
        >
          <AttendanceChart />
        </Box>
        <Box
          sx={{
            flex: 1,
            background: theme.light.colors.bgWhite,
            borderRadius: 2,
            boxShadow: 1,
            minHeight: 400,
            overflow: "auto",
          }}
        >
          <DepartmentStats />
        </Box>
        <Box
          sx={{
            background: theme.light.colors.bgWhite,
            borderRadius: 2,
            boxShadow: 1,
            flex: 1,
          }}
        >
          <UpcomingEventCard />
        </Box>
      </Box>

      {/* Hàng thông báo và hoạt động */}
      <Box sx={{ display: "flex", gap: 2, flex: 1 }}>
        <Box sx={{ flex: 2, display: "flex", flexDirection: "column", gap: 2 }}>
          {/* Hoạt động gần đây */}
          <Box
            sx={{
              background: theme.light.colors.bgWhite,
              borderRadius: 2,
              boxShadow: 1,
              flex: 1,
            }}
          >
            <RecentActivities />
          </Box>

          {/* Thông báo */}
          <NotificationCard
            message={`Hôm nay đã có ${todayAttendanceCount}/${employeeCount} nhân viên điểm danh (${Math.round(
              (todayAttendanceCount / employeeCount) * 100
            )}%)`}
            primaryAction={{
              label: "Xem chi tiết",
              onClick: handleViewAttendance,
            }}
            secondaryAction={{
              label: "Nhận diện real-time",
              onClick: handleRealTimeRecognition,
            }}
            type="info"
          />

          <NotificationCard
            message={`Có ${pendingLeaveCount} đơn nghỉ phép đang chờ phê duyệt`}
            secondaryAction={{
              label: "Xử lý ngay",
              onClick: handleViewPendingLeaves,
            }}
            type="warning"
          />
        </Box>

        {/* Cột bên phải */}
        <Box sx={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
          {/* Sự kiện sắp tới */}

          {/* Lịch nghỉ phép */}
          <Box
            sx={{
              background: theme.light.colors.bgWhite,
              borderRadius: 2,
              boxShadow: 1,
              flex: 1,
            }}
          >
            <LeaveSchedule />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

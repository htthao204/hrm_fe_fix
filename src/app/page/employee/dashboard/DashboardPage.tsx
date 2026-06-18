// src/pages/employee/DashboardPage.tsx
import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  Alert,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Paper,
  Avatar,
  LinearProgress,
} from "@mui/material";
import {
  GridView,
  AccessTime,
  Notifications,
  Event,
  TrendingUp,
  BeachAccess,
  Warning,
  CheckCircle,
  Schedule,
} from "@mui/icons-material";
import { useAuth } from "../../../contexts/AuthContext";
import PageToolbar from "../../../components/PageToolbar";
import "./DashboardPage.css";

interface DashboardStats {
  todayAttendance: {
    checkedIn: boolean;
    checkInTime?: string;
    checkOutTime?: string;
    totalHours?: number;
  };
  leaveBalance: {
    remainingDays: number;
    usedDays: number;
    totalDays: number;
  };
  pendingRequests: {
    leave: number;
    overtime: number;
    missingAttendance: number;
  };
  recentActivities: Array<{
    id: string;
    type: "attendance" | "leave" | "overtime" | "notification";
    title: string;
    description: string;
    time: string;
    status?: "success" | "warning" | "error";
  }>;
}

const DashboardPage: React.FC = () => {
  const { employee } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Mock data function - replace with actual API call
  const generateMockStats = (): DashboardStats => {
    return {
      todayAttendance: {
        checkedIn: true,
        checkInTime: "08:15",
        checkOutTime: undefined,
        totalHours: 6.5,
      },
      leaveBalance: {
        remainingDays: 9,
        usedDays: 3,
        totalDays: 12,
      },
      pendingRequests: {
        leave: 1,
        overtime: 2,
        missingAttendance: 0,
      },
      recentActivities: [
        {
          id: "1",
          type: "attendance",
          title: "Check-in thành công",
          description: "Bạn đã check-in lúc 08:15",
          time: "2 giờ trước",
          status: "success",
        },
        {
          id: "2",
          type: "leave",
          title: "Đơn nghỉ phép đã duyệt",
          description: "Đơn nghỉ phép ngày 15/01 đã được phê duyệt",
          time: "1 ngày trước",
          status: "success",
        },
        {
          id: "3",
          type: "overtime",
          title: "Yêu cầu làm thêm chờ duyệt",
          description: "Yêu cầu làm thêm ngày 12/01 đang chờ duyệt",
          time: "2 ngày trước",
          status: "warning",
        },
        {
          id: "4",
          type: "notification",
          title: "Lịch họp tuần",
          description: "Cuộc họp toàn công ty lúc 14:00 thứ 6",
          time: "3 ngày trước",
        },
      ],
    };
  };

  const fetchDashboardData = async () => {
    if (!employee?.id) {
      setError("Không tìm thấy thông tin nhân viên");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // TODO: Replace with actual API call
      // const response = await dashboardApi.getEmployeeDashboard(employee.id);
      // setStats(response.data);

      // Mock data for demonstration
      const mockStats = generateMockStats();
      setStats(mockStats);
    } catch (error: any) {
      console.error("Lỗi khi tải dashboard:", error);
      setError(
        error.response?.data?.errorMessage || "Lỗi kết nối khi tải dữ liệu"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = () => {
    // TODO: Implement check-in functionality
    alert("Tính năng check-in sẽ được triển khai sau");
  };

  const handleCheckOut = () => {
    // TODO: Implement check-out functionality
    alert("Tính năng check-out sẽ được triển khai sau");
  };

  const getStatusIcon = (type: string, status?: string) => {
    switch (type) {
      case "attendance":
        return (
          <AccessTime color={status === "success" ? "success" : "inherit"} />
        );
      case "leave":
        return (
          <BeachAccess color={status === "success" ? "success" : "warning"} />
        );
      case "overtime":
        return (
          <Schedule color={status === "warning" ? "warning" : "inherit"} />
        );
      case "notification":
        return <Notifications color="info" />;
      default:
        return <Event />;
    }
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case "success":
        return "success";
      case "warning":
        return "warning";
      case "error":
        return "error";
      default:
        return "default";
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [employee?.id]);

  if (loading && !stats) {
    return (
      <Box className="dashboard-container">
        <PageToolbar breadcrumbs={[{ label: "Trang chủ", active: true }]} />
        <LinearProgress />
      </Box>
    );
  }

  return (
    <Box className="dashboard-container">
      <PageToolbar
        breadcrumbs={[{ label: "Trang chủ", active: true }]}
        actions={
          <Button
            variant="outlined"
            startIcon={<GridView />}
            onClick={fetchDashboardData}
            disabled={loading}
          >
            Làm mới
          </Button>
        }
      />

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {stats && (
        <>
          <Card
            sx={{
              mb: 4,
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            }}
          >
            <CardContent sx={{ color: "white", textAlign: "center", py: 4 }}>
              <Typography variant="h3" gutterBottom fontWeight="bold">
                Chào mừng trở lại!
              </Typography>
              <Typography variant="h5" sx={{ opacity: 0.9 }}>
                {employee?.fullName || "Nhân viên"}
              </Typography>
              <Typography variant="body1" sx={{ mt: 1, opacity: 0.8 }}>
                {new Date().toLocaleDateString("vi-VN", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </Typography>
            </CardContent>
          </Card>

          {/* Quick Actions & Today's Attendance */}
          <Grid container spacing={3} sx={{ mb: 4, width: "100%" }}>
            <Grid item xs={12} md={6} sx={{ flex: 1 }}>
              <Card className="attendance-card">
                <CardContent
                  sx={{
                    flex: 1,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <Typography variant="h5" gutterBottom color="primary">
                    <AccessTime sx={{ mr: 1, verticalAlign: "middle" }} />
                    Chấm công hôm nay
                  </Typography>

                  <Box sx={{ textAlign: "center", py: 3 }}>
                    {stats.todayAttendance.checkedIn ? (
                      <>
                        <CheckCircle color="success" sx={{ fontSize: 50 }} />
                        <Typography color="success.main" gutterBottom>
                          Đã check-in
                        </Typography>
                        <Typography variant="body1" gutterBottom>
                          Thời gian: {stats.todayAttendance.checkInTime}
                        </Typography>
                        {stats.todayAttendance.totalHours && (
                          <Typography variant="body2" color="text.secondary">
                            Đã làm: {stats.todayAttendance.totalHours} giờ
                          </Typography>
                        )}
                        <Button
                          variant="contained"
                          color="error"
                          sx={{ mt: 2 }}
                          onClick={handleCheckOut}
                        >
                          Check-out
                        </Button>
                      </>
                    ) : (
                      <>
                        <Warning color="warning" sx={{ fontSize: 50 }} />
                        <Typography color="warning.main" gutterBottom>
                          Chưa check-in
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          gutterBottom
                        >
                          Hãy check-in để bắt đầu ngày làm việc
                        </Typography>
                        <Button
                          variant="contained"
                          color="primary"
                          sx={{ mt: 2 }}
                          onClick={handleCheckIn}
                        >
                          Check-in ngay
                        </Button>
                      </>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sx={{ flex: 1 }}>
              <Card className="stat-card">
                <CardContent
                  sx={{
                    flex: 1,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <Box display="flex" alignItems="center" mb={2}>
                    <BeachAccess color="info" sx={{ mr: 1 }} />
                    <Typography color="info.main">Phép năm còn lại</Typography>
                  </Box>
                  <Typography variant="h3" color="info.main" fontWeight="bold">
                    {stats.leaveBalance.remainingDays}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    / {stats.leaveBalance.totalDays} ngày
                  </Typography>
                  <LinearProgress
                    variant="determinate"
                    value={
                      (stats.leaveBalance.remainingDays /
                        stats.leaveBalance.totalDays) *
                      100
                    }
                    color="info"
                    sx={{ mt: 1, height: 8, borderRadius: 4 }}
                  />
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sx={{ flex: 1 }}>
              <Card className="stat-card">
                <CardContent
                  sx={{
                    flex: 1,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <Box display="flex" alignItems="center" mb={2}>
                    <Schedule color="warning" sx={{ mr: 1 }} />
                    <Typography variant="h6" color="warning.main">
                      Yêu cầu chờ duyệt
                    </Typography>
                  </Box>
                  <Grid container spacing={1}>
                    <Grid item xs={4}>
                      <Box textAlign="center">
                        <Typography variant="h4" color="primary">
                          {stats.pendingRequests.leave}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Nghỉ phép
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={4}>
                      <Box textAlign="center">
                        <Typography variant="h4" color="secondary">
                          {stats.pendingRequests.overtime}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Làm thêm
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={4}>
                      <Box textAlign="center">
                        <Typography variant="h4" color="error">
                          {stats.pendingRequests.missingAttendance}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Quên chấm công
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Recent Activities */}
          <Grid container spacing={3} sx={{ width: "100%" }}>
            <Grid item xs={12} md={8} sx={{ flex: 2 }}>
              <Card>
                <CardContent>
                  <Typography variant="h5" gutterBottom color="primary">
                    <TrendingUp sx={{ mr: 1, verticalAlign: "middle" }} />
                    Hoạt động gần đây
                  </Typography>

                  <List>
                    {stats.recentActivities.map((activity) => (
                      <ListItem key={activity.id} divider>
                        <ListItemIcon>
                          {getStatusIcon(activity.type, activity.status)}
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Box display="flex" alignItems="center" gap={1}>
                              <Typography variant="body1" fontWeight="medium">
                                {activity.title}
                              </Typography>
                              {activity.status && (
                                <Chip
                                  label={
                                    activity.status === "success"
                                      ? "Thành công"
                                      : "Chờ duyệt"
                                  }
                                  color={getStatusColor(activity.status)}
                                  size="small"
                                />
                              )}
                            </Box>
                          }
                          secondary={
                            <>
                              <Typography
                                variant="body2"
                                color="text.secondary"
                              >
                                {activity.description}
                              </Typography>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {activity.time}
                              </Typography>
                            </>
                          }
                        />
                      </ListItem>
                    ))}
                  </List>
                </CardContent>
              </Card>
            </Grid>

            {/* Quick Links */}
            <Grid item xs={12} md={4} sx={{ flex: 1 }}>
              <Card>
                <CardContent>
                  <Typography variant="h5" gutterBottom color="primary">
                    Truy cập nhanh
                  </Typography>

                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 2,
                      mt: 2,
                    }}
                  >
                    <Button
                      variant="outlined"
                      startIcon={<AccessTime />}
                      href="/employee/today-attendance"
                      fullWidth
                    >
                      Chấm công hôm nay
                    </Button>

                    <Button
                      variant="outlined"
                      startIcon={<BeachAccess />}
                      href="/employee/request-leave"
                      fullWidth
                    >
                      Đăng ký nghỉ phép
                    </Button>

                    <Button
                      variant="outlined"
                      startIcon={<Schedule />}
                      href="/employee/overtime-summary"
                      fullWidth
                    >
                      Đăng ký làm thêm
                    </Button>

                    <Button
                      variant="outlined"
                      startIcon={<Notifications />}
                      href="/employee/notifications"
                      fullWidth
                    >
                      Thông báo
                    </Button>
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

export default DashboardPage;

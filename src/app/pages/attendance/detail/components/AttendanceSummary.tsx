// src/pages/attendance-detail/components/AttendanceSummary.tsx
import {
  Card,
  CardContent,
  Grid,
  Typography,
  Box,
  LinearProgress,
} from "@mui/material";
import {
  People,
  EventAvailable,
  EventBusy,
  Schedule,
  TrendingUp,
  AccessTime,
  CheckCircle,
} from "@mui/icons-material";

interface Summary {
  totalEmployees: number;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  onTimeRate: number;
  totalWorkingHours: number;
  averageHours: number;
}

interface Props {
  summary: Summary;
}

export default function AttendanceSummary({ summary }: Props) {
  const presentRate =
    summary.totalEmployees > 0
      ? (summary.presentCount / summary.totalEmployees) * 100
      : 0;

  const statCards = [
    {
      title: "Tổng nhân viên",
      value: summary.totalEmployees,
      icon: <People sx={{ color: "#3b82f6" }} />,
      color: "#3b82f6",
      description: "Số lượng nhân viên",
    },
    {
      title: "Có mặt",
      value: summary.presentCount,
      icon: <EventAvailable sx={{ color: "#10b981" }} />,
      color: "#10b981",
      description: `${presentRate.toFixed(1)}% tổng số`,
    },
    {
      title: "Vắng mặt",
      value: summary.absentCount,
      icon: <EventBusy sx={{ color: "#ef4444" }} />,
      color: "#ef4444",
      description: "Số nhân viên nghỉ",
    },
    {
      title: "Đi muộn",
      value: summary.lateCount,
      icon: <Schedule sx={{ color: "#f59e0b" }} />,
      color: "#f59e0b",
      description: "Số nhân viên đi muộn",
    },
    {
      title: "Tỷ lệ đúng giờ",
      value: `${summary.onTimeRate}%`,
      icon: <CheckCircle sx={{ color: "#8b5cf6" }} />,
      color: "#8b5cf6",
      description: "Tỷ lệ đi làm đúng giờ",
    },
    {
      title: "Giờ làm TB",
      value: `${summary.averageHours}h`,
      icon: <TrendingUp sx={{ color: "#06b6d4" }} />,
      color: "#06b6d4",
      description: "Trung bình giờ làm/người",
    },
  ];

  return (
    <Box className="summary-section" sx={{ py: 3 }}>
      <Grid container spacing={3}>
        {statCards.map((stat, index) => (
          <Grid item xs={12} sm={6} md={4} lg={2} key={index}>
            <Card
              className="summary-card"
              sx={{
                height: 140,
                transition: "all 0.3s ease",
                borderLeft: `4px solid ${stat.color}`,
                "&:hover": {
                  transform: "translateY(-4px)",
                  boxShadow: "0 8px 24px rgba(0, 0, 0, 0.15)",
                },
              }}
            >
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                  {stat.icon}
                  <Typography
                    variant="h6"
                    component="div"
                    sx={{ ml: 1, fontSize: "0.9rem" }}
                  >
                    {stat.title}
                  </Typography>
                </Box>
                <Typography
                  variant="h4"
                  component="div"
                  sx={{ color: stat.color, mb: 1 }}
                >
                  {stat.value}
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ fontSize: "0.75rem" }}
                >
                  {stat.description}
                </Typography>
                {stat.title === "Tỷ lệ đúng giờ" && (
                  <LinearProgress
                    variant="determinate"
                    value={summary.onTimeRate}
                    sx={{
                      mt: 1,
                      height: 4,
                      borderRadius: 2,
                      backgroundColor: "#e5e7eb",
                      "& .MuiLinearProgress-bar": {
                        backgroundColor: stat.color,
                      },
                    }}
                  />
                )}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

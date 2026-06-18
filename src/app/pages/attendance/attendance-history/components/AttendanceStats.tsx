// src/pages/attendance-history/components/AttendanceStats.tsx
import { Card, CardContent, Grid, Typography, Box } from "@mui/material";
import {
  Schedule,
  EventAvailable,
  EventBusy,
  AccessTime,
  TrendingUp,
  Timer,
} from "@mui/icons-material";

interface Stats {
  totalRecords: number;
  presentDays: number;
  absentDays: number;
  lateDays: number;
  totalWorkingHours: number;
  averageHours: number;
  overtimeTotal: number;
}

interface Props {
  stats: Stats;
}

export default function AttendanceStats({ stats }: Props) {
  const statCards = [
    {
      title: "Tổng bản ghi",
      value: stats.totalRecords,
      icon: <Schedule sx={{ color: "#3b82f6" }} />,
      color: "#3b82f6",
      description: "Tổng số lượt chấm công",
    },
    {
      title: "Có mặt",
      value: stats.presentDays,
      icon: <EventAvailable sx={{ color: "#10b981" }} />,
      color: "#10b981",
      description: "Số ngày đi làm đầy đủ",
    },
    {
      title: "Vắng mặt",
      value: stats.absentDays,
      icon: <EventBusy sx={{ color: "#ef4444" }} />,
      color: "#ef4444",
      description: "Số ngày nghỉ làm",
    },
    {
      title: "Đi muộn",
      value: stats.lateDays,
      icon: <Timer sx={{ color: "#f59e0b" }} />,
      color: "#f59e0b",
      description: "Số ngày đi muộn",
    },
    {
      title: "Tổng giờ làm",
      value: `${stats.totalWorkingHours}h`,
      icon: <AccessTime sx={{ color: "#8b5cf6" }} />,
      color: "#8b5cf6",
      description: "Tổng số giờ làm việc",
    },
    {
      title: "Giờ làm trung bình",
      value: `${stats.averageHours}h`,
      icon: <TrendingUp sx={{ color: "#06b6d4" }} />,
      color: "#06b6d4",
      description: "Trung bình giờ làm/ngày",
    },
  ];

  return (
    <Box className="stats-section" sx={{ py: 3 }}>
      <Grid container spacing={3}>
        {statCards.map((stat, index) => (
          <Grid item xs={12} sm={6} md={4} lg={2} key={index}>
            <Card
              className="stat-card"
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
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

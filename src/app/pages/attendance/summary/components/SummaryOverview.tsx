// components/SummaryOverview.tsx
import React from "react";
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  LinearProgress,
} from "@mui/material";
import {
  People,
  Schedule,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  Cancel,
  WatchLater,
} from "@mui/icons-material";
import type { DepartmentStats, PeriodSummary } from "../AttendanceSummaryPage";
import "./SummaryOverview.css";
interface SummaryOverviewProps {
  summary: PeriodSummary;
  departmentStats: DepartmentStats[];
}

const SummaryOverview: React.FC<SummaryOverviewProps> = ({
  summary,
  departmentStats,
}) => {
  const getRateColor = (rate: number) => {
    if (rate >= 90) return "#4caf50";
    if (rate >= 80) return "#8bc34a";
    if (rate >= 70) return "#ff9800";
    return "#f44336";
  };

  const getRateLabel = (rate: number) => {
    if (rate >= 90) return "Xuất sắc";
    if (rate >= 80) return "Tốt";
    if (rate >= 70) return "Trung bình";
    return "Cần cải thiện";
  };

  return (
    <Box>
      {/* Overview Cards */}
      <Grid container spacing={3} sx={{ mb: 4, width: "100%" }}>
        <Grid item xs={12} sm={6} md={3} sx={{ flex: 1 }}>
          <Card className="overview-card excellent">
            <CardContent>
              <Box className="card-header">
                <Box className="card-icon primary">
                  <People sx={{ fontSize: 24 }} />
                </Box>
                <Box>
                  <Typography variant="h6" className="card-label">
                    Tổng nhân viên
                  </Typography>
                  <Typography variant="h4" className="card-value">
                    {summary.totalEmployees}
                  </Typography>
                </Box>
              </Box>
              <Box className="card-trend trend-up">
                <TrendingUp fontSize="small" />
                <Typography variant="body2">+2 so với kỳ trước</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3} sx={{ flex: 1 }}>
          <Card className="overview-card good">
            <CardContent>
              <Box className="card-header">
                <Box className="card-icon success">
                  <CheckCircle sx={{ fontSize: 24 }} />
                </Box>
                <Box>
                  <Typography variant="h6" className="card-label">
                    Tỷ lệ chấm công
                  </Typography>
                  <Typography
                    variant="h4"
                    className="card-value"
                    sx={{ color: getRateColor(summary.averageAttendanceRate) }}
                  >
                    {summary.averageAttendanceRate}%
                  </Typography>
                </Box>
              </Box>
              <Typography
                variant="body2"
                sx={{ color: getRateColor(summary.averageAttendanceRate) }}
              >
                {getRateLabel(summary.averageAttendanceRate)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3} sx={{ flex: 1 }}>
          <Card className="overview-card average">
            <CardContent>
              <Box className="card-header">
                <Box className="card-icon warning">
                  <WatchLater sx={{ fontSize: 24 }} />
                </Box>
                <Box>
                  <Typography variant="h6" className="card-label">
                    Tổng giờ làm
                  </Typography>
                  <Typography variant="h4" className="card-value">
                    {summary.totalWorkingHours}h
                  </Typography>
                </Box>
              </Box>
              <Box className="card-trend trend-up">
                <TrendingUp fontSize="small" />
                <Typography variant="body2">+12h OT</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3} sx={{ flex: 1 }}>
          <Card className="overview-card poor">
            <CardContent>
              <Box className="card-header">
                <Box className="card-icon error">
                  <Cancel sx={{ fontSize: 24 }} />
                </Box>
                <Box>
                  <Typography variant="h6" className="card-label">
                    Vắng mặt
                  </Typography>
                  <Typography variant="h4" className="card-value">
                    {summary.totalAbsent}
                  </Typography>
                </Box>
              </Box>
              <Box className="card-trend trend-down">
                <TrendingDown fontSize="small" />
                <Typography variant="body2">-3 so với kỳ trước</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Department Performance */}
      <Card sx={{ borderRadius: 2 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
            Hiệu suất theo phòng ban
          </Typography>
          <Grid container spacing={3} sx={{ width: "100%" }}>
            {departmentStats.map((dept, index) => (
              <Grid item xs={12} md={6} key={dept.department} sx={{ flex: 1 }}>
                <Box className="department-card">
                  <Box className="department-header">
                    <Typography className="department-name">
                      {dept.department}
                    </Typography>
                    <Box className="employee-count">
                      {dept.totalEmployees} NV
                    </Box>
                  </Box>

                  <Box sx={{ mb: 2 }}>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        mb: 1,
                      }}
                    >
                      <Typography variant="body2" className="stats-label">
                        Tỷ lệ chấm công
                      </Typography>
                      <Typography variant="body2" className="stats-value">
                        {dept.presentRate}%
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={dept.presentRate}
                      sx={{
                        height: 6,
                        borderRadius: 3,
                        backgroundColor: "#e0e0e0",
                        "& .MuiLinearProgress-bar": {
                          backgroundColor: getRateColor(dept.presentRate),
                          borderRadius: 3,
                        },
                      }}
                    />
                  </Box>

                  <Box className="stats-row">
                    <Typography variant="body2" className="stats-label">
                      Tỷ lệ vắng
                    </Typography>
                    <Typography variant="body2" className="stats-value">
                      {dept.absentRate}%
                    </Typography>
                  </Box>

                  <Box className="stats-row">
                    <Typography variant="body2" className="stats-label">
                      Tỷ lệ đi muộn
                    </Typography>
                    <Typography variant="body2" className="stats-value">
                      {dept.lateRate}%
                    </Typography>
                  </Box>

                  <Box className="stats-row">
                    <Typography variant="body2" className="stats-label">
                      Giờ làm trung bình
                    </Typography>
                    <Typography variant="body2" className="stats-value">
                      {dept.averageHours}h
                    </Typography>
                  </Box>

                  <Box className="stats-row">
                    <Typography variant="body2" className="stats-label">
                      Tổng OT
                    </Typography>
                    <Typography variant="body2" className="stats-value">
                      {dept.totalOvertime}h
                    </Typography>
                  </Box>
                </Box>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>
    </Box>
  );
};

export default SummaryOverview;

// components/DepartmentSummary.tsx
import React from "react";
import {
  Card,
  CardContent,
  Typography,
  Box,
  Grid,
  LinearProgress,
} from "@mui/material";
import { TrendingUp, TrendingDown } from "@mui/icons-material";
import type { DepartmentStats } from "../AttendanceSummaryPage";

interface DepartmentSummaryProps {
  departmentStats: DepartmentStats[];
  period: string;
}

const DepartmentSummary: React.FC<DepartmentSummaryProps> = ({
  departmentStats,
  period,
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
      <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
        Thống kê chi tiết theo phòng ban
      </Typography>

      <Grid container spacing={3}>
        {departmentStats.map((dept, index) => (
          <Grid item xs={12} md={6} key={dept.department}>
            <Card className="department-card">
              <CardContent>
                <Box className="department-header">
                  <Typography variant="h6" className="department-name">
                    {dept.department}
                  </Typography>
                  <Box className="employee-count">
                    {dept.totalEmployees} nhân viên
                  </Box>
                </Box>

                {/* Attendance Rate */}
                <Box sx={{ mb: 3 }}>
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
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Typography
                        variant="body2"
                        className="stats-value"
                        sx={{ color: getRateColor(dept.presentRate) }}
                      >
                        {dept.presentRate}%
                      </Typography>
                      <TrendingUp sx={{ fontSize: 16, color: "#4caf50" }} />
                    </Box>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={dept.presentRate}
                    sx={{
                      height: 8,
                      borderRadius: 4,
                      backgroundColor: "#e0e0e0",
                      "& .MuiLinearProgress-bar": {
                        backgroundColor: getRateColor(dept.presentRate),
                        borderRadius: 4,
                      },
                    }}
                  />
                  <Typography
                    variant="caption"
                    sx={{
                      color: getRateColor(dept.presentRate),
                      fontWeight: 500,
                    }}
                  >
                    {getRateLabel(dept.presentRate)}
                  </Typography>
                </Box>

                {/* Stats Grid */}
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Box className="stats-row">
                      <Typography variant="body2" className="stats-label">
                        Vắng mặt
                      </Typography>
                      <Typography
                        variant="body2"
                        className="stats-value"
                        sx={{
                          color: dept.absentRate > 10 ? "#f44336" : "inherit",
                        }}
                      >
                        {dept.absentRate}%
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6}>
                    <Box className="stats-row">
                      <Typography variant="body2" className="stats-label">
                        Đi muộn
                      </Typography>
                      <Typography
                        variant="body2"
                        className="stats-value"
                        sx={{
                          color: dept.lateRate > 15 ? "#ff9800" : "inherit",
                        }}
                      >
                        {dept.lateRate}%
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6}>
                    <Box className="stats-row">
                      <Typography variant="body2" className="stats-label">
                        Giờ làm TB
                      </Typography>
                      <Typography variant="body2" className="stats-value">
                        {dept.averageHours}h
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6}>
                    <Box className="stats-row">
                      <Typography variant="body2" className="stats-label">
                        Tổng OT
                      </Typography>
                      <Typography
                        variant="body2"
                        className="stats-value"
                        sx={{
                          color:
                            dept.totalOvertime > 50 ? "#2196f3" : "inherit",
                        }}
                      >
                        {dept.totalOvertime}h
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>

                {/* Performance Summary */}
                <Box
                  sx={{
                    mt: 2,
                    p: 2,
                    backgroundColor: "#f8f9fa",
                    borderRadius: 2,
                  }}
                >
                  <Typography variant="caption" sx={{ fontWeight: 500 }}>
                    Đánh giá hiệu suất:
                  </Typography>
                  <Typography variant="caption" sx={{ color: "#666", ml: 1 }}>
                    {dept.presentRate >= 90
                      ? "Phòng ban hoạt động xuất sắc"
                      : dept.presentRate >= 80
                      ? "Phòng ban hoạt động tốt"
                      : dept.presentRate >= 70
                      ? "Phòng ban cần cải thiện tỷ lệ chấm công"
                      : "Cần xem xét và có biện pháp cải thiện"}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default DepartmentSummary;

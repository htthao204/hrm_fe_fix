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

// Interface phù hợp với dữ liệu API thực tế
interface DepartmentStats {
  department: string;
  totalEmployees: number;
  presentRate: number;
  absentRate: number;
  lateRate: number;
  averageHours: number;
  totalOvertime: number;
}

interface DepartmentSummaryProps {
  departmentStats: DepartmentStats[];
  period: string;
  loading?: boolean;
}

const DepartmentSummary: React.FC<DepartmentSummaryProps> = ({
  departmentStats,
  period,
  loading = false,
}) => {
  // Hàm xử lý safe number
  const safeNumber = (value: any): number => {
    if (value === null || value === undefined) return 0;
    const num = Number(value);
    return isNaN(num) ? 0 : num;
  };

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

  // Format period để hiển thị
  const formatPeriod = (periodStr: string) => {
    if (!periodStr) return "Chưa xác định";
    const [year, month] = periodStr.split("-");
    return `Tháng ${parseInt(month)}/${year}`;
  };

  // Kiểm tra nếu không có dữ liệu
  if (!departmentStats || departmentStats.length === 0) {
    return (
      <Box sx={{ p: 4, textAlign: "center" }}>
        <Typography variant="h6" color="textSecondary">
          {loading
            ? "Đang tải thống kê phòng ban..."
            : "Không có dữ liệu thống kê phòng ban"}
        </Typography>
        <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
          Kỳ: {formatPeriod(period)}
        </Typography>
      </Box>
    );
  }

  // Debug: Kiểm tra dữ liệu
  console.log("📊 DepartmentSummary received data:", {
    statsCount: departmentStats.length,
    sample: departmentStats[0],
    period: period,
  });

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >
        <Typography variant="h5" sx={{ fontWeight: 600, color: "#3053ab" }}>
          Thống kê chi tiết theo phòng ban
        </Typography>
        <Typography variant="body2" color="textSecondary">
          Kỳ: {formatPeriod(period)}
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {departmentStats.map((dept, index) => {
          // Sử dụng safeNumber để đảm bảo tất cả giá trị đều là number
          const presentRate = safeNumber(dept.presentRate);
          const absentRate = safeNumber(dept.absentRate);
          const lateRate = safeNumber(dept.lateRate);
          const averageHours = safeNumber(dept.averageHours);
          const totalOvertime = safeNumber(dept.totalOvertime);
          const totalEmployees = safeNumber(dept.totalEmployees);
          const departmentName = dept.department || "Chưa xác định";

          return (
            <Grid item xs={12} md={6} lg={4} key={`${departmentName}-${index}`}>
              <Card
                sx={{
                  height: "100%",
                  transition: "transform 0.2s",
                  "&:hover": {
                    transform: "translateY(-4px)",
                    boxShadow: 3,
                  },
                }}
              >
                <CardContent>
                  {/* Header với tên phòng ban và số nhân viên */}
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      mb: 3,
                      pb: 2,
                      borderBottom: "1px solid #e0e0e0",
                    }}
                  >
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      {departmentName}
                    </Typography>
                    <Box
                      sx={{
                        bgcolor: "#e3f2fd",
                        color: "#1976d2",
                        px: 2,
                        py: 0.5,
                        borderRadius: 2,
                        fontSize: "0.875rem",
                        fontWeight: 500,
                      }}
                    >
                      {totalEmployees} NV
                    </Box>
                  </Box>

                  {/* Tỷ lệ chấm công */}
                  <Box sx={{ mb: 3 }}>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        mb: 1,
                      }}
                    >
                      <Typography variant="body2" color="textSecondary">
                        Tỷ lệ có mặt
                      </Typography>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                      >
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 600,
                            color: getRateColor(presentRate),
                          }}
                        >
                          {presentRate.toFixed(1)}%
                        </Typography>
                        {presentRate >= 80 ? (
                          <TrendingUp sx={{ fontSize: 16, color: "#4caf50" }} />
                        ) : (
                          <TrendingDown
                            sx={{ fontSize: 16, color: "#f44336" }}
                          />
                        )}
                      </Box>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={Math.min(presentRate, 100)}
                      sx={{
                        height: 8,
                        borderRadius: 4,
                        backgroundColor: "#e0e0e0",
                        "& .MuiLinearProgress-bar": {
                          backgroundColor: getRateColor(presentRate),
                          borderRadius: 4,
                        },
                      }}
                    />
                    <Typography
                      variant="caption"
                      sx={{
                        color: getRateColor(presentRate),
                        fontWeight: 500,
                        display: "block",
                        mt: 0.5,
                      }}
                    >
                      {getRateLabel(presentRate)}
                    </Typography>
                  </Box>

                  {/* Grid thống kê */}
                  <Grid container spacing={2} sx={{ mb: 2 }}>
                    {/* Vắng mặt */}
                    <Grid item xs={6}>
                      <Box
                        sx={{
                          p: 2,
                          bgcolor: absentRate > 10 ? "#ffebee" : "#f5f5f5",
                          borderRadius: 2,
                          textAlign: "center",
                        }}
                      >
                        <Typography
                          variant="caption"
                          color="textSecondary"
                          display="block"
                        >
                          Vắng mặt
                        </Typography>
                        <Typography
                          variant="h6"
                          sx={{
                            fontWeight: 600,
                            color: absentRate > 10 ? "#f44336" : "inherit",
                          }}
                        >
                          {absentRate.toFixed(1)}%
                        </Typography>
                        {absentRate > 10 && (
                          <Typography
                            variant="caption"
                            color="#f44336"
                            display="block"
                          >
                            Cần lưu ý
                          </Typography>
                        )}
                      </Box>
                    </Grid>

                    {/* Đi muộn */}
                    <Grid item xs={6}>
                      <Box
                        sx={{
                          p: 2,
                          bgcolor: lateRate > 15 ? "#fff3e0" : "#f5f5f5",
                          borderRadius: 2,
                          textAlign: "center",
                        }}
                      >
                        <Typography
                          variant="caption"
                          color="textSecondary"
                          display="block"
                        >
                          Đi muộn
                        </Typography>
                        <Typography
                          variant="h6"
                          sx={{
                            fontWeight: 600,
                            color: lateRate > 15 ? "#ff9800" : "inherit",
                          }}
                        >
                          {lateRate.toFixed(1)}%
                        </Typography>
                        {lateRate > 15 && (
                          <Typography
                            variant="caption"
                            color="#ff9800"
                            display="block"
                          >
                            Cần cải thiện
                          </Typography>
                        )}
                      </Box>
                    </Grid>

                    {/* Giờ làm trung bình */}
                    <Grid item xs={6}>
                      <Box
                        sx={{
                          p: 2,
                          bgcolor: averageHours >= 160 ? "#e8f5e9" : "#f5f5f5",
                          borderRadius: 2,
                          textAlign: "center",
                        }}
                      >
                        <Typography
                          variant="caption"
                          color="textSecondary"
                          display="block"
                        >
                          Giờ làm TB
                        </Typography>
                        <Typography
                          variant="h6"
                          sx={{
                            fontWeight: 600,
                            color: averageHours >= 160 ? "#4caf50" : "inherit",
                          }}
                        >
                          {averageHours.toFixed(1)}h
                        </Typography>
                        <Typography
                          variant="caption"
                          color="textSecondary"
                          display="block"
                        >
                          /tháng
                        </Typography>
                      </Box>
                    </Grid>

                    {/* Tổng OT */}
                    <Grid item xs={6}>
                      <Box
                        sx={{
                          p: 2,
                          bgcolor: totalOvertime > 50 ? "#e3f2fd" : "#f5f5f5",
                          borderRadius: 2,
                          textAlign: "center",
                        }}
                      >
                        <Typography
                          variant="caption"
                          color="textSecondary"
                          display="block"
                        >
                          Tổng OT
                        </Typography>
                        <Typography
                          variant="h6"
                          sx={{
                            fontWeight: 600,
                            color: totalOvertime > 50 ? "#2196f3" : "inherit",
                          }}
                        >
                          {totalOvertime.toFixed(1)}h
                        </Typography>
                        {totalOvertime > 50 && (
                          <Typography
                            variant="caption"
                            color="#2196f3"
                            display="block"
                          >
                            Nhiều OT
                          </Typography>
                        )}
                      </Box>
                    </Grid>
                  </Grid>

                  {/* Đánh giá hiệu suất */}
                  <Box
                    sx={{
                      mt: 2,
                      p: 2,
                      backgroundColor: "#f8f9fa",
                      borderRadius: 2,
                      borderLeft: `4px solid ${getRateColor(presentRate)}`,
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{ fontWeight: 600, display: "block", mb: 0.5 }}
                    >
                      Đánh giá hiệu suất:
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{ color: "#666", lineHeight: 1.4 }}
                    >
                      {presentRate >= 90
                        ? "Phòng ban hoạt động xuất sắc với tỷ lệ chấm công cao và ổn định."
                        : presentRate >= 80
                        ? "Phòng ban hoạt động tốt, duy trì được tỷ lệ chấm công tương đối ổn định."
                        : presentRate >= 70
                        ? "Cần cải thiện tỷ lệ chấm công, chú ý đến tỷ lệ vắng mặt và đi muộn."
                        : "Cần xem xét và có biện pháp cải thiện ngay, tỷ lệ chấm công thấp."}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
};

export default DepartmentSummary;

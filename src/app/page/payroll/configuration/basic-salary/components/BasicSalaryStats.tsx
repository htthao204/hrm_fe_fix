// src/pages/payroll/configuration/basic-salary/components/BasicSalaryStats.tsx
import React from "react";
import { Grid, Card, CardContent, Typography, Box } from "@mui/material";
import {
  People,
  CheckCircle,
  MonetizationOn,
  TrendingUp,
} from "@mui/icons-material";

interface SalaryGradeFromAPI {
  id: number;
  grade_code: string;
  grade_name: string;
  basic_salary: number;
  coefficient: number;
  is_active: boolean;
  min_salary: number;
  max_salary: number;
  created_at?: string;
  updated_at?: string;
}

interface Props {
  salaryGrades: SalaryGradeFromAPI[];
}

const BasicSalaryStats: React.FC<Props> = ({ salaryGrades }) => {
  const formatCurrency = (amount: number | string) => {
    const num = typeof amount === "string" ? parseFloat(amount) : amount;
    if (isNaN(num)) return "0 ₫";
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      minimumFractionDigits: 0,
    }).format(num);
  };

  // Tính toán các chỉ số thống kê từ dữ liệu thật
  const totalGrades = salaryGrades.length;
  const activeGrades = salaryGrades.filter((g) => g.is_active).length;
  const inactiveGrades = totalGrades - activeGrades;

  const totalBasicSalary = salaryGrades.reduce(
    (sum, g) => sum + (g.basic_salary || 0),
    0
  );
  const averageSalary = totalGrades > 0 ? totalBasicSalary / totalGrades : 0;

  const totalCoefficient = salaryGrades.reduce(
    (sum, g) => sum + (g.coefficient || 0),
    0
  );
  const averageCoefficient =
    totalGrades > 0 ? totalCoefficient / totalGrades : 0;

  const highestSalary = Math.max(
    ...salaryGrades.map((g) => g.basic_salary || 0),
    0
  );
  const lowestSalary = Math.min(
    ...salaryGrades
      .filter((g) => g.basic_salary > 0)
      .map((g) => g.basic_salary),
    highestSalary
  );

  const stats = [
    {
      label: "Tổng số bậc lương",
      value: totalGrades,
      icon: <People />,
      color: "#1976d2",
      bgColor: "#e3f2fd",
      unit: "bậc",
    },
    {
      label: "Đang hoạt động",
      value: activeGrades,
      icon: <CheckCircle />,
      color: "#2e7d32",
      bgColor: "#e8f5e8",
      unit: "bậc",
      extra: inactiveGrades > 0 ? `${inactiveGrades} đã tắt` : "",
    },
    {
      label: "Lương cơ bản TB",
      value: formatCurrency(averageSalary),
      icon: <MonetizationOn />,
      color: "#ed6c02",
      bgColor: "#fff3e0",
      unit: "trung bình",
    },
    {
      label: "Hệ số lương TB",
      value: averageCoefficient.toFixed(2),
      icon: <TrendingUp />,
      color: "#7b1fa2",
      bgColor: "#f3e5f5",
      unit: "hệ số",
    },
  ];

  return (
    <Grid container spacing={3} sx={{ mb: 4 }}>
      {stats.map((stat, index) => (
        <Grid item xs={12} sm={6} md={3} key={index}>
          <Card
            sx={{
              height: "100%",
              display: "flex",
              flexDirection: "column",
              boxShadow: 3,
              transition: "0.3s",
              "&:hover": {
                boxShadow: 8,
                transform: "translateY(-4px)",
              },
            }}
          >
            <CardContent sx={{ flexGrow: 1 }}>
              <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: "50%",
                    backgroundColor: stat.bgColor,
                    mr: 2,
                    display: "flex",
                  }}
                >
                  <Box sx={{ color: stat.color }}>{stat.icon}</Box>
                </Box>
                <Box>
                  <Typography
                    color="textSecondary"
                    variant="overline"
                    fontWeight="bold"
                  >
                    {stat.label}
                  </Typography>
                </Box>
              </Box>

              <Typography
                variant="h4"
                sx={{
                  color: stat.color,
                  fontWeight: "bold",
                  mt: 1,
                }}
              >
                {stat.value}
              </Typography>

              <Typography
                variant="body2"
                color="textSecondary"
                sx={{ mt: 0.5 }}
              >
                {stat.unit}
                {stat.extra && (
                  <Typography
                    component="span"
                    color="error"
                    fontSize="0.75rem"
                    ml={1}
                  >
                    ({stat.extra})
                  </Typography>
                )}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      ))}

      {/* Thêm card lương cao nhất/thấp nhất */}
      {totalGrades > 0 && (
        <>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ height: "100%", boxShadow: 3 }}>
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                  <Box
                    sx={{
                      p: 1.5,
                      borderRadius: "50%",
                      backgroundColor: "#ffebee",
                      mr: 2,
                    }}
                  >
                    <Typography color="#c62828" fontWeight="bold">
                      ↑
                    </Typography>
                  </Box>
                  <Box>
                    <Typography
                      color="textSecondary"
                      variant="overline"
                      fontWeight="bold"
                    >
                      Lương cao nhất
                    </Typography>
                  </Box>
                </Box>
                <Typography variant="h4" color="#c62828" fontWeight="bold">
                  {formatCurrency(highestSalary)}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  {salaryGrades.find((g) => g.basic_salary === highestSalary)
                    ?.grade_code || "-"}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ height: "100%", boxShadow: 3 }}>
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                  <Box
                    sx={{
                      p: 1.5,
                      borderRadius: "50%",
                      backgroundColor: "#e8f5e8",
                      mr: 2,
                    }}
                  >
                    <Typography color="#2e7d32" fontWeight="bold">
                      ↓
                    </Typography>
                  </Box>
                  <Box>
                    <Typography
                      color="textSecondary"
                      variant="overline"
                      fontWeight="bold"
                    >
                      Lương thấp nhất
                    </Typography>
                  </Box>
                </Box>
                <Typography variant="h4" color="#2e7d32" fontWeight="bold">
                  {formatCurrency(lowestSalary)}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  {salaryGrades.find((g) => g.basic_salary === lowestSalary)
                    ?.grade_code || "-"}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </>
      )}
    </Grid>
  );
};

export default BasicSalaryStats;

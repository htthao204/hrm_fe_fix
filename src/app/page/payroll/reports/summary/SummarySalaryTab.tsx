// src/pages/payroll/reports/summary/SummarySalaryTab.tsx
import React, { useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Grid,
  Paper,
  LinearProgress,
  Avatar,
  AvatarGroup,
} from "@mui/material";
import {
  TrendingUp as TrendingUpIcon,
  People as PeopleIcon,
  AttachMoney as MoneyIcon,
  Analytics as AnalyticsIcon,
} from "@mui/icons-material";

// Mock data
const summaryData = [
  {
    department: "Kỹ thuật",
    totalEmployees: 45,
    totalSalary: 875000000,
    averageSalary: 19444444,
    salaryGrowth: 8.5,
    positions: [
      { name: "Kỹ sư phần mềm", count: 25, avgSalary: 22000000 },
      { name: "Kỹ sư hệ thống", count: 12, avgSalary: 18000000 },
      { name: "Quản lý dự án", count: 5, avgSalary: 35000000 },
      { name: "Trưởng phòng", count: 3, avgSalary: 45000000 },
    ],
  },
  {
    department: "Kinh doanh",
    totalEmployees: 38,
    totalSalary: 652000000,
    averageSalary: 17157894,
    salaryGrowth: 12.2,
    positions: [
      { name: "Chuyên viên KD", count: 30, avgSalary: 15000000 },
      { name: "Trưởng nhóm KD", count: 5, avgSalary: 25000000 },
      { name: "Trưởng phòng KD", count: 3, avgSalary: 40000000 },
    ],
  },
  {
    department: "Nhân sự",
    totalEmployees: 25,
    totalSalary: 385000000,
    averageSalary: 15400000,
    salaryGrowth: 6.8,
    positions: [
      { name: "Chuyên viên NS", count: 20, avgSalary: 14000000 },
      { name: "Chuyên viên Tuyển dụng", count: 3, avgSalary: 16000000 },
      { name: "Trưởng phòng NS", count: 2, avgSalary: 35000000 },
    ],
  },
  {
    department: "Marketing",
    totalEmployees: 28,
    totalSalary: 420000000,
    averageSalary: 15000000,
    salaryGrowth: 9.3,
    positions: [
      { name: "Chuyên viên MKT", count: 22, avgSalary: 13000000 },
      { name: "Content Creator", count: 4, avgSalary: 12000000 },
      { name: "Trưởng phòng MKT", count: 2, avgSalary: 40000000 },
    ],
  },
];

const SummarySalaryTab: React.FC = () => {
  const [expandedDept, setExpandedDept] = useState<string | null>(null);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  const formatShortCurrency = (amount: number) => {
    if (amount >= 1000000000) {
      return (amount / 1000000000).toFixed(1) + " tỷ";
    }
    if (amount >= 1000000) {
      return (amount / 1000000).toFixed(0) + " tr";
    }
    return formatCurrency(amount);
  };

  const toggleDeptExpansion = (department: string) => {
    setExpandedDept(expandedDept === department ? null : department);
  };

  const totalSummary = {
    totalEmployees: summaryData.reduce(
      (sum, dept) => sum + dept.totalEmployees,
      0
    ),
    totalSalary: summaryData.reduce((sum, dept) => sum + dept.totalSalary, 0),
    averageSalary:
      summaryData.reduce((sum, dept) => sum + dept.totalSalary, 0) /
      summaryData.reduce((sum, dept) => sum + dept.totalEmployees, 0),
    avgGrowth:
      summaryData.reduce((sum, dept) => sum + dept.salaryGrowth, 0) /
      summaryData.length,
  };

  return (
    <Box>
      {/* Overall Summary */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                <Avatar sx={{ bgcolor: "primary.main", mr: 2 }}>
                  <PeopleIcon />
                </Avatar>
                <Box>
                  <Typography color="textSecondary" variant="overline">
                    Tổng nhân viên
                  </Typography>
                  <Typography variant="h4">
                    {totalSummary.totalEmployees}
                  </Typography>
                </Box>
              </Box>
              <LinearProgress
                variant="determinate"
                value={100}
                color="primary"
              />
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                <Avatar sx={{ bgcolor: "success.main", mr: 2 }}>
                  <MoneyIcon />
                </Avatar>
                <Box>
                  <Typography color="textSecondary" variant="overline">
                    Tổng quỹ lương
                  </Typography>
                  <Typography variant="h4" color="success.main">
                    {formatShortCurrency(totalSummary.totalSalary)}
                  </Typography>
                </Box>
              </Box>
              <LinearProgress
                variant="determinate"
                value={100}
                color="success"
              />
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                <Avatar sx={{ bgcolor: "info.main", mr: 2 }}>
                  <AnalyticsIcon />
                </Avatar>
                <Box>
                  <Typography color="textSecondary" variant="overline">
                    Lương trung bình
                  </Typography>
                  <Typography variant="h4" color="info.main">
                    {formatShortCurrency(totalSummary.averageSalary)}
                  </Typography>
                </Box>
              </Box>
              <LinearProgress variant="determinate" value={100} color="info" />
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                <Avatar sx={{ bgcolor: "warning.main", mr: 2 }}>
                  <TrendingUpIcon />
                </Avatar>
                <Box>
                  <Typography color="textSecondary" variant="overline">
                    Tăng trưởng TB
                  </Typography>
                  <Typography variant="h4" color="warning.main">
                    {totalSummary.avgGrowth.toFixed(1)}%
                  </Typography>
                </Box>
              </Box>
              <LinearProgress
                variant="determinate"
                value={totalSummary.avgGrowth}
                color="warning"
              />
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Department Summary Table */}
      <Card>
        <CardContent sx={{ p: 0 }}>
          <Box sx={{ p: 2 }}>
            <Typography variant="h6">
              Tổng hợp lương theo phòng ban - Tháng 12/2024
            </Typography>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ backgroundColor: "grey.50" }}>
                  <TableCell>
                    <strong>Phòng ban</strong>
                  </TableCell>
                  <TableCell align="center">
                    <strong>Số nhân viên</strong>
                  </TableCell>
                  <TableCell align="right">
                    <strong>Tổng lương</strong>
                  </TableCell>
                  <TableCell align="right">
                    <strong>Lương TB</strong>
                  </TableCell>
                  <TableCell align="center">
                    <strong>Tăng trưởng</strong>
                  </TableCell>
                  <TableCell align="center">
                    <strong>Chi tiết</strong>
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {summaryData.map((dept) => (
                  <React.Fragment key={dept.department}>
                    <TableRow
                      sx={{
                        "&:hover": {
                          backgroundColor: "grey.50",
                          cursor: "pointer",
                        },
                      }}
                      onClick={() => toggleDeptExpansion(dept.department)}
                    >
                      <TableCell>
                        <Typography variant="subtitle1" fontWeight="bold">
                          {dept.department}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={dept.totalEmployees}
                          color="primary"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="subtitle1"
                          fontWeight="bold"
                          color="primary"
                        >
                          {formatCurrency(dept.totalSalary)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body1">
                          {formatCurrency(dept.averageSalary)}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          icon={<TrendingUpIcon />}
                          label={`${dept.salaryGrowth}%`}
                          color={
                            dept.salaryGrowth >= 10
                              ? "success"
                              : dept.salaryGrowth >= 5
                              ? "warning"
                              : "default"
                          }
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell align="center">
                        <AvatarGroup max={4}>
                          {dept.positions.map((pos, index) => (
                            <Avatar
                              key={index}
                              sx={{
                                width: 32,
                                height: 32,
                                bgcolor:
                                  index % 2 === 0
                                    ? "primary.main"
                                    : "secondary.main",
                              }}
                            >
                              {pos.count}
                            </Avatar>
                          ))}
                        </AvatarGroup>
                      </TableCell>
                    </TableRow>

                    {/* Expanded Row - Position Details */}
                    {expandedDept === dept.department && (
                      <TableRow>
                        <TableCell colSpan={6} sx={{ p: 0, border: 0 }}>
                          <Box sx={{ p: 3, backgroundColor: "grey.50" }}>
                            <Typography variant="h6" gutterBottom>
                              Chi tiết chức danh - {dept.department}
                            </Typography>
                            <Grid container spacing={2}>
                              {dept.positions.map((position, index) => (
                                <Grid item xs={12} sm={6} md={4} key={index}>
                                  <Card variant="outlined">
                                    <CardContent>
                                      <Typography
                                        variant="subtitle1"
                                        fontWeight="bold"
                                        gutterBottom
                                      >
                                        {position.name}
                                      </Typography>
                                      <Typography
                                        variant="body2"
                                        color="textSecondary"
                                      >
                                        Số lượng: {position.count} người
                                      </Typography>
                                      <Typography
                                        variant="body2"
                                        color="textSecondary"
                                      >
                                        Lương TB:{" "}
                                        {formatCurrency(position.avgSalary)}
                                      </Typography>
                                      <LinearProgress
                                        variant="determinate"
                                        value={
                                          (position.count /
                                            dept.totalEmployees) *
                                          100
                                        }
                                        sx={{ mt: 1 }}
                                      />
                                    </CardContent>
                                  </Card>
                                </Grid>
                              ))}
                            </Grid>
                          </Box>
                        </TableCell>
                      </TableRow>
                    )}
                  </React.Fragment>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Additional Summary Cards */}
      <Grid container spacing={3} sx={{ mt: 3 }}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Phân bổ quỹ lương
              </Typography>
              {summaryData.map((dept, index) => (
                <Box key={dept.department} sx={{ mb: 2 }}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      mb: 1,
                    }}
                  >
                    <Typography variant="body2">{dept.department}</Typography>
                    <Typography variant="body2" fontWeight="bold">
                      {(
                        (dept.totalSalary / totalSummary.totalSalary) *
                        100
                      ).toFixed(1)}
                      %
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={(dept.totalSalary / totalSummary.totalSalary) * 100}
                    color={index % 2 === 0 ? "primary" : "secondary"}
                    sx={{ height: 8, borderRadius: 4 }}
                  />
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                So sánh tăng trưởng
              </Typography>
              {summaryData.map((dept) => (
                <Box key={dept.department} sx={{ mb: 2 }}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      mb: 1,
                    }}
                  >
                    <Typography variant="body2">{dept.department}</Typography>
                    <Chip
                      label={`${dept.salaryGrowth}%`}
                      color={
                        dept.salaryGrowth >= 10
                          ? "success"
                          : dept.salaryGrowth >= 5
                          ? "warning"
                          : "default"
                      }
                      size="small"
                    />
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={Math.min(dept.salaryGrowth, 20)}
                    color={
                      dept.salaryGrowth >= 10
                        ? "success"
                        : dept.salaryGrowth >= 5
                        ? "warning"
                        : "error"
                    }
                    sx={{ height: 8, borderRadius: 4 }}
                  />
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default SummarySalaryTab;

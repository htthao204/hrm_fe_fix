// src/pages/payroll/reports/analysis/CostAnalysisTab.tsx
import React, { useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tabs,
  Tab,
} from "@mui/material";
import {
  PieChart as PieChartIcon,
  BarChart as BarChartIcon,
  ShowChart as LineChartIcon,
  AccountBalance as SalaryIcon,
  Receipt as TaxIcon,
  Security as InsuranceIcon,
} from "@mui/icons-material";

// Mock data
const costAnalysisData = {
  monthly: [
    {
      month: "1/2024",
      totalSalary: 2200000000,
      insurance: 308000000,
      tax: 198000000,
      other: 120000000,
      total: 2826000000,
    },
    {
      month: "2/2024",
      totalSalary: 2250000000,
      insurance: 315000000,
      tax: 202000000,
      other: 125000000,
      total: 2895000000,
    },
    {
      month: "3/2024",
      totalSalary: 2300000000,
      insurance: 322000000,
      tax: 207000000,
      other: 130000000,
      total: 2959000000,
    },
    {
      month: "4/2024",
      totalSalary: 2350000000,
      insurance: 329000000,
      tax: 211000000,
      other: 135000000,
      total: 3025000000,
    },
    {
      month: "5/2024",
      totalSalary: 2400000000,
      insurance: 336000000,
      tax: 216000000,
      other: 140000000,
      total: 3092000000,
    },
    {
      month: "6/2024",
      totalSalary: 2450000000,
      insurance: 343000000,
      tax: 220000000,
      other: 145000000,
      total: 3158000000,
    },
    {
      month: "7/2024",
      totalSalary: 2380000000,
      insurance: 333000000,
      tax: 214000000,
      other: 138000000,
      total: 3065000000,
    },
    {
      month: "8/2024",
      totalSalary: 2420000000,
      insurance: 339000000,
      tax: 218000000,
      other: 142000000,
      total: 3119000000,
    },
    {
      month: "9/2024",
      totalSalary: 2480000000,
      insurance: 347000000,
      tax: 223000000,
      other: 148000000,
      total: 3198000000,
    },
    {
      month: "10/2024",
      totalSalary: 2520000000,
      insurance: 353000000,
      tax: 227000000,
      other: 152000000,
      total: 3252000000,
    },
    {
      month: "11/2024",
      totalSalary: 2550000000,
      insurance: 357000000,
      tax: 230000000,
      other: 155000000,
      total: 3292000000,
    },
    {
      month: "12/2024",
      totalSalary: 2600000000,
      insurance: 364000000,
      tax: 234000000,
      other: 160000000,
      total: 3358000000,
    },
  ],
  byDepartment: [
    {
      department: "Kỹ thuật",
      salary: 875000000,
      insurance: 122500000,
      tax: 78750000,
      total: 1076250000,
      percentage: 32.1,
    },
    {
      department: "Kinh doanh",
      salary: 652000000,
      insurance: 91280000,
      tax: 58680000,
      total: 801880000,
      percentage: 23.9,
    },
    {
      department: "Marketing",
      salary: 420000000,
      insurance: 58800000,
      tax: 37800000,
      total: 516600000,
      percentage: 15.4,
    },
    {
      department: "Nhân sự",
      salary: 385000000,
      insurance: 53900000,
      tax: 34650000,
      total: 473550000,
      percentage: 14.1,
    },
    {
      department: "Kế toán",
      salary: 268000000,
      insurance: 37520000,
      tax: 24120000,
      total: 329520000,
      percentage: 9.8,
    },
    {
      department: "Hành chính",
      salary: 185000000,
      insurance: 25900000,
      tax: 16650000,
      total: 227450000,
      percentage: 6.8,
    },
  ],
  costBreakdown: {
    salary: 68.5,
    insurance: 19.2,
    tax: 12.3,
  },
};

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`cost-analysis-tabpanel-${index}`}
      aria-labelledby={`cost-analysis-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

const CostAnalysisTab: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [timeRange, setTimeRange] = useState("12months");

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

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
    return formatCurrency(amount);
  };

  const currentMonth =
    costAnalysisData.monthly[costAnalysisData.monthly.length - 1];
  const growthRate =
    ((currentMonth.total -
      costAnalysisData.monthly[costAnalysisData.monthly.length - 2].total) /
      costAnalysisData.monthly[costAnalysisData.monthly.length - 2].total) *
    100;

  return (
    <Box>
      {/* Key Metrics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                <SalaryIcon color="primary" sx={{ mr: 2 }} />
                <Box>
                  <Typography color="textSecondary" variant="overline">
                    Tổng chi phí tháng
                  </Typography>
                  <Typography variant="h4" color="primary">
                    {formatShortCurrency(currentMonth.total)}
                  </Typography>
                </Box>
              </Box>
              <Chip
                label={`${growthRate > 0 ? "+" : ""}${growthRate.toFixed(1)}%`}
                color={growthRate > 0 ? "success" : "error"}
                size="small"
              />
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                <SalaryIcon color="success" sx={{ mr: 2 }} />
                <Box>
                  <Typography color="textSecondary" variant="overline">
                    Tổng lương
                  </Typography>
                  <Typography variant="h4" color="success.main">
                    {formatShortCurrency(currentMonth.totalSalary)}
                  </Typography>
                </Box>
              </Box>
              <Typography variant="body2" color="textSecondary">
                {(
                  (currentMonth.totalSalary / currentMonth.total) *
                  100
                ).toFixed(1)}
                % tổng chi phí
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                <InsuranceIcon color="warning" sx={{ mr: 2 }} />
                <Box>
                  <Typography color="textSecondary" variant="overline">
                    Bảo hiểm
                  </Typography>
                  <Typography variant="h4" color="warning.main">
                    {formatShortCurrency(currentMonth.insurance)}
                  </Typography>
                </Box>
              </Box>
              <Typography variant="body2" color="textSecondary">
                {((currentMonth.insurance / currentMonth.total) * 100).toFixed(
                  1
                )}
                % tổng chi phí
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                <TaxIcon color="error" sx={{ mr: 2 }} />
                <Box>
                  <Typography color="textSecondary" variant="overline">
                    Thuế
                  </Typography>
                  <Typography variant="h4" color="error.main">
                    {formatShortCurrency(currentMonth.tax)}
                  </Typography>
                </Box>
              </Box>
              <Typography variant="body2" color="textSecondary">
                {((currentMonth.tax / currentMonth.total) * 100).toFixed(1)}%
                tổng chi phí
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card>
        <CardContent sx={{ p: 0 }}>
          <Box sx={{ borderBottom: 1, borderColor: "divider", px: 2 }}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Tabs value={tabValue} onChange={handleTabChange}>
                <Tab icon={<BarChartIcon />} label="Theo thời gian" />
                <Tab icon={<PieChartIcon />} label="Theo phòng ban" />
                <Tab icon={<LineChartIcon />} label="Phân tích chi phí" />
              </Tabs>
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>Thời gian</InputLabel>
                <Select
                  value={timeRange}
                  label="Thời gian"
                  onChange={(e) => setTimeRange(e.target.value)}
                >
                  <MenuItem value="3months">3 tháng</MenuItem>
                  <MenuItem value="6months">6 tháng</MenuItem>
                  <MenuItem value="12months">12 tháng</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </Box>

          {/* Monthly Trend Tab */}
          <TabPanel value={tabValue} index={0}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: "grey.50" }}>
                    <TableCell>
                      <strong>Tháng</strong>
                    </TableCell>
                    <TableCell align="right">
                      <strong>Lương</strong>
                    </TableCell>
                    <TableCell align="right">
                      <strong>Bảo hiểm</strong>
                    </TableCell>
                    <TableCell align="right">
                      <strong>Thuế</strong>
                    </TableCell>
                    <TableCell align="right">
                      <strong>Chi phí khác</strong>
                    </TableCell>
                    <TableCell align="right">
                      <strong>Tổng cộng</strong>
                    </TableCell>
                    <TableCell align="center">
                      <strong>Tăng trưởng</strong>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {costAnalysisData.monthly.map((month, index) => {
                    const prevMonth = costAnalysisData.monthly[index - 1];
                    const growth = prevMonth
                      ? ((month.total - prevMonth.total) / prevMonth.total) *
                        100
                      : 0;

                    return (
                      <TableRow
                        key={month.month}
                        sx={{ "&:hover": { backgroundColor: "grey.50" } }}
                      >
                        <TableCell>
                          <Typography variant="subtitle1" fontWeight="bold">
                            {month.month}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2">
                            {formatCurrency(month.totalSalary)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" color="warning.main">
                            {formatCurrency(month.insurance)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" color="error.main">
                            {formatCurrency(month.tax)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" color="textSecondary">
                            {formatCurrency(month.other)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography
                            variant="subtitle1"
                            fontWeight="bold"
                            color="primary"
                          >
                            {formatCurrency(month.total)}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          {index > 0 && (
                            <Chip
                              label={`${growth > 0 ? "+" : ""}${growth.toFixed(
                                1
                              )}%`}
                              color={growth > 0 ? "success" : "error"}
                              size="small"
                            />
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </TabPanel>

          {/* By Department Tab */}
          <TabPanel value={tabValue} index={1}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={8}>
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow sx={{ backgroundColor: "grey.50" }}>
                        <TableCell>
                          <strong>Phòng ban</strong>
                        </TableCell>
                        <TableCell align="right">
                          <strong>Lương</strong>
                        </TableCell>
                        <TableCell align="right">
                          <strong>Bảo hiểm</strong>
                        </TableCell>
                        <TableCell align="right">
                          <strong>Thuế</strong>
                        </TableCell>
                        <TableCell align="right">
                          <strong>Tổng cộng</strong>
                        </TableCell>
                        <TableCell align="center">
                          <strong>Tỷ lệ</strong>
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {costAnalysisData.byDepartment.map((dept) => (
                        <TableRow
                          key={dept.department}
                          sx={{ "&:hover": { backgroundColor: "grey.50" } }}
                        >
                          <TableCell>
                            <Typography variant="subtitle1">
                              {dept.department}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Typography variant="body2">
                              {formatCurrency(dept.salary)}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Typography variant="body2" color="warning.main">
                              {formatCurrency(dept.insurance)}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Typography variant="body2" color="error.main">
                              {formatCurrency(dept.tax)}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Typography variant="subtitle1" fontWeight="bold">
                              {formatCurrency(dept.total)}
                            </Typography>
                          </TableCell>
                          <TableCell align="center">
                            <Chip
                              label={`${dept.percentage}%`}
                              color="primary"
                              variant="outlined"
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Grid>
              <Grid item xs={12} md={4}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Phân bổ chi phí
                    </Typography>
                    {costAnalysisData.byDepartment.map((dept, index) => (
                      <Box key={dept.department} sx={{ mb: 2 }}>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            mb: 1,
                          }}
                        >
                          <Typography variant="body2">
                            {dept.department}
                          </Typography>
                          <Typography variant="body2" fontWeight="bold">
                            {dept.percentage}%
                          </Typography>
                        </Box>
                        <Box
                          sx={{
                            height: 8,
                            backgroundColor: "grey.300",
                            borderRadius: 4,
                            overflow: "hidden",
                          }}
                        >
                          <Box
                            sx={{
                              height: "100%",
                              backgroundColor:
                                index % 2 === 0
                                  ? "primary.main"
                                  : "secondary.main",
                              width: `${dept.percentage}%`,
                            }}
                          />
                        </Box>
                      </Box>
                    ))}
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </TabPanel>

          {/* Cost Breakdown Tab */}
          <TabPanel value={tabValue} index={2}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Cơ cấu chi phí
                    </Typography>
                    <Box sx={{ mt: 3 }}>
                      {Object.entries(costAnalysisData.costBreakdown).map(
                        ([key, value], index) => (
                          <Box key={key} sx={{ mb: 3 }}>
                            <Box
                              sx={{
                                display: "flex",
                                justifyContent: "space-between",
                                mb: 1,
                              }}
                            >
                              <Typography
                                variant="body2"
                                textTransform="capitalize"
                              >
                                {key === "salary"
                                  ? "Lương"
                                  : key === "insurance"
                                  ? "Bảo hiểm"
                                  : "Thuế"}
                              </Typography>
                              <Typography variant="body2" fontWeight="bold">
                                {value}%
                              </Typography>
                            </Box>
                            <Box
                              sx={{
                                height: 12,
                                backgroundColor: "grey.300",
                                borderRadius: 6,
                                overflow: "hidden",
                              }}
                            >
                              <Box
                                sx={{
                                  height: "100%",
                                  backgroundColor:
                                    key === "salary"
                                      ? "success.main"
                                      : key === "insurance"
                                      ? "warning.main"
                                      : "error.main",
                                  width: `${value}%`,
                                }}
                              />
                            </Box>
                          </Box>
                        )
                      )}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Chi phí trung bình/NV
                    </Typography>
                    <Box sx={{ mt: 2 }}>
                      <Grid container spacing={2}>
                        <Grid item xs={6}>
                          <Paper sx={{ p: 2, textAlign: "center" }}>
                            <Typography variant="h4" color="primary">
                              {formatShortCurrency(15600000)}
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                              Chi phí/NV/tháng
                            </Typography>
                          </Paper>
                        </Grid>
                        <Grid item xs={6}>
                          <Paper sx={{ p: 2, textAlign: "center" }}>
                            <Typography variant="h4" color="success.main">
                              {formatShortCurrency(187200000)}
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                              Chi phí/NV/năm
                            </Typography>
                          </Paper>
                        </Grid>
                      </Grid>
                    </Box>
                    <Box sx={{ mt: 3 }}>
                      <Typography
                        variant="body2"
                        color="textSecondary"
                        gutterBottom
                      >
                        Hiệu quả chi phí
                      </Typography>
                      <Chip
                        label="Tốt"
                        color="success"
                        variant="filled"
                        sx={{ mr: 1 }}
                      />
                      <Chip
                        label={`Tăng ${growthRate.toFixed(1)}%`}
                        color={growthRate > 10 ? "warning" : "success"}
                        variant="outlined"
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </TabPanel>
        </CardContent>
      </Card>
    </Box>
  );
};

export default CostAnalysisTab;

// src/pages/payroll/configuration/tax-insurance/TaxInsuranceConfigTab.tsx
import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Grid,
  Paper,
  Alert,
  CircularProgress,
  AlertTitle,
} from "@mui/material";
import taxApi from "../../../../../api/taxApi";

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
      id={`tax-insurance-tabpanel-${index}`}
      aria-labelledby={`tax-insurance-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

const TaxInsuranceConfigTab: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [config, setConfig] = useState<any>(null);
  const [brackets, setBrackets] = useState<any[]>([]);
  const [insuranceRates] = useState([
    { type: "Bảo hiểm xã hội", employee: 0.08, employer: 0.17, cap: 36000000 },
    { type: "Bảo hiểm y tế", employee: 0.015, employer: 0.03, cap: 36000000 },
    {
      type: "Bảo hiểm thất nghiệp",
      employee: 0.01,
      employer: 0.01,
      cap: 93600000,
    },
  ]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  const formatPercent = (rate: number) => {
    return `${(rate * 100).toFixed(1)}%`;
  };

  // GỌI API KHI COMPONENT MOUNT
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Gọi đồng thời 2 API
        const [configRes, bracketsRes] = await Promise.all([
          taxApi.getAllConfigs(1, 1, "", true), // Lấy config đang active
          taxApi.getBrackets(new Date().getFullYear()),
        ]);

        const activeConfig = configRes.data?.data?.[0] || null;
        const bracketList = bracketsRes.data?.data || [];

        setConfig(activeConfig);
        setBrackets(bracketList);
      } catch (err: any) {
        console.error("Lỗi tải dữ liệu thuế:", err);
        setError(
          err.response?.data?.message ||
            "Không thể kết nối tới server. Vui lòng kiểm tra mạng hoặc API."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // LOADING
  if (loading) {
    return (
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        minHeight="500px"
        gap={3}
      >
        <CircularProgress size={60} thickness={5} />
        <Typography variant="h6" color="textSecondary">
          Đang tải cấu hình thuế & bảng thuế lũy tiến...
        </Typography>
      </Box>
    );
  }

  // ERROR
  if (error) {
    return (
      <Alert severity="error" sx={{ m: 4 }}>
        <AlertTitle>Kết nối thất bại</AlertTitle>
        {error}
        <br />
        <Typography variant="body2" sx={{ mt: 1 }}>
          Vui lòng kiểm tra:
          <br />• Backend có đang chạy không?
          <br />• Đường dẫn <code>/api/tax/configs</code> và{" "}
          <code>/api/tax/brackets</code> có đúng không?
        </Typography>
      </Alert>
    );
  }

  return (
    <Box>
      <Card elevation={6}>
        <CardContent sx={{ p: 0 }}>
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            centered
            sx={{ borderBottom: 1, borderColor: "divider" }}
          >
            <Tab label="Biểu thuế TNCN" />
            <Tab label="Tỷ lệ bảo hiểm" />
            <Tab label="Cấu hình hiện hành" />
          </Tabs>

          {/* TAB 1: Biểu thuế TNCN */}
          <TabPanel value={tabValue} index={0}>
            <Alert
              severity="info"
              icon={<span role="img">Info</span>}
              sx={{ mb: 3 }}
            >
              <strong>Biểu thuế lũy tiến từng phần</strong> – Áp dụng từ{" "}
              <strong>
                {config
                  ? new Date(config.effective_date).toLocaleDateString("vi-VN")
                  : "chưa xác định"}
              </strong>
            </Alert>

            <TableContainer component={Paper} elevation={3}>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#e3f2fd" }}>
                    <TableCell>
                      <strong>Bậc</strong>
                    </TableCell>
                    <TableCell align="right">
                      <strong>Từ</strong>
                    </TableCell>
                    <TableCell align="right">
                      <strong>Đến</strong>
                    </TableCell>
                    <TableCell align="center">
                      <strong>Thuế suất</strong>
                    </TableCell>
                    <TableCell align="right">
                      <strong>Công thức</strong>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {brackets.map((b: any, i: number) => (
                    <TableRow
                      key={b.id}
                      hover
                      sx={{ "&:hover": { backgroundColor: "#f5f5f5" } }}
                    >
                      <TableCell>
                        <Chip label={`Bậc ${i + 1}`} color="primary" />
                      </TableCell>
                      <TableCell align="right">
                        {formatCurrency(b.min_amount)}
                      </TableCell>
                      <TableCell align="right">
                        {b.max_amount ? (
                          formatCurrency(b.max_amount)
                        ) : (
                          <strong>Trở lên</strong>
                        )}
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={formatPercent(b.tax_rate)}
                          color="error"
                          variant="filled"
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Typography fontSize="0.85rem" color="text.secondary">
                          {b.deduction_amount > 0
                            ? `${formatCurrency(
                                b.deduction_amount
                              )} + ${formatPercent(
                                b.tax_rate
                              )} × (TNTT - ${formatCurrency(b.min_amount)})`
                            : `${formatPercent(b.tax_rate)} × TNTT`}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </TabPanel>

          {/* TAB 2: Tỷ lệ bảo hiểm */}
          <TabPanel value={tabValue} index={1}>
            <Alert severity="warning" sx={{ mb: 3 }}>
              Tỷ lệ đóng bảo hiểm bắt buộc theo Luật BHXH 2025
            </Alert>
            <TableContainer component={Paper} elevation={3}>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#fff3e0" }}>
                    <TableCell>
                      <strong>Loại bảo hiểm</strong>
                    </TableCell>
                    <TableCell align="center">
                      <strong>NLĐ</strong>
                    </TableCell>
                    <TableCell align="center">
                      <strong>NSDLĐ</strong>
                    </TableCell>
                    <TableCell align="center">
                      <strong>Tổng</strong>
                    </TableCell>
                    <TableCell align="right">
                      <strong>Mức lương tối đa</strong>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {insuranceRates.map((ins) => (
                    <TableRow key={ins.type} hover>
                      <TableCell>
                        <strong>{ins.type}</strong>
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={formatPercent(ins.employee)}
                          color="info"
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={formatPercent(ins.employer)}
                          color="secondary"
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={formatPercent(ins.employee + ins.employer)}
                          color="success"
                        />
                      </TableCell>
                      <TableCell align="right">
                        <strong>{formatCurrency(ins.cap)}/tháng</strong>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </TabPanel>

          {/* TAB 3: Cấu hình hiện hành */}
          <TabPanel value={tabValue} index={2}>
            {config ? (
              <Grid container spacing={4}>
                <Grid item xs={12} md={6}>
                  <Card variant="outlined" sx={{ height: "100%" }}>
                    <CardContent>
                      <Typography variant="h6" color="primary" gutterBottom>
                        Giảm trừ gia cảnh
                      </Typography>
                      <Typography variant="h5">
                        Bản thân:{" "}
                        <strong>
                          {formatCurrency(config.personal_deduction)}
                        </strong>
                      </Typography>
                      <Typography variant="h5" sx={{ mt: 2 }}>
                        Người phụ thuộc:{" "}
                        <strong>
                          {formatCurrency(config.dependent_deduction)}
                        </strong>
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Card variant="outlined" sx={{ height: "100%" }}>
                    <CardContent>
                      <Typography variant="h6" color="primary" gutterBottom>
                        Thông tin hiệu lực
                      </Typography>
                      <Typography variant="h5">
                        Từ ngày:{" "}
                        <strong>
                          {new Date(config.effective_date).toLocaleDateString(
                            "vi-VN"
                          )}
                        </strong>
                      </Typography>
                      <Typography sx={{ mt: 2 }}>
                        Trạng thái:{" "}
                        <Chip label="Đang hoạt động" color="success" />
                      </Typography>
                      {config.description && (
                        <Typography sx={{ mt: 2, fontStyle: "italic" }}>
                          Ghi chú: {config.description}
                        </Typography>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            ) : (
              <Alert severity="warning">
                Chưa có cấu hình thuế nào được kích hoạt. Vui lòng liên hệ quản
                trị viên.
              </Alert>
            )}
          </TabPanel>
        </CardContent>
      </Card>
    </Box>
  );
};

export default TaxInsuranceConfigTab;

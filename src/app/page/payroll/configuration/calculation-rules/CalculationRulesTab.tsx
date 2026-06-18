// src/pages/payroll/configuration/PayrollFormulaTab.tsx
import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Grid,
  TextField,
  Button,
  Chip,
  Paper,
  Alert,
  Divider,
  CircularProgress,
  Tooltip,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
} from "@mui/material";
import {
  Calculate as CalculateIcon,
  Save as SaveIcon,
  PlayArrow as TestIcon,
  Refresh as ResetIcon,
  Info as InfoIcon,
  ContentCopy as CopyIcon,
} from "@mui/icons-material";
import { toast } from "react-toastify";
import payrollRuleApi, {
  type PayrollResult,
} from "../../../../../api/payrollRuleApi";
import "./PayrollFormulaTab.css"; // Import CSS riêng

interface TestOverrides {
  base_salary: number;
  overtime_hours: number;
  late_minutes: number;
  actual_working_days: number;
}

const PayrollFormulaTab: React.FC = () => {
  const [rules, setRules] = useState<any[]>([]);
  const [mainRule, setMainRule] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [previewResult, setPreviewResult] = useState<PayrollResult | null>(
    null
  );

  const [testData, setTestData] = useState<TestOverrides>({
    base_salary: 18000000,
    overtime_hours: 20,
    late_minutes: 30,
    actual_working_days: 22,
  });

  const variables = [
    { key: "base_salary", name: "Lương cơ bản", example: "18,000,000" },
    { key: "actual_working_days", name: "Ngày công thực tế", example: "22" },
    { key: "standard_working_days", name: "Ngày công chuẩn", example: "22" },
    { key: "overtime_hours", name: "Giờ tăng ca", example: "20" },
    { key: "late_minutes", name: "Phút đi muộn", example: "30" },
    { key: "number_of_dependents", name: "Người phụ thuộc", example: "1" },
  ];

  useEffect(() => {
    loadPayrollRules();
  }, []);

  const loadPayrollRules = async () => {
    try {
      setLoading(true);
      const res = await payrollRuleApi.getAll(1, 100);
      const activeRules = res.data.data.filter((r: any) => r.is_active);
      setRules(activeRules);

      // Tìm rule chính (NET_SALARY hoặc SALARY_MAIN)
      const main = activeRules.find(
        (r: any) =>
          r.rule_code === "NET_SALARY" ||
          r.rule_code.includes("MAIN") ||
          r.rule_category === "SALARY"
      );
      setMainRule(main || activeRules[0]);
    } catch (err: any) {
      toast.error("Không tải được quy tắc lương: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveMainRule = async () => {
    if (!mainRule?.rule_code || !mainRule?.formula_template) {
      toast.error("Vui lòng nhập mã và công thức!");
      return;
    }

    try {
      setSaving(true);
      const payload = {
        name: mainRule.name,
        rule_code: mainRule.rule_code,
        rule_category: "SALARY",
        rule_type: "FORMULA",
        formula_template: mainRule.formula_template,
        execution_order: 999,
        is_active: true,
      };

      if (mainRule.id) {
        await payrollRuleApi.update(mainRule.id, payload);
        toast.success("Cập nhật công thức thành công!");
      } else {
        await payrollRuleApi.create(payload);
        toast.success("Tạo công thức chính thành công!");
        loadPayrollRules();
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Lưu thất bại");
    } finally {
      setSaving(false);
    }
  };

  const handleTestPayroll = async () => {
    setTesting(true);
    setPreviewResult(null);

    try {
      const result = await payrollRuleApi.handleCalculatePayroll({
        employeeId: 1, // giả lập
        month: "2025-11",
        overrides: testData,
      });

      if (result.success) {
        setPreviewResult(result.data);
        toast.success("Tính lương thành công!");
      }
    } catch (err: any) {
      toast.error("Lỗi tính lương: " + err.message);
    } finally {
      setTesting(false);
    }
  };

  const handleReset = () => {
    if (window.confirm("Đặt lại công thức chính về mặc định?")) {
      setMainRule({
        rule_code: "NET_SALARY",
        name: "Lương thực nhận (Net Salary)",
        formula_template: "gross - totalDeduction",
        execution_order: 999,
      });
      toast.info("Đã reset công thức chính");
    }
  };

  const formatVND = (amount: number) =>
    new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);

  if (loading) {
    return (
      <Box className="payroll-formula-loading">
        <CircularProgress size={60} />
        <Typography variant="h6">Đang tải quy tắc tính lương...</Typography>
      </Box>
    );
  }

  return (
    <Box className="payroll-formula-container">
      <Grid container spacing={4}>
        {/* CẤU HÌNH QUY TẮC CHÍNH */}
        <Grid item xs={12} lg={8} sx={{ width: "100%" }}>
          <Card className="formula-main-card">
            <CardContent>
              <Box className="formula-header">
                <CalculateIcon className="formula-header-icon" />
                <Box>
                  <Typography variant="h5" className="formula-title">
                    Công thức tính lương thực nhận (Net Salary)
                  </Typography>
                  <Typography variant="body2" className="formula-subtitle">
                    Quy tắc cuối cùng quyết định số tiền nhân viên nhận được
                  </Typography>
                </Box>
              </Box>

              <Grid
                container
                spacing={3}
                sx={{ width: "100%", flexDirection: "row" }}
              >
                <Grid item xs={12} sm={6} sx={{ flex: 1 }}>
                  <TextField
                    fullWidth
                    label="Mã quy tắc"
                    value={mainRule?.rule_code || ""}
                    onChange={(e) =>
                      setMainRule({ ...mainRule, rule_code: e.target.value })
                    }
                    disabled={saving}
                    className="formula-input"
                  />
                </Grid>
                <Grid item xs={12} sm={6} sx={{ flex: 1 }}>
                  <TextField
                    fullWidth
                    label="Tên quy tắc"
                    value={mainRule?.name || ""}
                    onChange={(e) =>
                      setMainRule({ ...mainRule, name: e.target.value })
                    }
                    disabled={saving}
                    className="formula-input"
                  />
                </Grid>

                <Grid item xs={12} sx={{ flex: 1 }}>
                  <TextField
                    fullWidth
                    multiline
                    rows={5}
                    label="Công thức cuối cùng"
                    value={mainRule?.formula_template || ""}
                    onChange={(e) =>
                      setMainRule({
                        ...mainRule,
                        formula_template: e.target.value,
                      })
                    }
                    placeholder="Ví dụ: gross - totalDeduction + bonus_special"
                    helperText="Dùng kết quả từ các rule trước: gross, totalDeduction, BASE_SALARY_CALC..."
                    disabled={saving}
                    className="formula-textarea"
                  />
                </Grid>
              </Grid>

              <Box className="formula-actions">
                <Button
                  variant="contained"
                  size="large"
                  startIcon={
                    saving ? <CircularProgress size={20} /> : <SaveIcon />
                  }
                  onClick={handleSaveMainRule}
                  disabled={saving}
                  className="save-button"
                >
                  {saving ? "Đang lưu..." : "Lưu công thức chính"}
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<ResetIcon />}
                  onClick={handleReset}
                  className="reset-button"
                >
                  Reset mặc định
                </Button>
              </Box>
            </CardContent>
          </Card>

          {/* BIẾN SẴN CÓ */}
          <Card className="variables-card">
            <CardContent>
              <Box className="variables-header">
                <InfoIcon className="variables-icon" />
                <Typography variant="h6">
                  Biến có sẵn (Click để chèn)
                </Typography>
              </Box>
              <Box className="variables-container">
                {variables.map((v) => (
                  <Chip
                    key={v.key}
                    label={v.key}
                    clickable
                    color="primary"
                    variant="outlined"
                    onClick={() =>
                      setMainRule({
                        ...mainRule,
                        formula_template:
                          (mainRule?.formula_template || "") + ` ${v.key} `,
                      })
                    }
                    icon={<CopyIcon fontSize="small" />}
                    className="variable-chip"
                  />
                ))}
                <Chip
                  label="gross"
                  color="success"
                  variant="outlined"
                  onClick={() =>
                    setMainRule({
                      ...mainRule,
                      formula_template:
                        (mainRule?.formula_template || "") + " gross ",
                    })
                  }
                  className="variable-chip gross-chip"
                />
                <Chip
                  label="totalDeduction"
                  color="error"
                  variant="outlined"
                  onClick={() =>
                    setMainRule({
                      ...mainRule,
                      formula_template:
                        (mainRule?.formula_template || "") + " totalDeduction ",
                    })
                  }
                  className="variable-chip deduction-chip"
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* XEM TRƯỚC LƯƠNG */}
        <Grid item xs={12} lg={4}>
          <Card className="preview-card">
            <CardContent>
              <Typography variant="h6" className="preview-title">
                Xem trước lương (Preview)
              </Typography>

              <Box className="test-inputs-container">
                {variables.map((v) => (
                  <TextField
                    key={v.key}
                    fullWidth
                    label={v.name}
                    type="number"
                    value={testData[v.key as keyof TestOverrides]}
                    onChange={(e) =>
                      setTestData({
                        ...testData,
                        [v.key]: Number(e.target.value) || 0,
                      })
                    }
                    className="test-input"
                  />
                ))}
              </Box>

              <Button
                fullWidth
                variant="contained"
                color="secondary"
                size="large"
                startIcon={
                  testing ? <CircularProgress size={20} /> : <TestIcon />
                }
                onClick={handleTestPayroll}
                disabled={testing}
                className="test-button"
              >
                {testing ? "Đang tính..." : "Tính thử lương"}
              </Button>

              {previewResult && (
                <Box className="preview-result">
                  <Alert severity="success" className="net-salary-alert">
                    <strong>Lương thực nhận:</strong>{" "}
                    {formatVND(previewResult.summary.net)}
                  </Alert>

                  <TableContainer component={Paper} className="preview-table">
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell className="table-header">
                            <strong>Khoản mục</strong>
                          </TableCell>
                          <TableCell align="right" className="table-header">
                            <strong>Số tiền</strong>
                          </TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {previewResult.details.map((d, i) => (
                          <TableRow key={i} className="table-row">
                            <TableCell className="table-cell">
                              {d.name}
                            </TableCell>
                            <TableCell
                              align="right"
                              className={`amount-cell ${
                                d.amount < 0 ? "negative" : "positive"
                              }`}
                            >
                              {formatVND(d.amount)}
                            </TableCell>
                          </TableRow>
                        ))}
                        <TableRow className="summary-row gross-row">
                          <TableCell className="summary-cell">
                            <strong>TỔNG THU</strong>
                          </TableCell>
                          <TableCell align="right" className="summary-cell">
                            <strong>
                              {formatVND(previewResult.summary.gross)}
                            </strong>
                          </TableCell>
                        </TableRow>
                        <TableRow className="summary-row deduction-row">
                          <TableCell className="summary-cell">
                            <strong>TỔNG CHI</strong>
                          </TableCell>
                          <TableCell align="right" className="summary-cell">
                            <strong>
                              {formatVND(previewResult.summary.totalDeduction)}
                            </strong>
                          </TableCell>
                        </TableRow>
                        <TableRow className="summary-row net-row">
                          <TableCell className="summary-cell">
                            <strong>THỰC NHẬN</strong>
                          </TableCell>
                          <TableCell align="right" className="summary-cell">
                            <Typography variant="h6" className="net-amount">
                              {formatVND(previewResult.summary.net)}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default PayrollFormulaTab;

// src/pages/payroll/configuration/salary-formula/SalaryFormulaTab.tsx
import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Grid,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Paper,
  Alert,
  Divider,
  CircularProgress,
  Tooltip,
} from "@mui/material";
import {
  Calculate as CalculateIcon,
  Save as SaveIcon,
  PlayArrow as TestIcon,
  Refresh as ResetIcon,
  Info as InfoIcon,
} from "@mui/icons-material";
import { toast } from "react-toastify";
import type { CalculationRuleResponse } from "../../../../../api/calculationRuleApi";
import calculationRuleApi, {
  APPLIES_TO_OPTIONS,
} from "../../../../../api/calculationRuleApi";
import { Typography } from "@mui/material";
interface TestData {
  BASIC_SALARY: number;
  ALLOWANCES: number;
  INSURANCE: number;
  TAX: number;
  BONUS: number;
  OVERTIME: number;
  DEDUCTIONS: number;
}

const SalaryFormulaTab: React.FC = () => {
  const [formula, setFormula] = useState<CalculationRuleResponse>({
    id: 0,
    ruleCode: "",
    name: "",
    description: "",
    ruleCategory: "SALARY",
    ruleType: "FORMULA",
    formulaTemplate: "",
    conditionExpression: null,
    defaultValue: 0,
    minValue: null,
    maxValue: null,
    executionOrder: 1,
    isActive: true,
    isSystemRule: false,
    appliesTo: "ALL_EMPLOYEES",
    createdAt: "",
    updatedAt: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<number | null>(null);
  const [testError, setTestError] = useState<string | null>(null);

  const [testData, setTestData] = useState<TestData>({
    BASIC_SALARY: 15000000,
    ALLOWANCES: 3000000,
    INSURANCE: 1050000,
    TAX: 1500000,
    BONUS: 5000000,
    OVERTIME: 2000000,
    DEDUCTIONS: 500000,
  });

  const variables = [
    { name: "BASIC_SALARY", desc: "Lương cơ bản", example: "15,000,000" },
    { name: "ALLOWANCES", desc: "Tổng phụ cấp", example: "3,000,000" },
    { name: "INSURANCE", desc: "Bảo hiểm bắt buộc", example: "1,050,000" },
    { name: "TAX", desc: "Thuế TNCN", example: "1,500,000" },
    { name: "BONUS", desc: "Thưởng hiệu suất", example: "5,000,000" },
    { name: "OVERTIME", desc: "Tiền làm thêm giờ", example: "2,000,000" },
    { name: "DEDUCTIONS", desc: "Các khoản khấu trừ khác", example: "500,000" },
  ];

  useEffect(() => {
    loadMainSalaryFormula();
  }, []);

  const loadMainSalaryFormula = async () => {
    try {
      setLoading(true);
      const response = await calculationRuleApi.getAll(1, 50, {
        ruleCategory: "SALARY",
        ruleType: "FORMULA",
        isActive: true,
      });

      const formulas = response.data.data;
      if (formulas.length > 0) {
        const mainFormula = formulas.sort(
          (a: any, b: any) =>
            (a.executionOrder || 999) - (b.executionOrder || 999)
        )[0];
        setFormula(mainFormula);
      } else {
        setFormula((prev) => ({
          ...prev,
          ruleCode: "SALARY_MAIN_001",
          name: "Công thức lương chính thức",
          description: "Công thức tính lương thực nhận sau khi trừ các khoản",
          formulaTemplate:
            "BASIC_SALARY + ALLOWANCES + BONUS + OVERTIME - INSURANCE - TAX - DEDUCTIONS",
          executionOrder: 1,
          isActive: true,
        }));
      }
    } catch (err: any) {
      toast.error(
        "Không thể tải công thức lương: " + (err.message || "Lỗi mạng")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (
      !formula.ruleCode?.trim() ||
      !formula.name?.trim() ||
      !formula.formulaTemplate?.trim()
    ) {
      toast.error("Vui lòng nhập đầy đủ mã, tên và công thức!");
      return;
    }

    try {
      setSaving(true);
      const payload = {
        ruleCode: formula.ruleCode,
        name: formula.name,
        description: formula.description,
        ruleCategory: "SALARY",
        ruleType: "FORMULA",
        formulaTemplate: formula.formulaTemplate,
        conditionExpression: formula.conditionExpression,
        defaultValue: formula.defaultValue,
        executionOrder: formula.executionOrder,
        isActive: formula.isActive,
        appliesTo: formula.appliesTo,
      };

      if (formula.id) {
        await calculationRuleApi.update(formula.id, payload);
        toast.success("Cập nhật công thức thành công!");
      } else {
        await calculationRuleApi.create(payload);
        toast.success("Tạo công thức lương thành công!");
        await loadMainSalaryFormula();
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Lưu công thức thất bại!");
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    setTestError(null);
    setTestResult(null);
    setTesting(true);

    try {
      let expression = formula.formulaTemplate;

      Object.entries(testData).forEach(([key, value]) => {
        const regex = new RegExp(`\\b${key}\\b`, "g");
        expression = expression.replace(regex, value.toString());
      });

      const result = Function(`"use strict"; return (${expression})`)();

      if (typeof result !== "number" || isNaN(result) || !isFinite(result)) {
        throw new Error("Kết quả không phải là số hợp lệ");
      }

      setTestResult(result);
      toast.success("Kiểm tra công thức thành công!");
    } catch (err: any) {
      const msg = err.message || "Công thức không hợp lệ!";
      setTestError(msg);
      toast.error("Lỗi công thức: " + msg);
    } finally {
      setTesting(false);
    }
  };

  const handleReset = () => {
    if (window.confirm("Đặt lại về công thức mặc định?")) {
      setFormula((prev) => ({
        ...prev,
        ruleCode: "SALARY_MAIN_001",
        name: "Công thức lương chính thức",
        description: "Công thức tính lương thực nhận tiêu chuẩn",
        formulaTemplate:
          "BASIC_SALARY + ALLOWANCES + BONUS + OVERTIME - INSURANCE - TAX - DEDUCTIONS",
        executionOrder: 1,
        isActive: true,
      }));
      setTestResult(null);
      setTestError(null);
      toast.info("Đã đặt lại công thức mặc định");
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="60vh"
        gap={3}
      >
        <CircularProgress size={60} />
        <Typography variant="h6">Đang tải công thức lương...</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Grid container spacing={4}>
        {/* CẤU HÌNH CÔNG THỨC */}
        <Grid item xs={12} lg={8}>
          <Card elevation={3}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={3}>
                <CalculateIcon
                  sx={{ fontSize: 32, mr: 2, color: "primary.main" }}
                />
                <Box>
                  <Typography variant="h5" fontWeight="bold">
                    Công thức tính lương thực nhận
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    Thiết lập công thức chính để tính lương cho toàn bộ nhân
                    viên
                  </Typography>
                </Box>
              </Box>

              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Mã công thức"
                    value={formula.ruleCode}
                    onChange={(e) =>
                      setFormula({ ...formula, ruleCode: e.target.value })
                    }
                    disabled={saving}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Tên công thức"
                    value={formula.name}
                    onChange={(e) =>
                      setFormula({ ...formula, name: e.target.value })
                    }
                    disabled={saving}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    rows={4}
                    label="Công thức tính lương (Formula)"
                    value={formula.formulaTemplate}
                    onChange={(e) =>
                      setFormula({
                        ...formula,
                        formulaTemplate: e.target.value,
                      })
                    }
                    placeholder="VD: BASIC_SALARY + ALLOWANCES - INSURANCE - TAX"
                    helper20Text="Sử dụng các biến bên dưới. Hỗ trợ +, -, *, /, (), &&, ||"
                    disabled={saving}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    rows={2}
                    label="Mô tả"
                    value={formula.description || ""}
                    onChange={(e) =>
                      setFormula({ ...formula, description: e.target.value })
                    }
                    disabled={saving}
                  />
                </Grid>

                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Thứ tự thực hiện"
                    value={formula.executionOrder || 1}
                    onChange={(e) =>
                      setFormula({
                        ...formula,
                        executionOrder: Number(e.target.value) || 1,
                      })
                    }
                    disabled={saving}
                  />
                </Grid>

                <Grid item xs={12} sm={4}>
                  <FormControl fullWidth disabled={saving}>
                    <InputLabel>Áp dụng cho</InputLabel>
                    <Select
                      value={formula.appliesTo || "ALL_EMPLOYEES"}
                      onChange={(e) =>
                        setFormula({
                          ...formula,
                          appliesTo: e.target.value as any,
                        })
                      }
                    >
                      {APPLIES_TO_OPTIONS.map((opt) => (
                        <MenuItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} sm={4}>
                  <FormControl fullWidth disabled={saving}>
                    <InputLabel>Trạng thái</InputLabel>
                    <Select
                      value={formula.isActive ? "active" : "inactive"}
                      onChange={(e) =>
                        setFormula({
                          ...formula,
                          isActive: e.target.value === "active",
                        })
                      }
                    >
                      <MenuItem value="active">Hoạt động</MenuItem>
                      <MenuItem value="inactive">Tạm dừng</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              <Box sx={{ mt: 4, display: "flex", gap: 2 }}>
                <Button
                  variant="contained"
                  size="large"
                  startIcon={
                    saving ? <CircularProgress size={20} /> : <SaveIcon />
                  }
                  onClick={handleSave}
                  disabled={
                    saving || !formula.ruleCode || !formula.formulaTemplate
                  }
                >
                  {saving ? "Đang lưu..." : "Lưu Công thức"}
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<ResetIcon />}
                  onClick={handleReset}
                  disabled={saving}
                >
                  Đặt lại mặc định
                </Button>
              </Box>
            </CardContent>
          </Card>

          {/* BIẾN SỐ CÓ SẴN */}
          <Card sx={{ mt: 4 }}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <InfoIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6">
                  Biến số có sẵn (Click để chèn)
                </Typography>
              </Box>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5 }}>
                {variables.map((v) => (
                  <Tooltip
                    key={v.name}
                    title={`Ví dụ: ${v.example}`}
                    placement="top"
                  >
                    <Chip
                      label={v.name}
                      variant="outlined"
                      color="primary"
                      clickable
                      onClick={() => {
                        setFormula({
                          ...formula,
                          formulaTemplate:
                            formula.formulaTemplate + ` ${v.name} `,
                        });
                      }}
                      sx={{ fontFamily: "monospace", fontWeight: "bold" }}
                    />
                  </Tooltip>
                ))}
              </Box>
              ;
              <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                Hỗ trợ toán tử: + - * / (){" "}
                <Box component="span" fontWeight="bold">
                  &&
                </Box>{" "}
                <Box component="span" fontWeight="bold">
                  ||
                </Box>{" "}
                &gt; &lt; &gt;= &lt;= == !=
                <br />
                <Box component="span" fontWeight="bold">
                  &&
                </Box>{" "}
                = và logic,{" "}
                <Box component="span" fontWeight="bold">
                  ||
                </Box>{" "}
                = hoặc logic
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* KIỂM TRA CÔNG THỨC */}
        <Grid item xs={12} lg={4}>
          <Card elevation={3}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Kiểm tra công thức
              </Typography>

              <Box sx={{ mb: 3 }}>
                {Object.entries(testData).map(([key, value]) => (
                  <TextField
                    key={key}
                    fullWidth
                    label={variables.find((v) => v.name === key)?.desc || key}
                    type="number"
                    value={value}
                    onChange={(e) =>
                      setTestData({
                        ...testData,
                        [key]: Number(e.target.value) || 0,
                      })
                    }
                    sx={{ mb: 2 }}
                    slotProps={{
                      input: {
                        startAdornment: (
                          <Typography
                            color="primary"
                            sx={{
                              mr: 1,
                              fontWeight: "bold",
                              fontSize: "0.875rem",
                            }}
                          >
                            {key}
                          </Typography>
                        ),
                      },
                    }}
                  />
                ))}
              </Box>

              <Button
                fullWidth
                variant="contained"
                size="large"
                color="secondary"
                startIcon={
                  testing ? <CircularProgress size={20} /> : <TestIcon />
                }
                onClick={handleTest}
                disabled={testing || !formula.formulaTemplate}
                sx={{ mb: 3 }}
              >
                {testing ? "Đang tính..." : "Chạy thử nghiệm"}
              </Button>

              {testResult !== null && (
                <Alert severity="success" sx={{ mb: 2 }}>
                  <Typography variant="h6">
                    Kết quả: {formatCurrency(testResult)}
                  </Typography>
                  <Typography variant="body2">
                    Lương thực nhận sau khi áp dụng công thức
                  </Typography>
                </Alert>
              )}

              {testError && (
                <Alert severity="error">
                  <strong>Lỗi công thức:</strong> {testError}
                </Alert>
              )}

              <Divider sx={{ my: 3 }} />

              <Typography variant="subtitle2" gutterBottom>
                Xem trước công thức
              </Typography>
              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  backgroundColor: "#f5f5f5",
                  fontFamily: "monospace",
                }}
              >
                <Typography variant="body1" color="primary">
                  {formula.formulaTemplate || "Chưa có công thức"}
                </Typography>
              </Paper>

              {formula.id > 0 && (
                <Alert severity="info" sx={{ mt: 2 }}>
                  Công thức đang <strong>HOẠT ĐỘNG</strong> với thứ tự{" "}
                  {formula.executionOrder}
                </Alert>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default SalaryFormulaTab;

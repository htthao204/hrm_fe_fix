// src/pages/payroll/processing/caculation/CalculationHistoryTab.tsx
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
  Button,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import {
  Visibility as ViewIcon,
  Download as DownloadIcon,
  Restore as RestoreIcon,
  Compare as CompareIcon,
} from "@mui/icons-material";

// Mock data
const calculationHistory = [
  {
    id: 1,
    period: "2024-12",
    calculationDate: "2024-12-25",
    totalEmployees: 156,
    totalSalary: 2450000000,
    status: "completed",
    calculatedBy: "Nguyễn Văn A",
    notes: "Tính lương tháng 12 - Có điều chỉnh thưởng Tết",
  },
  {
    id: 2,
    period: "2024-11",
    calculationDate: "2024-11-25",
    totalEmployees: 152,
    totalSalary: 2380000000,
    status: "completed",
    calculatedBy: "Nguyễn Văn A",
    notes: "Tính lương tháng 11 - Bình thường",
  },
  {
    id: 3,
    period: "2024-10",
    calculationDate: "2024-10-25",
    totalEmployees: 150,
    totalSalary: 2350000000,
    status: "completed",
    calculatedBy: "Trần Thị B",
    notes: "Tính lương tháng 10 - Có tăng lương đợt 1",
  },
  {
    id: 4,
    period: "2024-09",
    calculationDate: "2024-09-25",
    totalEmployees: 148,
    totalSalary: 2280000000,
    status: "completed",
    calculatedBy: "Trần Thị B",
    notes: "Tính lương tháng 9 - Bình thường",
  },
];

const CalculationHistoryTab: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState("");
  const [compareDialog, setCompareDialog] = useState(false);
  const [selectedHistory, setSelectedHistory] = useState<any>(null);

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

  const handleViewDetails = (history: any) => {
    setSelectedHistory(history);
    // Open details modal or navigate to detail page
    console.log("Xem chi tiết:", history);
  };

  const handleCompare = () => {
    setCompareDialog(true);
  };

  const handleRestore = (period: string) => {
    console.log("Khôi phục kỳ:", period);
  };

  return (
    <Box>
      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom variant="overline">
                Tổng kỳ tính
              </Typography>
              <Typography variant="h4" color="primary">
                {calculationHistory.length}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Kỳ tính lương
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom variant="overline">
                Tổng chi phí
              </Typography>
              <Typography variant="h4" color="info.main">
                {formatShortCurrency(
                  calculationHistory.reduce((sum, h) => sum + h.totalSalary, 0)
                )}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                12 tháng gần nhất
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom variant="overline">
                NV trung bình
              </Typography>
              <Typography variant="h4" color="success.main">
                {Math.round(
                  calculationHistory.reduce(
                    (sum, h) => sum + h.totalEmployees,
                    0
                  ) / calculationHistory.length
                )}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Nhân viên/kỳ
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom variant="overline">
                Lương TB/NV
              </Typography>
              <Typography variant="h4" color="warning.main">
                {formatShortCurrency(
                  calculationHistory.reduce(
                    (sum, h) => sum + h.totalSalary,
                    0
                  ) /
                    calculationHistory.reduce(
                      (sum, h) => sum + h.totalEmployees,
                      0
                    )
                )}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Trung bình
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Controls */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Kỳ tính lương</InputLabel>
                <Select
                  value={selectedPeriod}
                  label="Kỳ tính lương"
                  onChange={(e) => setSelectedPeriod(e.target.value)}
                >
                  <MenuItem value="">Tất cả kỳ</MenuItem>
                  {calculationHistory.map((history) => (
                    <MenuItem key={history.id} value={history.period}>
                      {history.period}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Từ ngày"
                type="date"
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Đến ngày"
                type="date"
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
          </Grid>
          <Box sx={{ mt: 2, display: "flex", gap: 1 }}>
            <Button
              variant="outlined"
              startIcon={<CompareIcon />}
              onClick={handleCompare}
            >
              So sánh kỳ
            </Button>
            <Button variant="outlined" startIcon={<DownloadIcon />}>
              Xuất báo cáo
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* History Table */}
      <Card>
        <CardContent sx={{ p: 0 }}>
          <Box sx={{ p: 2 }}>
            <Typography variant="h6">Lịch sử tính lương</Typography>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ backgroundColor: "grey.50" }}>
                  <TableCell>
                    <strong>Kỳ tính lương</strong>
                  </TableCell>
                  <TableCell>
                    <strong>Ngày tính</strong>
                  </TableCell>
                  <TableCell align="center">
                    <strong>Số NV</strong>
                  </TableCell>
                  <TableCell align="right">
                    <strong>Tổng quỹ lương</strong>
                  </TableCell>
                  <TableCell align="right">
                    <strong>Lương TB</strong>
                  </TableCell>
                  <TableCell>
                    <strong>Người tính</strong>
                  </TableCell>
                  <TableCell>
                    <strong>Ghi chú</strong>
                  </TableCell>
                  <TableCell align="center">
                    <strong>Thao tác</strong>
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {calculationHistory.map((history) => (
                  <TableRow
                    key={history.id}
                    sx={{ "&:hover": { backgroundColor: "grey.50" } }}
                  >
                    <TableCell>
                      <Typography variant="subtitle1" fontWeight="bold">
                        {history.period}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {new Date(history.calculationDate).toLocaleDateString(
                          "vi-VN"
                        )}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={history.totalEmployees}
                        color="primary"
                        variant="outlined"
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Typography
                        variant="subtitle1"
                        fontWeight="bold"
                        color="primary"
                      >
                        {formatCurrency(history.totalSalary)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2">
                        {formatCurrency(
                          history.totalSalary / history.totalEmployees
                        )}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {history.calculatedBy}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="textSecondary">
                        {history.notes}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <IconButton
                        color="primary"
                        size="small"
                        onClick={() => handleViewDetails(history)}
                      >
                        <ViewIcon />
                      </IconButton>
                      <IconButton
                        color="info"
                        size="small"
                        onClick={() => handleRestore(history.period)}
                      >
                        <RestoreIcon />
                      </IconButton>
                      <IconButton color="success" size="small">
                        <DownloadIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Compare Dialog */}
      <Dialog
        open={compareDialog}
        onClose={() => setCompareDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>So sánh kỳ tính lương</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={6}>
              <FormControl fullWidth>
                <InputLabel>Kỳ 1</InputLabel>
                <Select label="Kỳ 1">
                  {calculationHistory.map((history) => (
                    <MenuItem key={history.id} value={history.period}>
                      {history.period}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6}>
              <FormControl fullWidth>
                <InputLabel>Kỳ 2</InputLabel>
                <Select label="Kỳ 2">
                  {calculationHistory.map((history) => (
                    <MenuItem key={history.id} value={history.period}>
                      {history.period}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
          {/* Comparison results would be displayed here */}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCompareDialog(false)}>Hủy</Button>
          <Button variant="contained">So sánh</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CalculationHistoryTab;

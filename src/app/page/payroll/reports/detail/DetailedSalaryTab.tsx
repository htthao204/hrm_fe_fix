// src/pages/payroll/reports/detail/DetailedSalaryTab.tsx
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
  Tooltip,
  Paper,
} from "@mui/material";
import {
  Download as DownloadIcon,
  Print as PrintIcon,
  FilterList as FilterIcon,
  Visibility as ViewIcon,
  PictureAsPdf as PdfIcon,
  Email as EmailIcon,
} from "@mui/icons-material";

// Mock data
const detailedSalaryData = [
  {
    id: 1,
    employeeCode: "NV001",
    employeeName: "Nguyễn Văn A",
    department: "Kỹ thuật",
    position: "Kỹ sư phần mềm",
    basicSalary: 15000000,
    allowances: 3000000,
    overtime: 1500000,
    bonus: 2000000,
    insurance: 1050000,
    tax: 1500000,
    otherDeductions: 500000,
    netSalary: 17450000,
    paymentDate: "2024-12-28",
    status: "paid",
  },
  {
    id: 2,
    employeeCode: "NV002",
    employeeName: "Trần Thị B",
    department: "Kinh doanh",
    position: "Chuyên viên kinh doanh",
    basicSalary: 12000000,
    allowances: 2000000,
    overtime: 800000,
    bonus: 5000000,
    insurance: 840000,
    tax: 1800000,
    otherDeductions: 300000,
    netSalary: 16760000,
    paymentDate: "2024-12-28",
    status: "paid",
  },
  {
    id: 3,
    employeeCode: "NV003",
    employeeName: "Lê Văn C",
    department: "Nhân sự",
    position: "Chuyên viên nhân sự",
    basicSalary: 10000000,
    allowances: 1500000,
    overtime: 500000,
    bonus: 1000000,
    insurance: 700000,
    tax: 750000,
    otherDeductions: 200000,
    netSalary: 11050000,
    paymentDate: "2024-12-28",
    status: "pending",
  },
];

const DetailedSalaryTab: React.FC = () => {
  const [filterDepartment, setFilterDepartment] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
  const [payslipDialog, setPayslipDialog] = useState(false);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "success";
      case "pending":
        return "warning";
      case "cancelled":
        return "error";
      default:
        return "default";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "paid":
        return "Đã thanh toán";
      case "pending":
        return "Chờ thanh toán";
      case "cancelled":
        return "Đã hủy";
      default:
        return status;
    }
  };

  const filteredData = detailedSalaryData.filter((employee) => {
    const matchesDepartment =
      filterDepartment === "all" || employee.department === filterDepartment;
    const matchesStatus =
      filterStatus === "all" || employee.status === filterStatus;
    const matchesSearch =
      searchTerm === "" ||
      employee.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.employeeCode.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesDepartment && matchesStatus && matchesSearch;
  });

  const departments = [
    ...new Set(detailedSalaryData.map((item) => item.department)),
  ];

  const handleViewPayslip = (employee: any) => {
    setSelectedEmployee(employee);
    setPayslipDialog(true);
  };

  const summary = {
    totalEmployees: filteredData.length,
    totalNetSalary: filteredData.reduce((sum, emp) => sum + emp.netSalary, 0),
    totalBasicSalary: filteredData.reduce(
      (sum, emp) => sum + emp.basicSalary,
      0
    ),
    totalAllowances: filteredData.reduce((sum, emp) => sum + emp.allowances, 0),
  };

  return (
    <Box>
      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom variant="overline">
                Tổng nhân viên
              </Typography>
              <Typography variant="h4" color="primary">
                {summary.totalEmployees}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Nhân viên
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom variant="overline">
                Tổng lương thực
              </Typography>
              <Typography variant="h4" color="success.main">
                {formatCurrency(summary.totalNetSalary)}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Thực chi
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom variant="overline">
                Tổng lương cơ bản
              </Typography>
              <Typography variant="h4" color="info.main">
                {formatCurrency(summary.totalBasicSalary)}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Lương cơ bản
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom variant="overline">
                Tổng phụ cấp
              </Typography>
              <Typography variant="h4" color="warning.main">
                {formatCurrency(summary.totalAllowances)}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Phụ cấp
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                size="small"
                label="Tìm kiếm nhân viên"
                placeholder="Nhập mã hoặc tên NV..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Phòng ban</InputLabel>
                <Select
                  value={filterDepartment}
                  label="Phòng ban"
                  onChange={(e) => setFilterDepartment(e.target.value)}
                >
                  <MenuItem value="all">Tất cả phòng ban</MenuItem>
                  {departments.map((dept) => (
                    <MenuItem key={dept} value={dept}>
                      {dept}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Trạng thái</InputLabel>
                <Select
                  value={filterStatus}
                  label="Trạng thái"
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <MenuItem value="all">Tất cả trạng thái</MenuItem>
                  <MenuItem value="paid">Đã thanh toán</MenuItem>
                  <MenuItem value="pending">Chờ thanh toán</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <Box sx={{ display: "flex", gap: 1 }}>
                <Button
                  variant="outlined"
                  startIcon={<FilterIcon />}
                  onClick={() => {
                    setFilterDepartment("all");
                    setFilterStatus("all");
                    setSearchTerm("");
                  }}
                >
                  Xóa lọc
                </Button>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Detailed Salary Table */}
      <Card>
        <CardContent sx={{ p: 0 }}>
          <Box
            sx={{
              p: 2,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Typography variant="h6">
              Bảng lương chi tiết - Tháng 12/2024
            </Typography>
            <Box sx={{ display: "flex", gap: 1 }}>
              <Tooltip title="Xuất Excel">
                <IconButton color="success">
                  <DownloadIcon />
                </IconButton>
              </Tooltip>
              <Tooltip title="Xuất PDF">
                <IconButton color="error">
                  <PdfIcon />
                </IconButton>
              </Tooltip>
              <Tooltip title="In báo cáo">
                <IconButton color="info">
                  <PrintIcon />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>

          <TableContainer sx={{ maxHeight: 600 }}>
            <Table stickyHeader>
              <TableHead>
                <TableRow sx={{ backgroundColor: "grey.50" }}>
                  <TableCell>
                    <strong>Mã NV</strong>
                  </TableCell>
                  <TableCell>
                    <strong>Họ tên</strong>
                  </TableCell>
                  <TableCell>
                    <strong>Phòng ban</strong>
                  </TableCell>
                  <TableCell>
                    <strong>Chức vụ</strong>
                  </TableCell>
                  <TableCell align="right">
                    <strong>Lương cơ bản</strong>
                  </TableCell>
                  <TableCell align="right">
                    <strong>Phụ cấp</strong>
                  </TableCell>
                  <TableCell align="right">
                    <strong>Làm thêm</strong>
                  </TableCell>
                  <TableCell align="right">
                    <strong>Thưởng</strong>
                  </TableCell>
                  <TableCell align="right">
                    <strong>Bảo hiểm</strong>
                  </TableCell>
                  <TableCell align="right">
                    <strong>Thuế</strong>
                  </TableCell>
                  <TableCell align="right">
                    <strong>Khấu trừ</strong>
                  </TableCell>
                  <TableCell align="right">
                    <strong>Thực nhận</strong>
                  </TableCell>
                  <TableCell align="center">
                    <strong>Trạng thái</strong>
                  </TableCell>
                  <TableCell align="center">
                    <strong>Thao tác</strong>
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredData.map((employee) => (
                  <TableRow
                    key={employee.id}
                    sx={{ "&:hover": { backgroundColor: "grey.50" } }}
                  >
                    <TableCell>
                      <Typography variant="subtitle2" fontWeight="bold">
                        {employee.employeeCode}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="subtitle1">
                        {employee.employeeName}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={employee.department}
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {employee.position}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2">
                        {formatCurrency(employee.basicSalary)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" color="success.main">
                        +{formatCurrency(employee.allowances)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" color="success.main">
                        +{formatCurrency(employee.overtime)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" color="success.main">
                        +{formatCurrency(employee.bonus)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" color="error.main">
                        -{formatCurrency(employee.insurance)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" color="error.main">
                        -{formatCurrency(employee.tax)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" color="error.main">
                        -{formatCurrency(employee.otherDeductions)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography
                        variant="subtitle1"
                        fontWeight="bold"
                        color="primary"
                      >
                        {formatCurrency(employee.netSalary)}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={getStatusLabel(employee.status)}
                        color={getStatusColor(employee.status) as any}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Tooltip title="Xem phiếu lương">
                        <IconButton
                          color="primary"
                          size="small"
                          onClick={() => handleViewPayslip(employee)}
                        >
                          <ViewIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Gửi email">
                        <IconButton color="info" size="small">
                          <EmailIcon />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Payslip Dialog */}
      <Dialog
        open={payslipDialog}
        onClose={() => setPayslipDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Phiếu lương - {selectedEmployee?.employeeName}
        </DialogTitle>
        <DialogContent>
          {selectedEmployee && (
            <Paper sx={{ p: 3, mt: 1 }}>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="body2" color="textSecondary">
                    Mã nhân viên:
                  </Typography>
                  <Typography variant="body1" fontWeight="bold">
                    {selectedEmployee.employeeCode}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="textSecondary">
                    Họ tên:
                  </Typography>
                  <Typography variant="body1" fontWeight="bold">
                    {selectedEmployee.employeeName}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="textSecondary">
                    Phòng ban:
                  </Typography>
                  <Typography variant="body1">
                    {selectedEmployee.department}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="textSecondary">
                    Chức vụ:
                  </Typography>
                  <Typography variant="body1">
                    {selectedEmployee.position}
                  </Typography>
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
                    Thu nhập
                  </Typography>
                </Grid>

                <Grid item xs={6}>
                  <Typography variant="body2">Lương cơ bản:</Typography>
                </Grid>
                <Grid item xs={6} textAlign="right">
                  <Typography variant="body2">
                    {formatCurrency(selectedEmployee.basicSalary)}
                  </Typography>
                </Grid>

                <Grid item xs={6}>
                  <Typography variant="body2">Phụ cấp:</Typography>
                </Grid>
                <Grid item xs={6} textAlign="right">
                  <Typography variant="body2" color="success.main">
                    +{formatCurrency(selectedEmployee.allowances)}
                  </Typography>
                </Grid>

                <Grid item xs={6}>
                  <Typography variant="body2">Làm thêm:</Typography>
                </Grid>
                <Grid item xs={6} textAlign="right">
                  <Typography variant="body2" color="success.main">
                    +{formatCurrency(selectedEmployee.overtime)}
                  </Typography>
                </Grid>

                <Grid item xs={6}>
                  <Typography variant="body2">Thưởng:</Typography>
                </Grid>
                <Grid item xs={6} textAlign="right">
                  <Typography variant="body2" color="success.main">
                    +{formatCurrency(selectedEmployee.bonus)}
                  </Typography>
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
                    Khấu trừ
                  </Typography>
                </Grid>

                <Grid item xs={6}>
                  <Typography variant="body2">Bảo hiểm:</Typography>
                </Grid>
                <Grid item xs={6} textAlign="right">
                  <Typography variant="body2" color="error.main">
                    -{formatCurrency(selectedEmployee.insurance)}
                  </Typography>
                </Grid>

                <Grid item xs={6}>
                  <Typography variant="body2">Thuế TNCN:</Typography>
                </Grid>
                <Grid item xs={6} textAlign="right">
                  <Typography variant="body2" color="error.main">
                    -{formatCurrency(selectedEmployee.tax)}
                  </Typography>
                </Grid>

                <Grid item xs={6}>
                  <Typography variant="body2">Khấu trừ khác:</Typography>
                </Grid>
                <Grid item xs={6} textAlign="right">
                  <Typography variant="body2" color="error.main">
                    -{formatCurrency(selectedEmployee.otherDeductions)}
                  </Typography>
                </Grid>

                <Grid
                  item
                  xs={12}
                  sx={{ borderTop: 1, borderColor: "divider", pt: 2, mt: 2 }}
                >
                  <Grid container>
                    <Grid item xs={6}>
                      <Typography variant="h6">Thực nhận:</Typography>
                    </Grid>
                    <Grid item xs={6} textAlign="right">
                      <Typography
                        variant="h5"
                        color="primary"
                        fontWeight="bold"
                      >
                        {formatCurrency(selectedEmployee.netSalary)}
                      </Typography>
                    </Grid>
                  </Grid>
                </Grid>
              </Grid>
            </Paper>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPayslipDialog(false)}>Đóng</Button>
          <Button variant="contained" startIcon={<PrintIcon />}>
            In phiếu lương
          </Button>
          <Button variant="outlined" startIcon={<PdfIcon />}>
            Xuất PDF
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DetailedSalaryTab;

// src/pages/payroll/approval/approval_tab/PayrollApprovalTab.tsx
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
  Checkbox,
  Alert,
  Paper,
} from "@mui/material";
import {
  Check as ApproveIcon,
  Close as RejectIcon,
  Visibility as ViewIcon,
  Download as DownloadIcon,
  Send as SendIcon,
  FilterList as FilterIcon,
} from "@mui/icons-material";

// Mock data
const payrollApprovalData = [
  {
    id: 1,
    payrollPeriod: "2024-12",
    department: "Kỹ thuật",
    totalEmployees: 45,
    totalAmount: 875000000,
    submittedBy: "Trưởng phòng KT",
    submittedDate: "2024-12-26",
    status: "pending",
    priority: "high",
  },
  {
    id: 2,
    payrollPeriod: "2024-12",
    department: "Kinh doanh",
    totalEmployees: 38,
    totalAmount: 652000000,
    submittedBy: "Trưởng phòng KD",
    submittedDate: "2024-12-26",
    status: "pending",
    priority: "medium",
  },
  {
    id: 3,
    payrollPeriod: "2024-12",
    department: "Nhân sự",
    totalEmployees: 25,
    totalAmount: 385000000,
    submittedBy: "Trưởng phòng NS",
    submittedDate: "2024-12-25",
    status: "approved",
    priority: "low",
  },
  {
    id: 4,
    payrollPeriod: "2024-12",
    department: "Marketing",
    totalEmployees: 28,
    totalAmount: 420000000,
    submittedBy: "Trưởng phòng MKT",
    submittedDate: "2024-12-25",
    status: "rejected",
    priority: "medium",
    rejectionReason: "Sai số liệu chấm công",
  },
];

const PayrollApprovalTab: React.FC = () => {
  const [selectedItems, setSelectedItems] = useState<number[]>([]);
  const [filterDepartment, setFilterDepartment] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [detailDialog, setDetailDialog] = useState(false);
  const [rejectDialog, setRejectDialog] = useState(false);
  const [selectedPayroll, setSelectedPayroll] = useState<any>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "success";
      case "pending":
        return "warning";
      case "rejected":
        return "error";
      default:
        return "default";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "approved":
        return "Đã duyệt";
      case "pending":
        return "Chờ duyệt";
      case "rejected":
        return "Từ chối";
      default:
        return status;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "error";
      case "medium":
        return "warning";
      case "low":
        return "success";
      default:
        return "default";
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case "high":
        return "Cao";
      case "medium":
        return "Trung bình";
      case "low":
        return "Thấp";
      default:
        return priority;
    }
  };

  const filteredData = payrollApprovalData.filter((item) => {
    return (
      (filterDepartment === "all" || item.department === filterDepartment) &&
      (filterStatus === "all" || item.status === filterStatus)
    );
  });

  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      const allIds = filteredData
        .filter((item) => item.status === "pending")
        .map((item) => item.id);
      setSelectedItems(allIds);
    } else {
      setSelectedItems([]);
    }
  };

  const handleSelectItem = (id: number) => {
    setSelectedItems((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleApprove = (id?: number) => {
    const idsToApprove = id ? [id] : selectedItems;
    console.log("Phê duyệt:", idsToApprove);
    // API call to approve
    setSelectedItems([]);
  };

  const handleReject = (id?: number) => {
    const payroll = id ? payrollApprovalData.find((p) => p.id === id) : null;
    setSelectedPayroll(payroll);
    setRejectDialog(true);
  };

  const confirmReject = () => {
    console.log("Từ chối:", selectedPayroll?.id, "Lý do:", rejectionReason);
    setRejectDialog(false);
    setRejectionReason("");
    setSelectedPayroll(null);
  };

  const handleViewDetails = (payroll: any) => {
    setSelectedPayroll(payroll);
    setDetailDialog(true);
  };

  const departments = [
    ...new Set(payrollApprovalData.map((item) => item.department)),
  ];

  return (
    <Box>
      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom variant="overline">
                Chờ duyệt
              </Typography>
              <Typography variant="h4" color="warning.main">
                {
                  payrollApprovalData.filter((p) => p.status === "pending")
                    .length
                }
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Phòng ban
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom variant="overline">
                Đã duyệt
              </Typography>
              <Typography variant="h4" color="success.main">
                {
                  payrollApprovalData.filter((p) => p.status === "approved")
                    .length
                }
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Phòng ban
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom variant="overline">
                Tổng nhân viên
              </Typography>
              <Typography variant="h4" color="info.main">
                {payrollApprovalData.reduce(
                  (sum, p) => sum + p.totalEmployees,
                  0
                )}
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
                Tổng quỹ lương
              </Typography>
              <Typography variant="h4" color="primary">
                {formatCurrency(
                  payrollApprovalData.reduce((sum, p) => sum + p.totalAmount, 0)
                )}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Thực chi
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters and Bulk Actions */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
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
                  <MenuItem value="pending">Chờ duyệt</MenuItem>
                  <MenuItem value="approved">Đã duyệt</MenuItem>
                  <MenuItem value="rejected">Từ chối</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end" }}>
                <Button
                  variant="outlined"
                  startIcon={<FilterIcon />}
                  onClick={() => {
                    setFilterDepartment("all");
                    setFilterStatus("all");
                  }}
                >
                  Xóa bộ lọc
                </Button>
                {selectedItems.length > 0 && (
                  <>
                    <Button
                      variant="contained"
                      startIcon={<ApproveIcon />}
                      onClick={() => handleApprove()}
                      sx={{
                        backgroundColor: "#2e7d32",
                        "&:hover": { backgroundColor: "#1b5e20" },
                      }}
                    >
                      Duyệt ({selectedItems.length})
                    </Button>
                    <Button
                      variant="outlined"
                      color="error"
                      startIcon={<RejectIcon />}
                      onClick={() => handleReject()}
                    >
                      Từ chối ({selectedItems.length})
                    </Button>
                  </>
                )}
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Approval Table */}
      <Card>
        <CardContent sx={{ p: 0 }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ backgroundColor: "grey.50" }}>
                  <TableCell padding="checkbox">
                    <Checkbox
                      indeterminate={
                        selectedItems.length > 0 &&
                        selectedItems.length <
                          filteredData.filter((p) => p.status === "pending")
                            .length
                      }
                      checked={
                        filteredData.filter((p) => p.status === "pending")
                          .length > 0 &&
                        selectedItems.length ===
                          filteredData.filter((p) => p.status === "pending")
                            .length
                      }
                      onChange={handleSelectAll}
                      disabled={
                        filteredData.filter((p) => p.status === "pending")
                          .length === 0
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <strong>Kỳ lương</strong>
                  </TableCell>
                  <TableCell>
                    <strong>Phòng ban</strong>
                  </TableCell>
                  <TableCell align="center">
                    <strong>Số NV</strong>
                  </TableCell>
                  <TableCell align="right">
                    <strong>Tổng lương</strong>
                  </TableCell>
                  <TableCell>
                    <strong>Người gửi</strong>
                  </TableCell>
                  <TableCell align="center">
                    <strong>Độ ưu tiên</strong>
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
                {filteredData.map((payroll) => (
                  <TableRow
                    key={payroll.id}
                    sx={{
                      "&:hover": { backgroundColor: "grey.50" },
                      ...(payroll.status === "pending" && {
                        backgroundColor: "warning.light",
                      }),
                    }}
                  >
                    <TableCell padding="checkbox">
                      <Checkbox
                        checked={selectedItems.includes(payroll.id)}
                        onChange={() => handleSelectItem(payroll.id)}
                        disabled={payroll.status !== "pending"}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="subtitle1" fontWeight="bold">
                        {payroll.payrollPeriod}
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        {new Date(payroll.submittedDate).toLocaleDateString(
                          "vi-VN"
                        )}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="subtitle1">
                        {payroll.department}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={payroll.totalEmployees}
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
                        {formatCurrency(payroll.totalAmount)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {payroll.submittedBy}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={getPriorityLabel(payroll.priority)}
                        color={getPriorityColor(payroll.priority) as any}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={getStatusLabel(payroll.status)}
                        color={getStatusColor(payroll.status) as any}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="center">
                      <IconButton
                        color="primary"
                        size="small"
                        onClick={() => handleViewDetails(payroll)}
                      >
                        <ViewIcon />
                      </IconButton>
                      {payroll.status === "pending" && (
                        <>
                          <IconButton
                            color="success"
                            size="small"
                            onClick={() => handleApprove(payroll.id)}
                          >
                            <ApproveIcon />
                          </IconButton>
                          <IconButton
                            color="error"
                            size="small"
                            onClick={() => handleReject(payroll.id)}
                          >
                            <RejectIcon />
                          </IconButton>
                        </>
                      )}
                      <IconButton color="info" size="small">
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

      {/* Detail Dialog */}
      <Dialog
        open={detailDialog}
        onClose={() => setDetailDialog(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          Chi tiết bảng lương - {selectedPayroll?.department}
        </DialogTitle>
        <DialogContent>
          {selectedPayroll && (
            <Grid container spacing={3} sx={{ mt: 1 }}>
              <Grid item xs={6}>
                <Typography variant="body2" color="textSecondary">
                  Kỳ lương:
                </Typography>
                <Typography variant="body1" fontWeight="bold">
                  {selectedPayroll.payrollPeriod}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="textSecondary">
                  Phòng ban:
                </Typography>
                <Typography variant="body1">
                  {selectedPayroll.department}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="textSecondary">
                  Số nhân viên:
                </Typography>
                <Typography variant="body1">
                  {selectedPayroll.totalEmployees}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="textSecondary">
                  Tổng lương:
                </Typography>
                <Typography variant="h6" color="primary">
                  {formatCurrency(selectedPayroll.totalAmount)}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="textSecondary">
                  Người gửi:
                </Typography>
                <Typography variant="body1">
                  {selectedPayroll.submittedBy}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="textSecondary">
                  Ngày gửi:
                </Typography>
                <Typography variant="body1">
                  {new Date(selectedPayroll.submittedDate).toLocaleDateString(
                    "vi-VN"
                  )}
                </Typography>
              </Grid>
              {selectedPayroll.status === "rejected" &&
                selectedPayroll.rejectionReason && (
                  <Grid item xs={12}>
                    <Alert severity="error">
                      <Typography variant="subtitle2">
                        Lý do từ chối:
                      </Typography>
                      <Typography>{selectedPayroll.rejectionReason}</Typography>
                    </Alert>
                  </Grid>
                )}
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailDialog(false)}>Đóng</Button>
          <Button variant="contained">Xuất chi tiết</Button>
        </DialogActions>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog
        open={rejectDialog}
        onClose={() => setRejectDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Từ chối bảng lương</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Bạn đang từ chối bảng lương của{" "}
            <strong>{selectedPayroll?.department}</strong>
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Lý do từ chối"
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="Nhập lý do từ chối bảng lương..."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRejectDialog(false)}>Hủy</Button>
          <Button
            variant="contained"
            color="error"
            onClick={confirmReject}
            disabled={!rejectionReason.trim()}
          >
            Xác nhận từ chối
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PayrollApprovalTab;

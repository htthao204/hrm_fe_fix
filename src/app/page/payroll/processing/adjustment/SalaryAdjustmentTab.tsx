// src/pages/payroll/processing/adjustment/SalaryAdjustmentTab.tsx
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
  Alert,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Check as ApproveIcon,
  Close as RejectIcon,
  Pending as PendingIcon,
} from "@mui/icons-material";

// Mock data
const adjustmentRequests = [
  {
    id: 1,
    employeeCode: "NV001",
    employeeName: "Nguyễn Văn A",
    department: "Kỹ thuật",
    type: "allowance",
    description: "Phụ cấp trách nhiệm tăng",
    amount: 1000000,
    reason: "Đảm nhận thêm trách nhiệm",
    status: "pending",
    requestDate: "2024-12-20",
    requestedBy: "Trưởng phòng KT",
  },
  {
    id: 2,
    employeeCode: "NV002",
    employeeName: "Trần Thị B",
    department: "Kinh doanh",
    type: "bonus",
    description: "Thưởng doanh số",
    amount: 5000000,
    reason: "Đạt 150% chỉ tiêu tháng",
    status: "approved",
    requestDate: "2024-12-18",
    approvedBy: "Giám đốc",
    approvedDate: "2024-12-19",
  },
  {
    id: 3,
    employeeCode: "NV003",
    employeeName: "Lê Văn C",
    department: "Nhân sự",
    type: "deduction",
    description: "Khấu trừ tạm ứng",
    amount: -2000000,
    reason: "Tạm ứng lương kỳ trước",
    status: "rejected",
    requestDate: "2024-12-15",
    rejectedBy: "Kế toán",
    rejectedDate: "2024-12-16",
    rejectionReason: "Chưa đến kỳ khấu trừ",
  },
];

const SalaryAdjustmentTab: React.FC = () => {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");
  const [newAdjustment, setNewAdjustment] = useState({
    employeeCode: "",
    type: "",
    amount: "",
    reason: "",
    description: "",
  });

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

  const getTypeColor = (type: string) => {
    switch (type) {
      case "allowance":
        return "info";
      case "bonus":
        return "success";
      case "deduction":
        return "error";
      default:
        return "default";
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "allowance":
        return "Phụ cấp";
      case "bonus":
        return "Thưởng";
      case "deduction":
        return "Khấu trừ";
      default:
        return type;
    }
  };

  const filteredRequests =
    filterStatus === "all"
      ? adjustmentRequests
      : adjustmentRequests.filter((req) => req.status === filterStatus);

  const handleAddAdjustment = () => {
    console.log("Thêm điều chỉnh:", newAdjustment);
    setShowAddDialog(false);
    setNewAdjustment({
      employeeCode: "",
      type: "",
      amount: "",
      reason: "",
      description: "",
    });
  };

  const handleApprove = (id: number) => {
    console.log("Duyệt điều chỉnh:", id);
  };

  const handleReject = (id: number) => {
    console.log("Từ chối điều chỉnh:", id);
  };

  return (
    <Box>
      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom variant="overline">
                Tổng yêu cầu
              </Typography>
              <Typography variant="h4" color="primary">
                {adjustmentRequests.length}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Yêu cầu
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom variant="overline">
                Chờ duyệt
              </Typography>
              <Typography variant="h4" color="warning.main">
                {
                  adjustmentRequests.filter((req) => req.status === "pending")
                    .length
                }
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Yêu cầu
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
                  adjustmentRequests.filter((req) => req.status === "approved")
                    .length
                }
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Yêu cầu
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom variant="overline">
                Tổng giá trị
              </Typography>
              <Typography variant="h4" color="info.main">
                {formatCurrency(
                  adjustmentRequests.reduce((sum, req) => sum + req.amount, 0)
                )}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Điều chỉnh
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
                <InputLabel>Lọc theo trạng thái</InputLabel>
                <Select
                  value={filterStatus}
                  label="Lọc theo trạng thái"
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <MenuItem value="all">Tất cả</MenuItem>
                  <MenuItem value="pending">Chờ duyệt</MenuItem>
                  <MenuItem value="approved">Đã duyệt</MenuItem>
                  <MenuItem value="rejected">Từ chối</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Tìm kiếm nhân viên"
                placeholder="Nhập mã hoặc tên nhân viên..."
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <Button
                fullWidth
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setShowAddDialog(true)}
                sx={{
                  backgroundColor: "#1976d2",
                  "&:hover": { backgroundColor: "#1565c0" },
                  height: "56px",
                }}
              >
                Thêm Điều Chỉnh
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Adjustment Requests Table */}
      <Card>
        <CardContent sx={{ p: 0 }}>
          <Box sx={{ p: 2 }}>
            <Typography variant="h6">Danh sách yêu cầu điều chỉnh</Typography>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ backgroundColor: "grey.50" }}>
                  <TableCell>
                    <strong>Mã NV</strong>
                  </TableCell>
                  <TableCell>
                    <strong>Nhân viên</strong>
                  </TableCell>
                  <TableCell>
                    <strong>Loại</strong>
                  </TableCell>
                  <TableCell>
                    <strong>Mô tả</strong>
                  </TableCell>
                  <TableCell align="right">
                    <strong>Giá trị</strong>
                  </TableCell>
                  <TableCell>
                    <strong>Lý do</strong>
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
                {filteredRequests.map((request) => (
                  <TableRow
                    key={request.id}
                    sx={{ "&:hover": { backgroundColor: "grey.50" } }}
                  >
                    <TableCell>
                      <Typography variant="subtitle2" fontWeight="bold">
                        {request.employeeCode}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="subtitle1">
                          {request.employeeName}
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                          {request.department}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={getTypeLabel(request.type)}
                        color={getTypeColor(request.type) as any}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {request.description}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography
                        variant="body1"
                        fontWeight="bold"
                        color={
                          request.amount >= 0 ? "success.main" : "error.main"
                        }
                      >
                        {request.amount >= 0 ? "+" : ""}
                        {formatCurrency(request.amount)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="textSecondary">
                        {request.reason}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={getStatusLabel(request.status)}
                        color={getStatusColor(request.status) as any}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="center">
                      {request.status === "pending" && (
                        <>
                          <IconButton
                            color="success"
                            size="small"
                            onClick={() => handleApprove(request.id)}
                          >
                            <ApproveIcon />
                          </IconButton>
                          <IconButton
                            color="error"
                            size="small"
                            onClick={() => handleReject(request.id)}
                          >
                            <RejectIcon />
                          </IconButton>
                        </>
                      )}
                      <IconButton color="primary" size="small">
                        <EditIcon />
                      </IconButton>
                      <IconButton color="error" size="small">
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Add Adjustment Dialog */}
      <Dialog
        open={showAddDialog}
        onClose={() => setShowAddDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Thêm Điều Chỉnh Lương</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Mã nhân viên"
                value={newAdjustment.employeeCode}
                onChange={(e) =>
                  setNewAdjustment({
                    ...newAdjustment,
                    employeeCode: e.target.value,
                  })
                }
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Loại điều chỉnh</InputLabel>
                <Select
                  value={newAdjustment.type}
                  label="Loại điều chỉnh"
                  onChange={(e) =>
                    setNewAdjustment({ ...newAdjustment, type: e.target.value })
                  }
                >
                  <MenuItem value="allowance">Phụ cấp</MenuItem>
                  <MenuItem value="bonus">Thưởng</MenuItem>
                  <MenuItem value="deduction">Khấu trừ</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Mô tả"
                value={newAdjustment.description}
                onChange={(e) =>
                  setNewAdjustment({
                    ...newAdjustment,
                    description: e.target.value,
                  })
                }
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Giá trị"
                type="number"
                value={newAdjustment.amount}
                onChange={(e) =>
                  setNewAdjustment({ ...newAdjustment, amount: e.target.value })
                }
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Lý do điều chỉnh"
                value={newAdjustment.reason}
                onChange={(e) =>
                  setNewAdjustment({ ...newAdjustment, reason: e.target.value })
                }
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowAddDialog(false)}>Hủy</Button>
          <Button variant="contained" onClick={handleAddAdjustment}>
            Thêm
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SalaryAdjustmentTab;

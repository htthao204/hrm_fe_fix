// src/pages/employee/LeaveBalancePage.tsx - ĐÃ HOÀN CHỈNH VỚI COMPONENT TÁCH RIÊNG
import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  LinearProgress,
  Chip,
  Alert,
  Button,
} from "@mui/material";
import {
  BeachAccess,
  EventAvailable,
  EventBusy,
  Update,
  Refresh,
} from "@mui/icons-material";

import "./LeaveBalancePage.css";
import { useAuth } from "../../../../contexts/AuthContext";
import {
  leaveApi,
  type LeaveBalance,
  type LeaveBalanceSummary,
} from "../../../../../api/leaveApi";
import PageToolbar from "../../../../components/PageToolbar";
import LeaveBalanceTable from "./components/LeaveBalanceTable";

export default function LeaveBalancePage() {
  const { employee } = useAuth();
  const [balances, setBalances] = useState<LeaveBalance[]>([]);
  const [summary, setSummary] = useState<LeaveBalanceSummary>({
    totalAvailable: 0,
    totalUsed: 0,
    totalRemaining: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>(
    new Date().toLocaleString("vi-VN")
  );

  const fetchLeaveBalance = async () => {
    if (!employee?.id) {
      setError("Không tìm thấy thông tin nhân viên");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await leaveApi.getLeaveBalance(employee.id);

      if (response.data.success) {
        const balanceData = response.data.data;
        setBalances(balanceData.balances || []);
        setSummary(
          balanceData.summary || {
            totalAvailable: 0,
            totalUsed: 0,
            totalRemaining: 0,
          }
        );
        setLastUpdated(new Date().toLocaleString("vi-VN"));
      } else {
        setError(response.data.errorMessage || "Lỗi khi tải số ngày phép");
      }
    } catch (error: any) {
      console.error("Lỗi khi tải số ngày phép:", error);
      setError(
        error.response?.data?.errorMessage || "Lỗi kết nối khi tải số ngày phép"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaveBalance();
  }, [employee?.id]);

  const handleRefresh = () => {
    fetchLeaveBalance();
  };

  if (loading && balances.length === 0) {
    return (
      <Box className="leave-balance-container">
        <PageToolbar
          breadcrumbs={[
            { label: "Trang chủ", href: "/employee/my-leave-requests" },
            { label: "Nghỉ phép", href: "/employee/my-leave-requests" },
            { label: "Ngày phép còn lại", active: true },
          ]}
        />
        <LinearProgress />
      </Box>
    );
  }

  return (
    <Box className="leave-balance-container">
      <PageToolbar
        breadcrumbs={[
          { label: "Trang chủ", href: "/" },
          { label: "Nghỉ phép", href: "/employee/leave" },
          { label: "Ngày phép còn lại", active: true },
        ]}
        actions={
          <Box display="flex" alignItems="center" gap={2}>
            <Chip
              icon={<Update />}
              label={`Cập nhật: ${lastUpdated}`}
              variant="outlined"
              size="small"
            />
            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={handleRefresh}
              disabled={loading}
              size="small"
            >
              Làm mới
            </Button>
          </Box>
        }
      />

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4, width: "100%" }}>
        <Grid item xs={12} md={4} sx={{ flex: 1 }}>
          <Card className="summary-card total-card">
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <BeachAccess color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6" color="primary">
                  Tổng số phép
                </Typography>
              </Box>
              <Typography variant="h4" color="primary" fontWeight="bold">
                {summary.totalAvailable}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                ngày phép/năm
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4} sx={{ flex: 1 }}>
          <Card className="summary-card used-card">
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <EventBusy color="error" sx={{ mr: 1 }} />
                <Typography variant="h6" color="error">
                  Đã sử dụng
                </Typography>
              </Box>
              <Typography variant="h4" color="error" fontWeight="bold">
                {summary.totalUsed}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                ngày đã dùng
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4} sx={{ flex: 1 }}>
          <Card className="summary-card remaining-card">
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <EventAvailable color="success" sx={{ mr: 1 }} />
                <Typography variant="h6" color="success.main">
                  Còn lại
                </Typography>
              </Box>
              <Typography variant="h4" color="success.main" fontWeight="bold">
                {summary.totalRemaining}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                ngày có sẵn
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Detailed Balance Table Component */}
      <Card>
        <CardContent>
          <Typography variant="h5" gutterBottom color="primary" sx={{ mb: 3 }}>
            Chi tiết ngày phép theo loại
          </Typography>

          <LeaveBalanceTable
            data={balances}
            loading={loading && balances.length === 0}
          />

          {/* Usage Tips */}
          <Box sx={{ mt: 3, p: 2, bgcolor: "info.light", borderRadius: 1 }}>
            <Typography variant="h6" gutterBottom>
              💡 Mẹo sử dụng phép hiệu quả
            </Typography>
            <Typography variant="body2">
              • Lên kế hoạch nghỉ phép trước để tránh xung đột công việc
              <br />
              • Ưu tiên sử dụng phép năm trước khi hết hạn
              <br />• Liên hệ quản lý trực tiếp để được tư vấn về các loại phép
              đặc biệt
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}

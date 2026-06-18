// src/pages/employee/components/LeaveBalanceTable.tsx
import React, { useMemo } from "react";
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  LinearProgress,
  Chip,
} from "@mui/material";
import type { LeaveBalance } from "../../../../../../api/leaveApi";

interface LeaveBalanceTableProps {
  data: LeaveBalance[];
  loading?: boolean;
}

export default function LeaveBalanceTable({
  data,
  loading = false,
}: LeaveBalanceTableProps) {
  const calculateUsagePercentage = (used: number, total: number) => {
    if (total === 0) return 0;
    return Math.min((used / total) * 100, 100);
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 80) return "error";
    if (percentage >= 60) return "warning";
    return "primary";
  };

  const getStatusChip = (remainingDays: number, usagePercentage: number) => {
    if (remainingDays === 0) {
      return <Chip label="Hết phép" color="error" size="small" />;
    }
    if (usagePercentage >= 80) {
      return <Chip label="Sắp hết" color="warning" size="small" />;
    }
    return <Chip label="Còn nhiều" color="success" size="small" />;
  };

  // Sắp xếp dữ liệu: ưu tiên hiển thị phép năm trước
  const sortedData = useMemo(() => {
    return [...data].sort((a, b) => {
      // Ưu tiên phép năm
      if (a.leaveTypeName.includes("năm") && !b.leaveTypeName.includes("năm"))
        return -1;
      if (!a.leaveTypeName.includes("năm") && b.leaveTypeName.includes("năm"))
        return 1;

      // Sau đó sắp xếp theo số ngày còn lại (từ cao đến thấp)
      return b.remainingDays - a.remainingDays;
    });
  }, [data]);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" py={4}>
        <Typography>Đang tải dữ liệu ngày phép...</Typography>
      </Box>
    );
  }

  if (data.length === 0 && !loading) {
    return (
      <Box textAlign="center" py={4}>
        <Typography variant="h6" color="text.secondary">
          Không có dữ liệu ngày phép
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Không tìm thấy thông tin ngày phép cho nhân viên
        </Typography>
      </Box>
    );
  }

  return (
    <Box className="leave-balance-table-wrapper">
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          border: "1px solid #e0e0e0",
          borderRadius: "8px",
          overflow: "hidden",
        }}
      >
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: "#f5f5f5" }}>
              <TableCell sx={{ fontWeight: "bold", py: 2 }}>
                Loại nghỉ phép
              </TableCell>
              <TableCell align="center" sx={{ fontWeight: "bold", py: 2 }}>
                Tổng số ngày
              </TableCell>
              <TableCell align="center" sx={{ fontWeight: "bold", py: 2 }}>
                Đã sử dụng
              </TableCell>
              <TableCell align="center" sx={{ fontWeight: "bold", py: 2 }}>
                Còn lại
              </TableCell>
              <TableCell align="center" sx={{ fontWeight: "bold", py: 2 }}>
                Tỷ lệ sử dụng
              </TableCell>
              <TableCell align="center" sx={{ fontWeight: "bold", py: 2 }}>
                Trạng thái
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sortedData.map((balance) => {
              const usagePercentage = calculateUsagePercentage(
                balance.usedDays,
                balance.totalDays
              );
              const progressColor = getProgressColor(usagePercentage);

              return (
                <TableRow
                  key={balance.leaveTypeId}
                  sx={{
                    "&:hover": {
                      backgroundColor: "rgba(0, 0, 0, 0.04)",
                    },
                    transition: "background-color 0.2s",
                  }}
                >
                  <TableCell sx={{ py: 2 }}>
                    <Typography fontWeight="medium">
                      {balance.leaveTypeName}
                    </Typography>
                    {balance.maxDays && (
                      <Typography variant="body2" color="text.secondary">
                        Tối đa: {balance.maxDays} ngày
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell align="center" sx={{ py: 2 }}>
                    <Typography variant="h6" color="primary" fontWeight="bold">
                      {balance.totalDays}
                    </Typography>
                  </TableCell>
                  <TableCell align="center" sx={{ py: 2 }}>
                    <Typography variant="h6" color="error" fontWeight="bold">
                      {balance.usedDays}
                    </Typography>
                  </TableCell>
                  <TableCell align="center" sx={{ py: 2 }}>
                    <Typography
                      variant="h6"
                      color="success.main"
                      fontWeight="bold"
                    >
                      {balance.remainingDays}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ py: 2, minWidth: 150 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Box sx={{ flexGrow: 1 }}>
                        <LinearProgress
                          variant="determinate"
                          value={usagePercentage}
                          color={progressColor}
                          sx={{
                            height: 8,
                            borderRadius: 4,
                            backgroundColor: "#f0f0f0",
                          }}
                        />
                      </Box>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        minWidth={35}
                        fontWeight="medium"
                      >
                        {Math.round(usagePercentage)}%
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell align="center" sx={{ py: 2 }}>
                    {getStatusChip(balance.remainingDays, usagePercentage)}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

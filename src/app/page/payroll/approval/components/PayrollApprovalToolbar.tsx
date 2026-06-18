// src/pages/payroll/approval/components/PayrollApprovalToolbar.tsx
import React from "react";
import {
  Box,
  Button,
  Typography,
  Breadcrumbs,
  Link,
  Chip,
  IconButton,
  Tooltip,
} from "@mui/material";
import {
  Check as ApproveIcon,
  Close as RejectIcon,
  Visibility as ViewIcon,
  Send as SendIcon,
  Schedule as ScheduleIcon,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

interface PayrollApprovalToolbarProps {
  currentTab?: string;
  onApprove?: () => void;
  onReject?: () => void;
  onViewDetail?: () => void;
  onSubmit?: () => void;
}

const PayrollApprovalToolbar: React.FC<PayrollApprovalToolbarProps> = ({
  currentTab = "Phê duyệt bảng lương",
  onApprove,
  onReject,
  onViewDetail,
  onSubmit,
}) => {
  const navigate = useNavigate();
  const currentPeriod = "Tháng 12/2024";

  return (
    <Box className="payroll-approval-toolbar">
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          mb: 2,
        }}
      >
        <Box>
          <Breadcrumbs aria-label="breadcrumb" sx={{ mb: 1 }}>
            <Link
              color="inherit"
              onClick={() => navigate("/payroll")}
              sx={{ cursor: "pointer" }}
            >
              Tính lương
            </Link>
            <Typography color="text.primary">Phê duyệt</Typography>
          </Breadcrumbs>

          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Typography variant="h4" component="h1" fontWeight="bold">
              Phê Duyệt Bảng Lương
            </Typography>
            <Chip label={currentPeriod} color="warning" variant="filled" />
          </Box>

          <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
            Xác nhận bảng lương trước khi phát hành chính thức
          </Typography>
        </Box>

        <Box sx={{ textAlign: "right" }}>
          <Chip
            icon={<ScheduleIcon />}
            label="Chờ phê duyệt"
            color="warning"
            variant="filled"
          />
          <Typography
            variant="caption"
            color="text.secondary"
            display="block"
            sx={{ mt: 1 }}
          >
            Hạn: 25/12/2024
          </Typography>
        </Box>
      </Box>

      {/* Action Buttons */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          p: 2,
          backgroundColor: "background.default",
          borderRadius: 1,
          border: "1px solid",
          borderColor: "divider",
        }}
      >
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button
            variant="contained"
            startIcon={<ApproveIcon />}
            onClick={onApprove}
            size="medium"
            sx={{
              backgroundColor: "#2e7d32",
              "&:hover": { backgroundColor: "#1b5e20" },
            }}
          >
            Phê Duyệt
          </Button>

          <Button
            variant="outlined"
            startIcon={<RejectIcon />}
            onClick={onReject}
            size="medium"
            color="error"
          >
            Từ Chối
          </Button>

          <Button
            variant="outlined"
            startIcon={<ViewIcon />}
            onClick={onViewDetail}
            size="medium"
          >
            Xem Chi Tiết
          </Button>
        </Box>

        <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
          <Button
            variant="contained"
            startIcon={<SendIcon />}
            onClick={onSubmit}
            size="medium"
            color="secondary"
          >
            Gửi Duyệt
          </Button>

          {/* Quick Stats */}
          <Box
            sx={{
              display: "flex",
              gap: 1,
              ml: 2,
              pl: 2,
              borderLeft: "1px solid",
              borderColor: "divider",
            }}
          >
            <Chip label="156 NV" variant="outlined" size="small" />
            <Chip
              label="12 Chờ"
              color="warning"
              variant="outlined"
              size="small"
            />
            <Chip
              label="144 Đã duyệt"
              color="success"
              variant="outlined"
              size="small"
            />
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default PayrollApprovalToolbar;

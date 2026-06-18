// src/pages/payroll/processing/components/PayrollProcessingToolbar.tsx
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
  Calculate as CalculateIcon,
  Download as DownloadIcon,
  Upload as UploadIcon,
  Refresh as RefreshIcon,
  History as HistoryIcon,
  Receipt as PayslipIcon,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

interface PayrollProcessingToolbarProps {
  currentTab?: string;
  onCalculate?: () => void;
  onImportData?: () => void;
  onExportPayslip?: () => void;
  onViewHistory?: () => void;
  onRefresh?: () => void;
}

const PayrollProcessingToolbar: React.FC<PayrollProcessingToolbarProps> = ({
  currentTab = "Tính lương hàng tháng",
  onCalculate,
  onImportData,
  onExportPayslip,
  onViewHistory,
  onRefresh,
}) => {
  const navigate = useNavigate();
  const currentPeriod = "Tháng 12/2024";

  return (
    <Box className="payroll-processing-toolbar">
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
            <Typography color="text.primary">Dữ liệu tính lương</Typography>
          </Breadcrumbs>

          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Typography variant="h4" component="h1" fontWeight="bold">
              📊 Dữ Liệu Tính Lương
            </Typography>
            <Chip label={currentPeriod} color="primary" variant="filled" />
          </Box>

          <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
            Thu thập dữ liệu thực tế từ chấm công, thưởng phạt, phụ cấp để tính
            lương
          </Typography>
        </Box>

        <Box sx={{ textAlign: "right" }}>
          <Chip label="Kỳ mở" color="success" variant="filled" />
          <Typography
            variant="caption"
            color="text.secondary"
            display="block"
            sx={{ mt: 1 }}
          >
            Cập nhật: Hôm nay, 14:30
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
            startIcon={<CalculateIcon />}
            onClick={onCalculate}
            size="medium"
            sx={{
              backgroundColor: "#2e7d32",
              "&:hover": { backgroundColor: "#1b5e20" },
            }}
          >
            Tính Lương
          </Button>

          <Button
            variant="outlined"
            startIcon={<UploadIcon />}
            onClick={onImportData}
            size="medium"
          >
            Import Dữ Liệu
          </Button>

          <Button
            variant="outlined"
            startIcon={<PayslipIcon />}
            onClick={onExportPayslip}
            size="medium"
          >
            Xuất Phiếu Lương
          </Button>
        </Box>

        <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
          <Tooltip title="Làm mới">
            <IconButton onClick={onRefresh} color="primary">
              <RefreshIcon />
            </IconButton>
          </Tooltip>

          <Tooltip title="Xem lịch sử">
            <IconButton onClick={onViewHistory} color="info">
              <HistoryIcon />
            </IconButton>
          </Tooltip>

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
              label="12 Điều chỉnh"
              color="warning"
              variant="outlined"
              size="small"
            />
            <Chip
              label="Chờ tính"
              color="info"
              variant="outlined"
              size="small"
            />
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default PayrollProcessingToolbar;

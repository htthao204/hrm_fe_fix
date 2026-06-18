// src/pages/payroll/reports/components/PayrollReportsToolbar.tsx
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
  Download as DownloadIcon,
  FilterAlt as FilterIcon,
  Print as PrintIcon,
  Refresh as RefreshIcon,
  Analytics as AnalyticsIcon,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

interface PayrollReportsToolbarProps {
  currentTab?: string;
  onExportExcel?: () => void;
  onFilter?: () => void;
  onPrint?: () => void;
  onRefresh?: () => void;
}

const PayrollReportsToolbar: React.FC<PayrollReportsToolbarProps> = ({
  currentTab = "Bảng lương chi tiết",
  onExportExcel,
  onFilter,
  onPrint,
  onRefresh,
}) => {
  const navigate = useNavigate();
  const currentPeriod = "Tháng 12/2024";

  return (
    <Box className="payroll-reports-toolbar">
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
            <Typography color="text.primary">Báo cáo</Typography>
          </Breadcrumbs>

          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Typography variant="h4" component="h1" fontWeight="bold">
              📈 Báo Cáo Lương
            </Typography>
            <Chip label={currentPeriod} color="info" variant="filled" />
          </Box>

          <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
            Tổng hợp và xuất file thống kê theo kỳ, nhân viên, phòng ban
          </Typography>
        </Box>

        <Box sx={{ textAlign: "right" }}>
          <Chip
            icon={<AnalyticsIcon />}
            label="Đã hoàn thành"
            color="success"
            variant="filled"
          />
          <Typography
            variant="caption"
            color="text.secondary"
            display="block"
            sx={{ mt: 1 }}
          >
            Tổng chi: 2.5 tỷ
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
            startIcon={<DownloadIcon />}
            onClick={onExportExcel}
            size="medium"
          >
            Xuất Excel
          </Button>

          <Button
            variant="outlined"
            startIcon={<FilterIcon />}
            onClick={onFilter}
            size="medium"
          >
            Lọc
          </Button>

          <Button
            variant="outlined"
            startIcon={<PrintIcon />}
            onClick={onPrint}
            size="medium"
          >
            In Báo Cáo
          </Button>
        </Box>

        <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
          <Tooltip title="Làm mới">
            <IconButton onClick={onRefresh} color="primary">
              <RefreshIcon />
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
              label="8 Phòng ban"
              color="info"
              variant="outlined"
              size="small"
            />
            <Chip
              label="Đã thanh toán"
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

export default PayrollReportsToolbar;

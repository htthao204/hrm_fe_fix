import React from "react";
import PageToolbar from "../../../../components/PageToolbar";
import {
  Box,
  Chip,
  Typography,
  Button,
  IconButton,
  Tooltip,
} from "@mui/material";
import {
  Add as AddIcon,
  Download as DownloadIcon,
  Upload as UploadIcon,
  Refresh as RefreshIcon,
  Save as SaveIcon,
  Settings as SettingsIcon,
} from "@mui/icons-material";

interface PayrollConfigToolbarProps {
  currentTab?: string;
  onAddNew?: () => void;
  onImport?: () => void;
  onExport?: () => void;
  onSaveAll?: () => void;
  onRefresh?: () => void;
}

const PayrollConfigToolbar: React.FC<PayrollConfigToolbarProps> = ({
  currentTab = "Quy định lương cơ bản",
  onAddNew,
  onImport,
  onExport,
  onSaveAll,
  onRefresh,
}) => {
  return (
    <PageToolbar
      // title=" Cấu Hình Tính Lương"
      //subtitle="Quản lý quy định, công thức và yếu tố ảnh hưởng đến tính lương"
      breadcrumbs={[
        { label: "Tính lương", href: "/payroll" },
        { label: "Cấu hình", active: true },
      ]}
      // actions={
      //   <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
      //     <Button
      //       variant="contained"
      //       startIcon={<AddIcon />}
      //       onClick={onAddNew}
      //     >
      //       Thêm Mới
      //     </Button>
      //     <Button
      //       variant="outlined"
      //       startIcon={<UploadIcon />}
      //       onClick={onImport}
      //     >
      //       Import
      //     </Button>
      //     <Button
      //       variant="outlined"
      //       startIcon={<DownloadIcon />}
      //       onClick={onExport}
      //     >
      //       Export
      //     </Button>
      //     <Tooltip title="Làm mới">
      //       <IconButton onClick={onRefresh} color="primary">
      //         <RefreshIcon />
      //       </IconButton>
      //     </Tooltip>
      //     <Tooltip title="Lưu tất cả">
      //       <IconButton onClick={onSaveAll} color="success">
      //         <SaveIcon />
      //       </IconButton>
      //     </Tooltip>
      //   </Box>
      // }
    ></PageToolbar>
  );
};

export default PayrollConfigToolbar;

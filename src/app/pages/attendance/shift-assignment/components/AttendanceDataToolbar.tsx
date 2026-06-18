import React from "react";
import PageToolbar from "../../../../components/PageToolbar";
import { Box, Button, Chip } from "@mui/material";
import {
  Add,
  Download,
  Upload,
  Delete,
  Description,
} from "@mui/icons-material";
import type { AttendanceSummary } from "../AttendanceDataPage";

interface AttendanceDataToolbarProps {
  actions?: React.ReactNode;
  children?: React.ReactNode;
  onAdd: () => void;
  onImport: () => void;
  onExport: () => void;
  onDeleteMultiple: () => void;
  onDownloadTemplate: () => void;
  selectedCount: number;
  stats: AttendanceSummary;
}

const AttendanceDataToolbar: React.FC<AttendanceDataToolbarProps> = ({
  actions,
  children,
  onAdd,
  onImport,
  onExport,
  onDeleteMultiple,
  onDownloadTemplate,
  selectedCount,
  stats,
}) => {
  const defaultActions = (
    <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
      {/* Nút thao tác */}
      <Button
        variant="contained"
        startIcon={<Add />}
        onClick={onAdd}
        sx={{ bgcolor: "#3b61bf", "&:hover": { bgcolor: "#2563eb" } }}
      >
        Thêm mới
      </Button>

      <Button variant="outlined" startIcon={<Upload />} onClick={onImport}>
        Import
      </Button>

      <Button variant="outlined" startIcon={<Download />} onClick={onExport}>
        Export
      </Button>

      <Button
        variant="outlined"
        startIcon={<Description />}
        onClick={onDownloadTemplate}
      >
        Template
      </Button>

      {selectedCount > 0 && (
        <Button
          variant="contained"
          color="error"
          startIcon={<Delete />}
          onClick={onDeleteMultiple}
        >
          Xóa ({selectedCount})
        </Button>
      )}
    </Box>
  );

  return (
    <PageToolbar
      breadcrumbs={[
        { label: "Trang chủ", href: "/" },
        { label: "Chấm công", href: "/attendance" },
        { label: "Dữ liệu chấm công", href: "/attendance/data" },
      ]}
      actions={actions || defaultActions}
    >
      {children}
    </PageToolbar>
  );
};

export default AttendanceDataToolbar;

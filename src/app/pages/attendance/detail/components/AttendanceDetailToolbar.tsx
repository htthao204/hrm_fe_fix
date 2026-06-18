// src/pages/attendance-detail/components/AttendanceDetailToolbar.tsx
import PageToolbar from "../../../../components/PageToolbar";
import { Button, Box, Chip } from "@mui/material";
import { Download, Upload, Refresh, Schedule } from "@mui/icons-material";

interface Props {
  onExport: () => void;
  onRefresh: () => void;
  onImport?: () => void;
  selectedDate: string;
  totalEmployees: number;
}

export default function AttendanceDetailToolbar({
  onExport,
  onRefresh,
  onImport,
  selectedDate,
  totalEmployees,
}: Props) {
  const actions = (
    <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
      <Chip
        label={`${selectedDate} | ${totalEmployees} nhân viên`}
        size="small"
        sx={{
          background: "rgba(25, 118, 210, 0.1)",
          color: "primary.main",
          fontWeight: 500,
          border: "1px solid",
          borderColor: "primary.light",
        }}
      />
      <Button
        variant="outlined"
        startIcon={<Refresh />}
        size="medium"
        onClick={onRefresh}
      >
        Làm mới
      </Button>
      <Button
        variant="outlined"
        startIcon={<Upload />}
        size="medium"
        onClick={onImport}
      >
        Nhập file
      </Button>
      <Button
        variant="contained"
        startIcon={<Download />}
        size="medium"
        onClick={onExport}
      >
        Xuất file
      </Button>
    </Box>
  );

  return (
    <PageToolbar
      title="Bảng chấm công chi tiết"
      subtitle="Theo dõi chi tiết chấm công hàng ngày của nhân viên"
      breadcrumbs={[
        { label: "Trang chủ", href: "/" },
        { label: "Chấm công", href: "/attendance" },
        { label: "Chi tiết chấm công", active: true },
      ]}
      actions={actions}
      icon={<Schedule />}
    />
  );
}

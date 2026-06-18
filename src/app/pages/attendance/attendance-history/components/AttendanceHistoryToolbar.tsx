// src/pages/attendance-history/components/AttendanceHistoryToolbar.tsx
import PageToolbar from "../../../../components/PageToolbar";
import { Button } from "@mui/material";
import { Download, Upload, History } from "@mui/icons-material";

interface Props {
  onExport: () => void;
}

export default function AttendanceHistoryToolbar({ onExport }: Props) {
  const actions = (
    <>
      <Button variant="outlined" startIcon={<Upload />} size="medium">
        Nhập file
      </Button>
      <Button
        variant="outlined"
        startIcon={<Download />}
        size="medium"
        onClick={onExport}
      >
        Xuất file
      </Button>
    </>
  );

  return (
    <PageToolbar
      //   title="Lịch sử chấm công"
      //   subtitle="Theo dõi lịch sử chấm công của nhân viên"
      breadcrumbs={[
        { label: "Trang chủ", href: "/" },
        { label: "Chấm công", href: "/attendance" },
        { label: "Lịch sử chấm công", active: true },
      ]}
      actions={actions}
      icon={<History />}
    />
  );
}

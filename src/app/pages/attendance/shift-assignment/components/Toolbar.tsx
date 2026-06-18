// src/pages/shift-assignment/components/ShiftAssignmentToolbar.tsx
import PageToolbar from "../../../../components/PageToolbar";
import { Button } from "@mui/material";
import { Add, Download, Upload, Groups } from "@mui/icons-material";

interface Props {
  onAdd: () => void;
}

export default function ShiftAssignmentToolbar({ onAdd }: Props) {
  const actions = (
    <>
      <Button variant="outlined" startIcon={<Upload />} size="medium">
        Nhập file
      </Button>
      <Button variant="outlined" startIcon={<Download />} size="medium">
        Xuất file
      </Button>
      <Button variant="contained" startIcon={<Add />} onClick={onAdd}>
        Thêm phân ca
      </Button>
    </>
  );

  return (
    <PageToolbar
      // title="Quản lý phân ca"
      // subtitle="Phân công ca làm việc cho nhân viên"
      breadcrumbs={[
        { label: "Trang chủ", href: "/" },
        { label: "Chấm công", href: "/attendance" },
        { label: "Phân ca", active: true },
      ]}
      actions={actions}
      icon={<Groups />}
    />
  );
}

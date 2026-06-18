import React from "react";
import PageToolbar from "../../../../components/PageToolbar";

interface AttendanceShiftDataToolbarProps {
  actions?: React.ReactNode;
  children?: React.ReactNode;
  view: "list" | "module";
  onViewChange: (view: "list" | "module") => void;
}

const AttendanceShiftDataToolbar: React.FC<AttendanceShiftDataToolbarProps> = ({
  actions,
  children,
  view,
  onViewChange,
}) => {
  return (
    <PageToolbar
      // title="Phân ca & Dữ liệu chấm công"
      // subtitle="Quản lý phân ca, dữ liệu và cảnh báo chấm công"
      breadcrumbs={[
        { label: "Trang chủ", href: "/" },
        { label: "Chấm công", href: "/attendance" },
        { label: "Phân ca & Dữ liệu", active: true },
      ]}
      actions={actions}
      view={view}
      onViewChange={onViewChange}
    >
      {children}
    </PageToolbar>
  );
};

export default AttendanceShiftDataToolbar;

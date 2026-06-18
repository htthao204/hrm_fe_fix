import React from "react";
import PageToolbar from "../../../../components/PageToolbar";

interface AttendanceReportsToolbarProps {
  actions?: React.ReactNode;
  children?: React.ReactNode;
  view: "list" | "module";
  onViewChange: (view: "list" | "module") => void;
}

const AttendanceReportsToolbar: React.FC<AttendanceReportsToolbarProps> = ({
  actions,
  children,
  view,
  onViewChange,
}) => {
  return (
    <PageToolbar
      // title="📊 Báo cáo chấm công"
      // subtitle="Xem và xuất báo cáo chấm công chi tiết hoặc tổng hợp"
      breadcrumbs={[
        { label: "Trang chủ", href: "/" },
        { label: "Chấm công", href: "/attendance" },
        { label: "Bảng chấm công", active: true },
      ]}
      actions={actions}
      view={view}
      onViewChange={onViewChange}
    >
      {children}
    </PageToolbar>
  );
};

export default AttendanceReportsToolbar;

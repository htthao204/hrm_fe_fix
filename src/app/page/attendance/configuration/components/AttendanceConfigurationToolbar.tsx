// src/pages/attendance/configuration/components/AttendanceConfigurationToolbar.tsx
import React from "react";
import PageToolbar from "../../../../components/PageToolbar";

interface AttendanceConfigurationToolbarProps {
  actions?: React.ReactNode;
  children?: React.ReactNode;
  view: "list" | "module";
  onViewChange: (view: "list" | "module") => void;
}

const AttendanceConfigurationToolbar: React.FC<
  AttendanceConfigurationToolbarProps
> = ({ actions, children, view, onViewChange }) => {
  return (
    <PageToolbar
      // title="⚙️ Cấu hình chấm công"
      // subtitle="Quản lý các quy định và cài đặt hệ thống chấm công"
      breadcrumbs={[
        { label: "Trang chủ", href: "/" },
        { label: "Chấm công", href: "/attendance" },
        { label: "Cấu hình", active: true },
      ]}
      actions={actions}
      view={view}
      onViewChange={onViewChange}
    >
      {children}
    </PageToolbar>
  );
};

export default AttendanceConfigurationToolbar;

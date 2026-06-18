import React from "react";
import PageToolbar from "../../../components/PageToolbar";

interface AttendanceToolbarProps {
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

const AttendanceToolbar: React.FC<AttendanceToolbarProps> = ({
  actions,
  children,
}) => {
  return (
    <PageToolbar
      //   title="Chấm công"
      //   subtitle="Bảng chấm công"
      breadcrumbs={[
        { label: "Trang chủ", href: "/" },
        { label: "Quản lý chấm công", href: "/attendance" },
        { label: "Bảng chấm công", active: true },
      ]}
      actions={actions}
    >
      {children}
    </PageToolbar>
  );
};

export default AttendanceToolbar;

import React from "react";
import PageToolbar from "../../../../components/PageToolbar";

interface ShiftToolbarProps {
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

const ShiftToolbar: React.FC<ShiftToolbarProps> = ({ actions, children }) => {
  return (
    <PageToolbar
      // title="Quản lý ca làm việc"
      // subtitle="Danh sách ca làm việc"
      breadcrumbs={[
        { label: "Trang chủ", href: "/" },
        { label: "Chấm công", href: "/attendance" },
        { label: "Ca làm việc", active: true },
      ]}
      actions={actions}
    >
      {children}
    </PageToolbar>
  );
};

export default ShiftToolbar;

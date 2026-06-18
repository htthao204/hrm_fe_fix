import React from "react";
import PageToolbar from "../../../components/PageToolbar";

interface LeaveToolbarProps {
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

const LeaveToolbar: React.FC<LeaveToolbarProps> = ({ actions, children }) => {
  return (
    <PageToolbar
      // title="Quản lý nghỉ phép"
      // subtitle="Danh sách đơn nghỉ phép"
      breadcrumbs={[
        { label: "Trang chủ", href: "/" },
        { label: "Quản lý nhân sự", href: "/leaves" },
        { label: "Đơn nghỉ phép", active: true },
      ]}
      actions={actions}
    >
      {children}
    </PageToolbar>
  );
};

export default LeaveToolbar;

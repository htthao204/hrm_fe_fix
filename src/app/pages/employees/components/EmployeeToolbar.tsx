import React from "react";
import PageToolbar from "../../../components/PageToolbar";

interface EmployeeToolbarProps {
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

const EmployeeToolbar: React.FC<EmployeeToolbarProps> = ({
  actions,
  children,
}) => {
  return (
    <PageToolbar
      // title="Quản lý nhân viên"
      // subtitle="Danh sách nhân viên"
      breadcrumbs={[
        { label: "Trang chủ", href: "/" },
        { label: "Quản lý nhân sự", href: "/employees" },
      ]}
      actions={actions}
    >
      {children}
    </PageToolbar>
  );
};

export default EmployeeToolbar;

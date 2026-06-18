import React from "react";
import PageToolbar from "../../../components/PageToolbar";

interface DepartmentToolbarProps {
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

const DepartmentToolbar: React.FC<DepartmentToolbarProps> = ({
  actions,
  children,
}) => {
  return (
    <PageToolbar
      // title="Quản lý phòng ban"
      // subtitle="Danh sách phòng ban"
      breadcrumbs={[
        { label: "Trang chủ", href: "/" },
        { label: "Quản lý nhân sự", href: "/departments" },
        { label: "Danh sách phòng ban", active: true },
      ]}
      actions={actions}
    >
      {children}
    </PageToolbar>
  );
};

export default DepartmentToolbar;

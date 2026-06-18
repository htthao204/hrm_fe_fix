// src/pages/employees/components/ProfileToolbar.tsx
import React from "react";
import PageToolbar from "../../../../components/PageToolbar";
interface ProfileToolbarProps {
  title?: string;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

const ProfileToolbar: React.FC<ProfileToolbarProps> = ({
  title = "Quản lý hồ sơ nhân viên",
  actions,
  children,
}) => {
  return (
    <PageToolbar
      title={title}
      subtitle="Quản lý hồ sơ và tài liệu nhân viên"
      breadcrumbs={[
        { label: "Trang chủ", href: "/" },
        { label: "Quản lý nhân sự", href: "/employees" },
        { label: "Hồ sơ nhân viên", active: true },
      ]}
      actions={actions}
    >
      {children}
    </PageToolbar>
  );
};

export default ProfileToolbar;

// src/pages/system/components/SystemToolbar.tsx
import React from "react";
import PageToolbar from "../../../components/PageToolbar";

interface SystemToolbarProps {
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

const SystemToolbar: React.FC<SystemToolbarProps> = ({ actions, children }) => {
  return (
    <PageToolbar
      breadcrumbs={[
        { label: "Trang chủ", href: "/" },
        { label: "Cài đặt hệ thống", href: "/system" },
      ]}
      actions={actions}
    >
      {children}
    </PageToolbar>
  );
};

export default SystemToolbar;

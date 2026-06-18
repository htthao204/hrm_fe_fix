// src/components/CheckInCheckOutToolbar.tsx
import React from "react";
import PageToolbar from "../../../../../components/PageToolbar";

interface CheckInCheckOutToolbarProps {
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

const CheckInCheckOutToolbar: React.FC<CheckInCheckOutToolbarProps> = ({
  actions,
  children,
}) => {
  return (
    <PageToolbar
      breadcrumbs={[
        { label: "Trang chủ", href: "/" },
        { label: "Nhân viên", href: "/employee" },
        { label: "Điểm danh khuôn mặt", active: true },
      ]}
      actions={actions}
    >
      {children}
    </PageToolbar>
  );
};

export default CheckInCheckOutToolbar;

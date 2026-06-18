// src/pages/payroll/configuration/allowance/components/AllowanceToolbar.tsx
import React from "react";
import PageToolbar from "../../../../../components/PageToolbar";

interface AllowanceToolbarProps {
  view: "list" | "module";
  onViewChange: (view: "list" | "module") => void;
  actions?: React.ReactNode;
  loading?: boolean;
}

const AllowanceToolbar: React.FC<AllowanceToolbarProps> = ({
  view,
  onViewChange,
  actions,
  loading,
}) => {
  return (
    <PageToolbar
      //   title="Quản lý phụ cấp & khấu trừ"
      //   subtitle="Cấu hình các loại phụ cấp, khấu trừ lương"
      //   breadcrumbs={[
      //     { label: "Trang chủ", href: "/" },
      //     { label: "Lương thưởng", href: "/payroll" },
      //     { label: "Phụ cấp & Khấu trừ", active: true },
      //   ]}
      view={view}
      onViewChange={onViewChange}
      actions={actions}
      loading={loading}
    />
  );
};

export default AllowanceToolbar;

// src/pages/payroll/reports/detail/components/DetailedSalaryToolbar.tsx
import React from "react";
import PageToolbar from "../../../../../components/PageToolbar";

interface DetailedSalaryToolbarProps {
  actions?: React.ReactNode;
  children?: React.ReactNode;
  period?: string;
}

const DetailedSalaryToolbar: React.FC<DetailedSalaryToolbarProps> = ({
  actions,
  children,
  period = "Tháng 12/2024",
}) => {
  return (
    <PageToolbar
      title="Báo cáo lương chi tiết"
      subtitle={`Chi tiết bảng lương - ${period}`}
      breadcrumbs={[
        { label: "Trang chủ", href: "/" },
        { label: "Báo cáo", href: "/reports" },
        { label: "Báo cáo lương", href: "/payroll/reports" },
        { label: "Chi tiết lương", href: "/payroll/reports/detail" },
      ]}
      actions={actions}
    >
      {children}
    </PageToolbar>
  );
};

export default DetailedSalaryToolbar;

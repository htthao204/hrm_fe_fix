// src/pages/employees/components/ContractToolbar.tsx
import React from "react";
import PageToolbar from "../../../../components/PageToolbar";

interface ContractToolbarProps {
  title?: string;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

const ContractToolbar: React.FC<ContractToolbarProps> = ({
  title = "Quản lý hợp đồng",
  actions,
  children,
}) => {
  return (
    <PageToolbar
      // title={title}
      // subtitle="Quản lý và theo dõi hợp đồng nhân viên"
      // breadcrumbs={[
      //   { label: "Trang chủ", href: "/" },
      //   { label: "Quản lý nhân sự", href: "/employees" },
      //   { label: "Hợp đồng", active: true },
      // ]}
      actions={actions}
    >
      {children}
    </PageToolbar>
  );
};

export default ContractToolbar;

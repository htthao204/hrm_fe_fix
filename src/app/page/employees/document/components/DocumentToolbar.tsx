// src/pages/employees/components/DocumentToolbar.tsx
import React from "react";
import PageToolbar from "../../../../components/PageToolbar";

interface DocumentToolbarProps {
  title?: string;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

const DocumentToolbar: React.FC<DocumentToolbarProps> = ({
  title = "Quản lý tài liệu",
  actions,
  children,
}) => {
  return (
    <PageToolbar
      title={title}
      subtitle="Quản lý tài liệu và file đính kèm"
      breadcrumbs={[
        { label: "Trang chủ", href: "/" },
        { label: "Quản lý nhân sự", href: "/employees" },
        { label: "Tài liệu", active: true },
      ]}
      actions={actions}
    >
      {children}
    </PageToolbar>
  );
};

export default DocumentToolbar;

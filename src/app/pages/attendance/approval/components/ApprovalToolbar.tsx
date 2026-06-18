import React from "react";
import PageToolbar from "../../../../components/PageToolbar";

interface ApprovalToolbarProps {
  actions?: React.ReactNode;
  children?: React.ReactNode;
  view: "list" | "module";
  onViewChange: (view: "list" | "module") => void;
}

const ApprovalToolbar: React.FC<ApprovalToolbarProps> = ({
  actions,
  children,
  view,
  onViewChange,
}) => {
  return (
    <PageToolbar
      // title="Phê duyệt chấm công"
      // subtitle="Quản lý và phê duyệt bản ghi chấm công"
      breadcrumbs={[
        { label: "Trang chủ", href: "/" },
        { label: "Chấm công", href: "/attendance" },
        { label: "Phê duyệt", active: true },
      ]}
      actions={actions}
      view={view}
      onViewChange={onViewChange}
    >
      {children}
    </PageToolbar>
  );
};

export default ApprovalToolbar;

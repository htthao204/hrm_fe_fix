import React from "react";
import PageToolbar from "../../../../components/PageToolbar";

interface LateEarlyToolbarProps {
  actions?: React.ReactNode;
  children?: React.ReactNode;
  view: "list" | "module";
  onViewChange: (view: "list" | "module") => void;
}

const LateEarlyToolbar: React.FC<LateEarlyToolbarProps> = ({
  actions,
  children,
  view,
  onViewChange,
}) => {
  return (
    <PageToolbar
      // title="Quản lý đi muộn về sớm"
      // subtitle="Theo dõi và xử lý các trường hợp đi muộn, về sớm"
      breadcrumbs={[
        { label: "Trang chủ", href: "/" },
        { label: "Chấm công", href: "/attendance" },
        { label: "Đi muộn về sớm", active: true },
      ]}
      actions={actions}
      view={view}
      onViewChange={onViewChange}
    >
      {children}
    </PageToolbar>
  );
};

export default LateEarlyToolbar;

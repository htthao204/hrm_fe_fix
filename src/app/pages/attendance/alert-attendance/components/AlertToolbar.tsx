import React from "react";
import PageToolbar from "../../../../components/PageToolbar";

interface AlertToolbarProps {
  actions?: React.ReactNode;
  children?: React.ReactNode;
  view: "list" | "module";
  onViewChange: (view: "list" | "module") => void;
}

const AlertToolbar: React.FC<AlertToolbarProps> = ({
  actions,
  children,
  view,
  onViewChange,
}) => {
  return (
    <PageToolbar
      // title="Cảnh báo chấm công"
      // subtitle="Theo dõi và quản lý các cảnh báo bất thường trong chấm công"
      breadcrumbs={[
        { label: "Trang chủ", href: "/" },
        { label: "Chấm công", href: "/attendance" },
        { label: "Cảnh báo", active: true },
      ]}
      actions={actions}
      view={view}
      onViewChange={onViewChange}
    >
      {children}
    </PageToolbar>
  );
};

export default AlertToolbar;

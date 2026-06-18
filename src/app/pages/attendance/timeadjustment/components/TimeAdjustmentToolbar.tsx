// components/TimeAdjustmentToolbar.tsx
import React from "react";
import PageToolbar from "../../../../components/PageToolbar";

interface TimeAdjustmentToolbarProps {
  actions?: React.ReactNode;
  children?: React.ReactNode;
  view?: "list" | "module";
  onViewChange?: (view: "list" | "module") => void;
}

const TimeAdjustmentToolbar: React.FC<TimeAdjustmentToolbarProps> = ({
  actions,
  children,
  view,
  onViewChange,
}) => {
  return (
    <PageToolbar
      // title="Quản lý đơn điều chỉnh"
      // subtitle="Theo dõi và xử lý các đơn điều chỉnh giờ làm"
      breadcrumbs={[
        { label: "Trang chủ", href: "/" },
        { label: "Chấm công", href: "/attendance" },
        { label: "Đơn điều chỉnh", active: true },
      ]}
      actions={actions}
      view={view}
      onViewChange={onViewChange}
    >
      {children}
    </PageToolbar>
  );
};

export default TimeAdjustmentToolbar;

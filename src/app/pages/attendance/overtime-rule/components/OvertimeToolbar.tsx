import React from "react";
import PageToolbar from "../../../../components/PageToolbar";
interface OvertimeToolbarProps {
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

const OvertimeToolbar: React.FC<OvertimeToolbarProps> = ({
  actions,
  children,
}) => {
  return (
    <PageToolbar
      breadcrumbs={[
        { label: "Trang chủ", href: "/" },
        { label: "Chấm công", href: "/timekeeping" },
        { label: "Cấu hình", href: "/timekeeping/config" },
        { label: "Quy định làm thêm giờ", active: true },
      ]}
      actions={actions}
    >
      {children}
    </PageToolbar>
  );
};

export default OvertimeToolbar;

// components/AttendanceSummaryToolbar.tsx - SIMPLE VERSION
import React from "react";
import PageToolbar from "../../../../components/PageToolbar";

interface AttendanceSummaryToolbarProps {
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

const AttendanceSummaryToolbar: React.FC<AttendanceSummaryToolbarProps> = ({
  // title = "Báo Cáo Tổng Hợp Chấm Công",
  // subtitle = "Theo dõi và phân tích dữ liệu chấm công toàn công ty",
  actions,
  children,
}) => {
  return (
    <PageToolbar
      breadcrumbs={[
        { label: "Trang chủ", href: "/" },
        { label: "Chấm công", href: "/attendance" },
        { label: "Tổng hợp chấm công", active: true },
      ]}
      actions={actions}
    >
      {children}
    </PageToolbar>
  );
};

export default AttendanceSummaryToolbar;

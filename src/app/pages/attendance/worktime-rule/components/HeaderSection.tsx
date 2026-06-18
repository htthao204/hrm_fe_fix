import React from "react";
import { Box, Alert } from "@mui/material";
import { AccessTime } from "@mui/icons-material";
// Import Toolbar component
import "../WorkTimeRulesPage.css";
import Toolbar from "../../../../components/Toolbar";

interface HeaderSectionProps {
  saved: boolean;
}

const HeaderSection: React.FC<HeaderSectionProps> = ({ saved }) => {
  const breadcrumbs = [
    { label: "Trang chủ", href: "/" },
    { label: "Quản lý", href: "/management" },
    { label: "Quy định giờ làm việc", active: true },
  ];

  return (
    <Toolbar
      //title="Quy định giờ làm việc"
      //subtitle="Thiết lập quy định về thời gian làm việc, ngày làm việc và các quy tắc liên quan"
      breadcrumbs={breadcrumbs}
    >
      {saved && (
        <Alert
          severity="success"
          sx={{
            mb: 3,
            borderRadius: 2,
            width: "100%",
          }}
        >
          Đã lưu quy định thành công!
        </Alert>
      )}
    </Toolbar>
  );
};

export default HeaderSection;

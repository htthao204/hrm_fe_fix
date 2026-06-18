// src/pages/employees/EmployeeManagementPage.tsx
import React from "react";
import { useSearchParams } from "react-router-dom";
import { Box, Tab, Tabs } from "@mui/material";

import ContractManagement from "./contract/ContractManagement";
import EmployeePage from "../../pages/employees/EmployeePage";
import EmployeeToolbar from "../../pages/employees/components/EmployeeToolbar";
import FaceRegistrationPage from "../employee/attendance/face-recognition/EmployeeFaceRegistrationPage";
import AdminFaceTrainingPage from "../employee/attendance/training/AdminFaceTrainingPage";

const EmployeeManagementPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = searchParams.get("tab") || "list";

  const handleTabChange = (event: React.SyntheticEvent, newValue: string) => {
    setSearchParams({ tab: newValue });
  };

  const renderTabContent = () => {
    switch (currentTab) {
      case "list":
        return <EmployeePage />;
      case "contracts":
        return <ContractManagement />;
      case "face-registration":
        return <AdminFaceTrainingPage />;
      default:
        return <EmployeePage />;
    }
  };

  return (
    <Box sx={{ width: "100%", overflow: "auto", height: "100%" }}>
      <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
        <Box sx={{ paddingLeft: 3, paddingTop: 1 }}>
          <EmployeeToolbar />
        </Box>
        <Tabs value={currentTab} onChange={handleTabChange}>
          <Tab label="Danh sách nhân viên" value="list" />

          <Tab label="Hợp đồng" value="contracts" />
          <Tab label="Đăng ký khuôn mặt" value="face-registration" />
        </Tabs>
      </Box>
      <Box sx={{ py: 3 }}>{renderTabContent()}</Box>
    </Box>
  );
};

export default EmployeeManagementPage;

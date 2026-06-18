// src/pages/payroll/processing/PayrollProcessingPage.tsx
import React, { useState } from "react";
import {
  Box,
  Tabs,
  Tab,
  Card,
  CardContent,
  Typography,
  Container,
} from "@mui/material";
import {
  Calculate as CalculateIcon,
  Edit as EditIcon,
  History as HistoryIcon,
} from "@mui/icons-material";

import PayrollProcessingToolbar from "./components/PayrollProcessingToolbar";
import MonthlyCalculationTab from "./monthly/MonthlyCalculationTab";
import SalaryAdjustmentTab from "./adjustment/SalaryAdjustmentTab";
import CalculationHistoryTab from "./caculation/CalculationHistoryTab";

// Định nghĩa TabPanel component
interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`processing-tabpanel-${index}`}
      aria-labelledby={`processing-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

const PayrollProcessingPage: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const tabConfigs = [
    {
      label: "Tính lương hàng tháng",
      icon: <CalculateIcon />,
      component: <MonthlyCalculationTab />,
    },
    {
      label: "Điều chỉnh lương",
      icon: <EditIcon />,
      component: <SalaryAdjustmentTab />,
    },
    {
      label: "Lịch sử tính lương",
      icon: <HistoryIcon />,
      component: <CalculationHistoryTab />,
    },
  ];

  const currentTabName = tabConfigs[tabValue]?.label || "Xử lý";

  // Toolbar handlers
  const handleCalculate = () => {
    console.log("Tính lương kỳ hiện tại");
  };

  const handleImportData = () => {
    console.log("Import dữ liệu tính lương");
  };

  const handleExportPayslip = () => {
    console.log("Xuất phiếu lương");
  };

  const handleViewHistory = () => {
    console.log("Xem lịch sử tính lương");
  };

  const handleRefresh = () => {
    console.log("Làm mới dữ liệu");
  };

  return (
    <Container maxWidth="xl" sx={{ py: 3, overflowY: "auto", height: "100%" }}>
      <PayrollProcessingToolbar
        currentTab={currentTabName}
        onCalculate={handleCalculate}
        onImportData={handleImportData}
        onExportPayslip={handleExportPayslip}
        onViewHistory={handleViewHistory}
        onRefresh={handleRefresh}
      />

      <Card sx={{ mt: 2 }}>
        <CardContent sx={{ p: 0 }}>
          <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
            <Tabs
              value={tabValue}
              onChange={handleTabChange}
              variant="fullWidth"
            >
              {tabConfigs.map((tab, index) => (
                <Tab
                  key={index}
                  icon={tab.icon}
                  iconPosition="start"
                  label={tab.label}
                  id={`processing-tab-${index}`}
                />
              ))}
            </Tabs>
          </Box>

          {tabConfigs.map((tab, index) => (
            <TabPanel key={index} value={tabValue} index={index}>
              {tab.component}
            </TabPanel>
          ))}
        </CardContent>
      </Card>
    </Container>
  );
};

export default PayrollProcessingPage;

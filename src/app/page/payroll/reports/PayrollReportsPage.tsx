// src/pages/payroll/reports/PayrollReportsPage.tsx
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
  ListAlt as DetailIcon,
  Summarize as SummaryIcon,
  Analytics as AnalyticsIcon,
} from "@mui/icons-material";
import PayrollReportsToolbar from "./components/PayrollReportsToolbar";
import DetailedSalaryTab from "./detail/DetailedSalaryTab";
import CostAnalysisTab from "./analysis/CostAnalysisTab";
import SummarySalaryTab from "./summary/SummarySalaryTab";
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
      id={`reports-tabpanel-${index}`}
      aria-labelledby={`reports-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

const PayrollReportsPage: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const tabConfigs = [
    {
      label: "Bảng lương chi tiết",
      icon: <DetailIcon />,
      component: <DetailedSalaryTab />,
    },
    {
      label: "Bảng lương tổng hợp",
      icon: <SummaryIcon />,
      component: <SummarySalaryTab />,
    },
    {
      label: "Báo cáo chi phí nhân sự",
      icon: <AnalyticsIcon />,
      component: <CostAnalysisTab />,
    },
  ];

  const currentTabName = tabConfigs[tabValue]?.label || "Báo cáo";

  // Toolbar handlers
  const handleExportExcel = () => {
    console.log("Xuất Excel báo cáo");
  };

  const handleFilter = () => {
    console.log("Áp dụng bộ lọc");
  };

  const handlePrint = () => {
    console.log("In báo cáo");
  };

  const handleRefresh = () => {
    console.log("Làm mới báo cáo");
  };

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      <PayrollReportsToolbar
        currentTab={currentTabName}
        onExportExcel={handleExportExcel}
        onFilter={handleFilter}
        onPrint={handlePrint}
        onRefresh={handleRefresh}
      />

      <Card sx={{ mt: 2 }}>
        <CardContent sx={{ p: 0 }}>
          <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
            <Tabs
              value={tabValue}
              onChange={handleTabChange}
              variant="scrollable"
              scrollButtons="auto"
            >
              {tabConfigs.map((tab, index) => (
                <Tab
                  key={index}
                  icon={tab.icon}
                  iconPosition="start"
                  label={tab.label}
                  id={`reports-tab-${index}`}
                />
              ))}
            </Tabs>
          </Box>

          {/* Tab Content - ĐÃ SỬA LỖI Ở ĐÂY */}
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

export default PayrollReportsPage;

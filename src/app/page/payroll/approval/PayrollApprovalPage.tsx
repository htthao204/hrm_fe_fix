// src/pages/payroll/approval/PayrollApprovalPage.tsx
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
  Approval as ApprovalIcon,
  Timeline as StatusIcon,
} from "@mui/icons-material";

import PayrollApprovalToolbar from "./components/PayrollApprovalToolbar";
import ApprovalStatusTab from "./status/ApprovalStatusTab";
import PayrollApprovalTab from "./approval_tab/PayrollApprovalTab";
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
      id={`approval-tabpanel-${index}`}
      aria-labelledby={`approval-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

const PayrollApprovalPage: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const tabConfigs = [
    {
      label: "Phê duyệt bảng lương",
      icon: <ApprovalIcon />,
      component: <PayrollApprovalTab />,
    },
    {
      label: "Trạng thái phê duyệt",
      icon: <StatusIcon />,
      component: <ApprovalStatusTab />,
    },
  ];

  const currentTabName = tabConfigs[tabValue]?.label || "Phê duyệt";

  // Toolbar handlers
  const handleApprove = () => {
    console.log("Phê duyệt bảng lương");
  };

  const handleReject = () => {
    console.log("Từ chối bảng lương");
  };

  const handleViewDetail = () => {
    console.log("Xem chi tiết bảng lương");
  };

  const handleSubmit = () => {
    console.log("Gửi duyệt bảng lương");
  };

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      <PayrollApprovalToolbar
        currentTab={currentTabName}
        onApprove={handleApprove}
        onReject={handleReject}
        onViewDetail={handleViewDetail}
        onSubmit={handleSubmit}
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
                  id={`approval-tab-${index}`}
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

export default PayrollApprovalPage;

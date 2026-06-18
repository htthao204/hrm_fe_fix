// src/pages/payroll/configuration/PayrollConfigurationPage.tsx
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
  AccountBalance as SalaryIcon,
  Functions as FormulaIcon,
  Receipt as TaxIcon,
  AttachMoney as AllowanceIcon,
  Calculate as RuleIcon,
  Event as ContractIcon,
  Schedule as OvertimeIcon,
} from "@mui/icons-material";

import PayrollConfigToolbar from "./components/PayrollConfigToolbar";

// IMPORT TẤT CẢ CÁC TAB MỚI
import BasicSalaryConfigTab from "./basic-salary/BasicSalaryConfigTab";
import SalaryFormulaTab from "./salary-formula/SalaryFormulaTab";
import TaxInsuranceConfigTab from "./tax-insurance/TaxInsuranceConfigTab";
import AllowanceDeductionTab from "./allowance/AllowanceDeductionTab";

import OvertimeRulesTab from "./overtime-rules/OvertimeRulesTab";
import ContractSalaryTab from "./contract-salary/ContractSalaryTab";
import PayrollFormulaTab from "./calculation-rules/CalculationRulesTab";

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
      id={`config-tabpanel-${index}`}
      aria-labelledby={`config-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

const PayrollConfigurationPage: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  // 7 TAB ĐẦY ĐỦ – ĐỒNG BỘ 100% VỚI DB
  const tabConfigs = [
    {
      label: "Lương cơ bản & Hợp đồng",
      icon: <SalaryIcon />,
      component: <BasicSalaryConfigTab />,
    },
    {
      label: "Phụ cấp & Khấu trừ",
      icon: <AllowanceIcon />,
      component: <AllowanceDeductionTab />,
    },

    {
      label: "Quy tắc tính lương",
      icon: <RuleIcon />,
      component: <PayrollFormulaTab />,
    },
    {
      label: "Tăng ca & Hệ số",
      icon: <OvertimeIcon />,
      component: <OvertimeRulesTab />,
    },
    {
      label: "Thuế TNCN",
      icon: <TaxIcon />,
      component: <TaxInsuranceConfigTab />,
    },
    {
      label: "Bảo hiểm & BH thất nghiệp",
      icon: <ContractIcon />,
      component: <ContractSalaryTab />,
    },
  ];

  const currentTabName = tabConfigs[tabValue]?.label || "Cấu hình lương";

  const handleAddNew = () => {
    console.log(`Thêm mới: ${currentTabName}`);
  };

  const handleImport = () => {
    console.log(`Import: ${currentTabName}`);
  };

  const handleExport = () => {
    console.log(`Export: ${currentTabName}`);
  };

  const handleSaveAll = () => {
    console.log("Lưu tất cả cấu hình lương");
  };

  const handleRefresh = () => {
    console.log("Làm mới dữ liệu");
  };

  return (
    <Container maxWidth="xl" sx={{ overflowY: "auto", height: "100%" }}>
      <PayrollConfigToolbar
        currentTab={currentTabName}
        onAddNew={handleAddNew}
        onImport={handleImport}
        onExport={handleExport}
        onSaveAll={handleSaveAll}
        onRefresh={handleRefresh}
      />

      <Card sx={{ mt: 2, boxShadow: 3 }}>
        <CardContent sx={{ p: 0 }}>
          <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
            <Tabs
              value={tabValue}
              onChange={handleTabChange}
              scrollButtons="auto"
            >
              {tabConfigs.map((tab, index) => (
                <Tab
                  key={index}
                  icon={tab.icon}
                  iconPosition="start"
                  label={tab.label}
                  id={`config-tab-${index}`}
                  sx={{
                    textTransform: "none",
                    fontSize: "0.95rem",
                  }}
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

export default PayrollConfigurationPage;

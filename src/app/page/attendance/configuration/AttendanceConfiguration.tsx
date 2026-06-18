// src/pages/attendance/AttendanceConfiguration.tsx
import React, { useState } from "react";
import {
  Box,
  Typography,
  Tabs,
  Tab,
  Paper,
  Button,
  ButtonGroup,
} from "@mui/material";
import WorkTimeRulesPage from "../../../pages/attendance/worktime-rule/WorkTimeRulesPage";
import OvertimeRulesPage from "../../../pages/attendance/overtime-rule/OvertimeRulesPage";
import LateEarlyPage from "../../../pages/attendance/late-early-rules/LateEarlyPage";
import HolidayListPage from "../../../pages/attendance/holiday/HolidayListPage";
import ShiftPage from "../../../pages/attendance/shiftTime/ShiftPage";
import AttendanceConfigurationToolbar from "./components/AttendanceConfigurationToolbar";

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
      id={`configuration-tabpanel-${index}`}
      aria-labelledby={`configuration-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

export default function AttendanceConfiguration() {
  const [tabValue, setTabValue] = useState(0);
  const [view, setView] = useState<"list" | "module">("list");

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const tabs = [
    { label: "Quy định giờ làm việc", component: <WorkTimeRulesPage /> },
    { label: "Quy định làm thêm giờ", component: <OvertimeRulesPage /> },
    { label: "Quy định đi muộn về sớm", component: <LateEarlyPage /> },
    { label: "Danh sách ngày lễ", component: <HolidayListPage /> },
    { label: "Ca làm việc", component: <ShiftPage /> },
  ];

  const currentTabName = tabs[tabValue]?.label || "Cấu hình";

  // Các handler cho toolbar
  const handleAddNew = () => console.log(`➕ Thêm mới: ${currentTabName}`);
  const handleImport = () => console.log(`📂 Import: ${currentTabName}`);
  const handleExport = () => console.log(`📤 Export: ${currentTabName}`);
  const handleRefresh = () => console.log("🔄 Làm mới dữ liệu");
  const handleSaveAll = () => console.log("💾 Lưu tất cả thay đổi");
  const handleViewHistory = () => console.log("🕓 Xem lịch sử thay đổi");

  // Gom nhóm các nút hành động của toolbar
  const toolbarActions = (
    <ButtonGroup variant="outlined" size="small">
      <Button onClick={handleAddNew}>Thêm mới</Button>
      <Button onClick={handleImport}>Nhập</Button>
      <Button onClick={handleExport}>Xuất</Button>
      <Button onClick={handleSaveAll}>Lưu</Button>
      <Button onClick={handleViewHistory}>Lịch sử</Button>
      <Button onClick={handleRefresh}>Làm mới</Button>
    </ButtonGroup>
  );

  return (
    <Box sx={{ width: "100%", overflowY: "auto", padding: "0px 20px" }}>
      <AttendanceConfigurationToolbar
        actions={toolbarActions}
        view={view}
        onViewChange={setView}
      />

      <Paper
        sx={{
          width: "100%",
          mt: 2,
          boxShadow: "0 2px 12px rgba(0, 0, 0, 0.1)",
        }}
      >
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          aria-label="configuration tabs"
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            borderBottom: "1px solid",
            borderColor: "divider",
            "& .MuiTab-root": {
              fontWeight: 600,
              minHeight: 60,
            },
          }}
        >
          {tabs.map((tab, index) => (
            <Tab
              key={index}
              label={tab.label}
              id={`configuration-tab-${index}`}
            />
          ))}
        </Tabs>

        {tabs.map((tab, index) => (
          <TabPanel key={index} value={tabValue} index={index}>
            {tab.component}
          </TabPanel>
        ))}
      </Paper>
    </Box>
  );
}

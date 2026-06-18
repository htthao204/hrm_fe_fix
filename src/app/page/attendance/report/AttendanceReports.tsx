import React, { useState } from "react";
import { Box, Tabs, Tab, Paper, Button, ButtonGroup } from "@mui/material";
import AttendanceSummaryPage from "../../../pages/attendance/summary/AttendanceSummaryPage";
import AttendanceReportsToolbar from "./components/AttendanceReportsToolbar";
import AttendanceHistoryPage from "../../../pages/attendance/attendance-history/AttendanceHistoryPage";

export default function AttendanceReports() {
  const [tabValue, setTabValue] = useState(0);
  const [view, setView] = useState<"list" | "module">("list");

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const tabs = [
    { label: "Bảng chấm công chi tiết", component: <AttendanceHistoryPage /> },
    { label: "Bảng chấm công tổng hợp", component: <AttendanceSummaryPage /> },
  ];

  const currentTabName = tabs[tabValue]?.label || "Bảng chấm công";

  // ===== Toolbar Handlers =====
  const handleExport = () => console.log(`📤 Xuất báo cáo: ${currentTabName}`);
  const handleRefresh = () => console.log("🔄 Làm mới dữ liệu");
  const handleFilter = () => console.log("🔍 Lọc dữ liệu báo cáo");
  const handleViewHistory = () => console.log("🕓 Xem lịch sử xuất báo cáo");

  // ===== Toolbar Actions =====
  const toolbarActions = (
    <ButtonGroup variant="outlined" size="small">
      <Button onClick={handleExport}>Xuất</Button>
      <Button onClick={handleFilter}>Lọc</Button>
      <Button onClick={handleViewHistory}>Lịch sử</Button>
      <Button onClick={handleRefresh}>Làm mới</Button>
    </ButtonGroup>
  );

  return (
    <Box
      sx={{
        width: "100%",
        overflowY: "auto",
        height: "100%",
        padding: "0px 20px",
      }}
    >
      <AttendanceReportsToolbar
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
          aria-label="attendance reports tabs"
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
            <Tab key={index} label={tab.label} id={`reports-tab-${index}`} />
          ))}
        </Tabs>

        {tabs.map((tab, index) => (
          <div
            key={index}
            role="tabpanel"
            hidden={tabValue !== index}
            id={`reports-tabpanel-${index}`}
          >
            {tabValue === index && <Box sx={{ p: 3 }}>{tab.component}</Box>}
          </div>
        ))}
      </Paper>
    </Box>
  );
}

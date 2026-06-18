// src/app/pages/approval/ApprovalPage.tsx
import { useState } from "react";
import { Box, Tab, Tabs, Button, Alert } from "@mui/material";
import { Check, Close, Download, Upload } from "@mui/icons-material";
import "./ApprovalPage.css";
import ApprovalToolbar from "./components/ApprovalToolbar";
import OvertimeTabContent from "./components/OvertimeTabContent";
import AdjustmentTabContent from "./components/AdjustmentTabContent";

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
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

export default function ApprovalPage() {
  const [activeTab, setActiveTab] = useState(0);
  const [view, setView] = useState<"list" | "module">("list");
  const [alert, setAlert] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // State cho từng tab
  const [overtimeSelectedRows, setOvertimeSelectedRows] = useState<string[]>(
    []
  );
  const [adjustmentSelectedRows, setAdjustmentSelectedRows] = useState<
    string[]
  >([]);

  const [searchFilters, setSearchFilters] = useState({
    employeeName: "",
    department: "",
    status: "",
    dateRange: "",
    shift: "",
    approvalType: "all",
  });

  // Alert
  const showAlert = (type: "success" | "error", message: string) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 4000);
  };

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
    clearSelectedRows(); // Reset khi đổi tab
  };

  const handleFilterChange = (newFilters: Record<string, any>) => {
    setSearchFilters(newFilters);
  };

  // Helper: lấy danh sách đã chọn theo tab hiện tại
  const getCurrentSelectedRows = (): string[] => {
    switch (activeTab) {
      case 0:
        return overtimeSelectedRows;
      case 1:
        return adjustmentSelectedRows;
      default:
        return [];
    }
  };

  const clearSelectedRows = () => {
    switch (activeTab) {
      case 0:
        setOvertimeSelectedRows([]);
        break;
      case 1:
        setAdjustmentSelectedRows([]);
        break;
    }
  };

  // XỬ LÝ BULK APPROVE/REJECT CHO TAB OVERTIME
  const handleOvertimeBulkApprove = async (ids: number[]) => {
    showAlert(
      "success",
      `Đang phê duyệt ${ids.length} yêu cầu làm thêm giờ...`
    );
    // TabContent sẽ xử lý API
  };

  const handleOvertimeBulkReject = async (ids: number[], reason?: string) => {
    showAlert("success", `Đã từ chối ${ids.length} yêu cầu làm thêm giờ!`);
  };

  // XỬ LÝ BULK APPROVE/REJECT CHO TAB ADJUSTMENT
  const handleAdjustmentBulkApprove = async (ids: number[]) => {
    showAlert("success", `Đang phê duyệt ${ids.length} yêu cầu điều chỉnh...`);
  };

  const handleAdjustmentBulkReject = async (ids: number[], reason?: string) => {
    showAlert("success", `Đã từ chối ${ids.length} yêu cầu điều chỉnh!`);
  };

  // Toolbar actions
  const toolbarActions = (
    <>
      <Button variant="outlined" startIcon={<Upload />} size="medium">
        Nhập file
      </Button>
      <Button variant="outlined" startIcon={<Download />} size="medium">
        Xuất file
      </Button>

      {getCurrentSelectedRows().length > 0 && (
        <>
          <Button
            variant="contained"
            startIcon={<Check />}
            size="medium"
            onClick={() => {
              const ids = getCurrentSelectedRows().map((id) => parseInt(id));
              if (activeTab === 0) {
                handleOvertimeBulkApprove(ids);
              } else if (activeTab === 1) {
                handleAdjustmentBulkApprove(ids);
              }
            }}
            sx={{
              backgroundColor: "#2e7d32",
              "&:hover": { backgroundColor: "#1b5e20" },
            }}
          >
            Phê duyệt ({getCurrentSelectedRows().length})
          </Button>

          <Button
            variant="outlined"
            startIcon={<Close />}
            size="medium"
            color="error"
            onClick={() => {
              const ids = getCurrentSelectedRows().map((id) => parseInt(id));
              const reason = window.prompt(
                `Lý do từ chối ${ids.length} bản ghi:`
              );
              if (reason?.trim()) {
                if (activeTab === 0) {
                  handleOvertimeBulkReject(ids, reason);
                } else if (activeTab === 1) {
                  handleAdjustmentBulkReject(ids, reason);
                }
              }
            }}
          >
            Từ chối ({getCurrentSelectedRows().length})
          </Button>
        </>
      )}
    </>
  );

  return (
    <Box className="approval-container">
      {alert && (
        <Alert
          severity={alert.type}
          sx={{ mb: 2 }}
          onClose={() => setAlert(null)}
        >
          {alert.message}
        </Alert>
      )}
      <Box sx={{ paddingLeft: 2 }}>
        <ApprovalToolbar
          actions={toolbarActions}
          view={view}
          onViewChange={setView}
        />
      </Box>
      <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          aria-label="approval tabs"
        >
          <Tab label="Phê duyệt chấm công" />
          <Tab label="Phê duyệt làm thêm giờ" />
        </Tabs>
      </Box>

      <Box className="approval-main">
        <Box className="approval-layout">
          <TabPanel value={activeTab} index={0}>
            <AdjustmentTabContent
              searchFilters={searchFilters}
              onFilterChange={handleFilterChange}
              selectedRows={adjustmentSelectedRows}
              onSelectedRowsChange={setAdjustmentSelectedRows}
              onViewDetail={() => {}}
              onApprove={() => {}}
              onReject={() => {}}
              showAlert={showAlert}
              onBulkApprove={handleAdjustmentBulkApprove}
              onBulkReject={handleAdjustmentBulkReject}
            />
          </TabPanel>

          <TabPanel value={activeTab} index={1}>
            <OvertimeTabContent
              searchFilters={searchFilters}
              onFilterChange={handleFilterChange}
              selectedRows={overtimeSelectedRows}
              onSelectedRowsChange={setOvertimeSelectedRows}
              onViewDetail={() => {}}
              onApprove={() => {}}
              onReject={() => {}}
              showAlert={showAlert}
              onBulkApprove={handleOvertimeBulkApprove}
              onBulkReject={handleOvertimeBulkReject}
            />
          </TabPanel>
        </Box>
      </Box>
    </Box>
  );
}

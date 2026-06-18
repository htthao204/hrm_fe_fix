import { useState } from "react";
import { Box, Paper, Button } from "@mui/material";
import { Add, Download, Upload } from "@mui/icons-material";
import LogsTable from "./components/LogsTable";

import "./AttendancePage.css";
import AttendanceToolbar from "./components/AttendanceToolbar";
import AttendanceSearchFilter from "./components/AttendanceSearchCard";

export default function AttendancePage() {
  const [filters, setFilters] = useState({
    startDate: "2025-08-01",
    endDate: "2025-08-30",
    employee: "Nguyễn Bích Thủy",
    department: "Mobile",
  });

  const [loading, setLoading] = useState(false);

  const employees = [
    "Nguyễn Bích Thủy",
    "Lê Quỳnh",
    "Hoàng Thảo",
    "Triển Khúc",
    "Việt Nguyễn",
  ];

  const departments = ["Mobile", "Game", "Web"];

  const handleFilterChange = (newFilters: Record<string, any>) => {
    setFilters(newFilters);
  };

  const handleSearch = async () => {
    setLoading(true);
    try {
      console.log("Search filters:", filters);
      // Gọi API search ở đây
      // await searchApi(filters);
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Actions cho toolbar
  const toolbarActions = (
    <>
      <Button variant="outlined" startIcon={<Upload />} size="medium">
        Nhập file
      </Button>
      <Button variant="outlined" startIcon={<Download />} size="medium">
        Xuất file
      </Button>
      <Button variant="contained" startIcon={<Add />} size="medium">
        Thêm mới
      </Button>
    </>
  );

  return (
    <div className="attendance-container">
      {/* Toolbar */}
      <AttendanceToolbar actions={toolbarActions} />

      {/* Search Card */}
      <AttendanceSearchFilter
        filters={filters}
        onFilterChange={handleFilterChange}
        onSearch={handleSearch}
        loading={loading}
        employees={employees}
        departments={departments}
      />

      {/* Table Section */}
      <Paper className="table-paper">
        <LogsTable />
      </Paper>
    </div>
  );
}

import React, { useState, useMemo } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
} from "@mui/material";
import {
  Add,
  Download,
  Upload,
  Calculate,
  Send,
  Approval,
} from "@mui/icons-material";

import "./SalaryTable.css";
import TableComponent from "../../../components/table";
import PaginationComponent from "../../../components/pagination";

// Types
interface SalaryItem {
  id: string;
  employeeCode: string;
  employeeName: string;
  department: string;
  position: string;
  basicSalary: number;
  actualWorkingDays: number;
  standardWorkingDays: number;
  overtimeHours: number;
  allowances: number;
  bonuses: number;
  insuranceDeductions: number;
  taxDeductions: number;
  otherDeductions: number;
  netSalary: number;
  status: "pending" | "calculated" | "approved" | "paid";
  paymentDate?: Date;
}

interface SalaryPeriod {
  id: string;
  name: string;
  fromDate: Date;
  toDate: Date;
  status: "draft" | "processing" | "completed" | "locked";
  totalAmount: number;
  employeeCount: number;
}

const SalaryTable: React.FC = () => {
  // State
  const [selectedPeriod, setSelectedPeriod] = useState<string>("thang-11-2024");
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all");
  const [searchKeyword, setSearchKeyword] = useState<string>("");
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  // Sample data
  const [salaryPeriods, setSalaryPeriods] = useState<SalaryPeriod[]>([
    {
      id: "thang-11-2024",
      name: "Tháng 11/2024",
      fromDate: new Date("2024-11-01"),
      toDate: new Date("2024-11-30"),
      status: "processing",
      totalAmount: 0,
      employeeCount: 0,
    },
  ]);

  const [salaryData, setSalaryData] = useState<SalaryItem[]>([
    {
      id: "1",
      employeeCode: "NV001",
      employeeName: "Nguyễn Văn A",
      department: "Kinh doanh",
      position: "Nhân viên",
      basicSalary: 10000000,
      actualWorkingDays: 22,
      standardWorkingDays: 26,
      overtimeHours: 8,
      allowances: 1500000,
      bonuses: 2000000,
      insuranceDeductions: 1050000,
      taxDeductions: 500000,
      otherDeductions: 0,
      netSalary: 11950000,
      status: "calculated",
    },
    {
      id: "2",
      employeeCode: "NV002",
      employeeName: "Trần Thị B",
      department: "Kỹ thuật",
      position: "Chuyên viên",
      basicSalary: 15000000,
      actualWorkingDays: 24,
      standardWorkingDays: 26,
      overtimeHours: 12,
      allowances: 2000000,
      bonuses: 3000000,
      insuranceDeductions: 1575000,
      taxDeductions: 1200000,
      otherDeductions: 0,
      netSalary: 19125000,
      status: "pending",
    },
    {
      id: "3",
      employeeCode: "NV003",
      employeeName: "Lê Văn C",
      department: "Nhân sự",
      position: "Chuyên viên",
      basicSalary: 12000000,
      actualWorkingDays: 25,
      standardWorkingDays: 26,
      overtimeHours: 5,
      allowances: 1000000,
      bonuses: 1500000,
      insuranceDeductions: 1260000,
      taxDeductions: 800000,
      otherDeductions: 0,
      netSalary: 13640000,
      status: "approved",
    },
  ]);

  // Tính toán tổng hợp
  const totals = useMemo(
    () => ({
      totalBasic: salaryData.reduce((sum, item) => sum + item.basicSalary, 0),
      totalAllowances: salaryData.reduce(
        (sum, item) => sum + item.allowances,
        0
      ),
      totalBonuses: salaryData.reduce((sum, item) => sum + item.bonuses, 0),
      totalDeductions: salaryData.reduce(
        (sum, item) =>
          sum +
          item.insuranceDeductions +
          item.taxDeductions +
          item.otherDeductions,
        0
      ),
      totalNet: salaryData.reduce((sum, item) => sum + item.netSalary, 0),
    }),
    [salaryData]
  );

  // Handlers
  const handleCalculateSalary = () => {
    console.log("Calculating salary...");
  };

  const handleApproveSalary = (ids: string[]) => {
    setSalaryData((prev) =>
      prev.map((item) =>
        ids.includes(item.id) ? { ...item, status: "approved" as const } : item
      )
    );
    setSelectedRows([]);
  };

  const handleExport = (format: "excel" | "pdf") => {
    console.log(`Exporting to ${format}...`);
  };

  const handleSendPayslip = (ids: string[]) => {
    console.log("Sending payslips...", ids);
    setSelectedRows([]);
  };

  const handleEdit = (row: SalaryItem) => {
    console.log("Edit salary:", row.id);
  };

  const handleDelete = (row: SalaryItem) => {
    if (
      window.confirm(
        `Bạn có chắc muốn xóa bản ghi lương của ${row.employeeName}?`
      )
    ) {
      setSalaryData((prev) => prev.filter((item) => item.id !== row.id));
    }
  };

  const handleSort = (columnId: string) => {
    if (sortColumn === columnId) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(columnId);
      setSortDirection("asc");
    }
  };

  // Lọc dữ liệu
  const filteredData = useMemo(() => {
    let filtered = salaryData.filter((item) => {
      const matchesDepartment =
        selectedDepartment === "all" || item.department === selectedDepartment;
      const matchesSearch =
        item.employeeName.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        item.employeeCode.toLowerCase().includes(searchKeyword.toLowerCase());
      return matchesDepartment && matchesSearch;
    });

    // Sắp xếp
    if (sortColumn) {
      filtered.sort((a, b) => {
        const aValue = a[sortColumn as keyof SalaryItem];
        const bValue = b[sortColumn as keyof SalaryItem];
        const modifier = sortDirection === "asc" ? 1 : -1;

        if (typeof aValue === "number" && typeof bValue === "number") {
          return (aValue - bValue) * modifier;
        }
        return String(aValue).localeCompare(String(bValue)) * modifier;
      });
    }

    return filtered;
  }, [
    salaryData,
    selectedDepartment,
    searchKeyword,
    sortColumn,
    sortDirection,
  ]);

  // Phân trang
  const paginatedData = useMemo(() => {
    return filteredData.slice(
      (currentPage - 1) * pageSize,
      currentPage * pageSize
    );
  }, [filteredData, currentPage, pageSize]);

  // Định nghĩa columns cho TableComponent
  const columns = [
    {
      id: "employeeCode",
      label: "Mã NV",
      minWidth: 100,
      sortable: true,
    },
    {
      id: "employeeName",
      label: "Họ tên",
      minWidth: 150,
      sortable: true,
    },
    {
      id: "department",
      label: "Phòng ban",
      minWidth: 120,
      sortable: true,
    },
    {
      id: "basicSalary",
      label: "Lương cơ bản",
      minWidth: 130,
      sortable: true,
      align: "right" as const,
      render: (value: number) => value.toLocaleString() + " đ",
    },
    {
      id: "workingDays",
      label: "Ngày công",
      minWidth: 100,
      sortable: true,
      align: "center" as const,
      render: (value: any, row: SalaryItem) =>
        `${row.actualWorkingDays}/${row.standardWorkingDays}`,
    },
    {
      id: "overtimeHours",
      label: "Giờ OT",
      minWidth: 80,
      sortable: true,
      align: "center" as const,
      render: (value: number) => value + "h",
    },
    {
      id: "allowances",
      label: "Phụ cấp",
      minWidth: 120,
      sortable: true,
      align: "right" as const,
      render: (value: number) => value.toLocaleString() + " đ",
    },
    {
      id: "bonuses",
      label: "Thưởng",
      minWidth: 120,
      sortable: true,
      align: "right" as const,
      render: (value: number) => value.toLocaleString() + " đ",
    },
    {
      id: "totalDeductions",
      label: "Khấu trừ",
      minWidth: 120,
      sortable: true,
      align: "right" as const,
      render: (value: any, row: SalaryItem) =>
        (
          row.insuranceDeductions +
          row.taxDeductions +
          row.otherDeductions
        ).toLocaleString() + " đ",
    },
    {
      id: "netSalary",
      label: "Thực lĩnh",
      minWidth: 130,
      sortable: true,
      align: "right" as const,
      render: (value: number) => (
        <Typography variant="body2" fontWeight="bold" color="#28a745">
          {value.toLocaleString()} đ
        </Typography>
      ),
    },
    {
      id: "status",
      label: "Trạng thái",
      minWidth: 120,
      sortable: true,
      render: (value: string) => {
        const statusConfig = {
          pending: { label: "⏳ Chờ tính", color: "warning" as const },
          calculated: { label: " Đã tính", color: "info" as const },
          approved: { label: "👍 Đã duyệt", color: "success" as const },
          paid: { label: "💰 Đã chi", color: "secondary" as const },
        };

        const config = statusConfig[value as keyof typeof statusConfig];
        return (
          <Chip
            label={config.label}
            color={config.color}
            size="small"
            variant="filled"
          />
        );
      },
    },
    {
      id: "action",
      label: "Thao tác",
      minWidth: 120,
      align: "center" as const,
      sortable: false,
    },
  ];

  // Toolbar actions
  const toolbarActions = (
    <>
      <Button variant="outlined" startIcon={<Upload />} size="medium">
        Nhập file
      </Button>
      <Button variant="outlined" startIcon={<Download />} size="medium">
        Xuất file
      </Button>
      <Button
        variant="contained"
        startIcon={<Add />}
        size="medium"
        onClick={handleCalculateSalary}
      >
        Tính lương
      </Button>
    </>
  );

  return (
    <Box className="salary-table-container">
      {/* Header */}
      <div className="salary-header">
        <h1>💰 Bảng Lương</h1>

        {/* Period Selection */}
        <div className="control-group">
          <div className="form-group">
            <label>Kỳ lương:</label>
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
            >
              {salaryPeriods.map((period) => (
                <option key={period.id} value={period.id}>
                  {period.name} ({period.status})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Phòng ban:</label>
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
            >
              <option value="all">Tất cả</option>
              <option value="Kinh doanh">Kinh doanh</option>
              <option value="Kỹ thuật">Kỹ thuật</option>
              <option value="Nhân sự">Nhân sự</option>
            </select>
          </div>

          <div className="form-group">
            <label>Tìm kiếm:</label>
            <input
              type="text"
              placeholder="Tên hoặc mã NV..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="action-toolbar">
        <button
          className="btn-primary"
          onClick={handleCalculateSalary}
          startIcon={<Calculate />}
        >
          Tính Lương Tự động
        </button>

        <button
          className="btn-success"
          onClick={() => handleApproveSalary(selectedRows)}
          disabled={selectedRows.length === 0}
          startIcon={<Approval />}
        >
          Phê Duyệt ({selectedRows.length})
        </button>

        <button
          className="btn-info"
          onClick={() => handleSendPayslip(selectedRows)}
          disabled={selectedRows.length === 0}
          startIcon={<Send />}
        >
          Gửi Phiếu Lương
        </button>

        <div className="export-buttons">
          <button className="btn-export" onClick={() => handleExport("excel")}>
            📊 Excel
          </button>
          <button className="btn-export" onClick={() => handleExport("pdf")}>
            📄 PDF
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="summary-cards">
        <div className="summary-card total">
          <div className="card-icon">💰</div>
          <div className="card-content">
            <div className="card-value">
              {totals.totalNet.toLocaleString()} đ
            </div>
            <div className="card-label">Tổng quỹ lương</div>
          </div>
        </div>

        <div className="summary-card employees">
          <div className="card-icon">👥</div>
          <div className="card-content">
            <div className="card-value">{salaryData.length}</div>
            <div className="card-label">Nhân viên</div>
          </div>
        </div>

        <div className="summary-card calculated">
          <div className="card-icon"></div>
          <div className="card-content">
            <div className="card-value">
              {
                salaryData.filter(
                  (item) =>
                    item.status === "calculated" || item.status === "approved"
                ).length
              }
            </div>
            <div className="card-label">Đã tính lương</div>
          </div>
        </div>

        <div className="summary-card pending">
          <div className="card-icon">⏳</div>
          <div className="card-content">
            <div className="card-value">
              {salaryData.filter((item) => item.status === "pending").length}
            </div>
            <div className="card-label">Chờ xử lý</div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <Box className="salary-main">
        <Box className="salary-layout">
          {/* Table Component */}
          <Box className="salary-table-container">
            <TableComponent
              columns={columns}
              data={paginatedData}
              sortColumn={sortColumn || undefined}
              sortDirection={sortDirection}
              onSort={handleSort}
              onEdit={handleEdit}
              onDelete={handleDelete}
              style={{ minWidth: "1400px" }}
            />
          </Box>

          {/* Pagination */}
          <Box className="salary-pagination">
            <PaginationComponent
              page={currentPage}
              pageSize={pageSize}
              total={filteredData.length}
              onChange={setCurrentPage}
            />
          </Box>
        </Box>
      </Box>

      {/* Quick Actions Sidebar */}
      <div className="quick-actions-sidebar">
        <h4>Thao tác nhanh</h4>
        <button className="sidebar-btn">🔄 Tính lại tất cả</button>
        <button className="sidebar-btn">📧 Gửi tất cả phiếu lương</button>
        <button className="sidebar-btn">🔒 Khóa kỳ lương</button>
        <button className="sidebar-btn">📊 Báo cáo chi tiết</button>
      </div>
    </Box>
  );
};

export default SalaryTable;

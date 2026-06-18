// src/pages/employee/EmployeePage.tsx
import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Tooltip,
  IconButton,
} from "@mui/material";
import { Download, Upload, Delete, Add } from "@mui/icons-material";

import DepartmentList from "./components/department";
import EmployeeAddModal from "./components/employee-add-modal";
import EmployeeDetailModal from "./components/employeeDetailModal";
import EmployeeSearchFilter from "./components/EmployeeSearchFilter";
import EmployeeTable from "./components/EmployeeTable";
import { employeeApi } from "../../../api/employeeApi";
import "./EmployeePage.css";
import EnhancedPagination from "../../components/EnhancedPagination"; // THAY ĐỔI

interface MappedEmployee {
  stt: number;
  employeeId: string;
  fullName: string;
  email: string;
  phone: string;
  employeeDepartment: string;
  employeePosition: string;
  hireDate: string;
  status: string;
  avatar?: string;
  employeeCode: string;
  departmentId?: number;
  positionId?: number;
  rawData?: any;
}

interface SearchFilters {
  fullName: string;
  departmentId: string;
  positionId: string;
  status: string;
}

export default function EmployeePage() {
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [view, setView] = useState<"list" | "module">("list");
  const [open, setOpen] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [employees, setEmployees] = useState<MappedEmployee[]>([]);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [openDetail, setOpenDetail] = useState<boolean>(false);
  const [selectedEmployee, setSelectedEmployee] =
    useState<MappedEmployee | null>(null);
  const [searchFilters, setSearchFilters] = useState<SearchFilters>({
    fullName: "",
    departmentId: "all",
    positionId: "all",
    status: "all",
  });
  const [searchLoading, setSearchLoading] = useState<boolean>(false);
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all");
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [importLoading, setImportLoading] = useState<boolean>(false);
  const [exportLoading, setExportLoading] = useState<boolean>(false);

  const departments: string[] = [
    "Mobile",
    "Game",
    "Web",
    "Design",
    "Marketing",
  ];
  const positions: string[] = [
    "Developer",
    "Designer",
    "Manager",
    "HR",
    "Tester",
  ];

  const handleRowClick = (employee: MappedEmployee) => {
    setSelectedEmployee(employee);
    setOpenDetail(true);
  };

  const handleViewDetail = (employee: MappedEmployee) => {
    setSelectedEmployee(employee);
    setOpenDetail(true);
  };

  // Map data từ API response
  const mapEmployees = (data: any[]): MappedEmployee[] => {
    return data.map((emp, index) => ({
      stt: (page - 1) * pageSize + index + 1,
      employeeId: emp.id.toString(),
      employeeCode: emp.employeeCode,
      fullName: emp.fullName,
      email: emp.email,
      phone: emp.phone || "Chưa cập nhật",
      department: emp.employeeDepartment?.name || "Chưa cập nhật",
      departmentId: emp.departmentId,
      position: emp.employeePosition?.name || "Chưa cập nhật",
      positionId: emp.positionId,
      hireDate: emp.hireDate
        ? new Date(emp.hireDate).toLocaleDateString("vi-VN")
        : "Chưa cập nhật",
      status:
        emp.status === "active"
          ? "Đang làm việc"
          : emp.status === "inactive"
          ? "Ngừng làm việc"
          : emp.status === "suspended"
          ? "Tạm ngừng"
          : "Đã nghỉ",
      avatar: emp.avatar,
      rawData: emp,
    }));
  };

  // Fetch employees với API call
  const fetchEmployees = async (
    currentPage: number = page,
    currentPageSize: number = pageSize,
    filters: Partial<SearchFilters & { departmentId: string }> = {}
  ): Promise<void> => {
    setLoading(true);
    try {
      const departmentId =
        filters.departmentId === "all" ? "" : filters.departmentId;

      const apiFilters = {
        search: filters.fullName || undefined,
        departmentId:
          departmentId && departmentId !== "all"
            ? parseInt(departmentId)
            : undefined,
        positionId:
          filters.positionId && filters.positionId !== "all"
            ? parseInt(filters.positionId)
            : undefined,
        status:
          filters.status && filters.status !== "all"
            ? filters.status
            : undefined,
      };

      Object.keys(apiFilters).forEach((key) => {
        if (apiFilters[key as keyof typeof apiFilters] === undefined) {
          delete apiFilters[key as keyof typeof apiFilters];
        }
      });

      const res = await employeeApi.getAll(
        currentPage,
        currentPageSize,
        apiFilters
      );

      const responseData = res.data;
      if (responseData.success) {
        const rawData = responseData.data.data || [];
        const total =
          responseData.data.pagination?.totalItems || rawData.length;

        const mappedData = mapEmployees(rawData);
        setEmployees(mappedData);
        setTotalItems(total);
        setSelectedRows([]);
      } else {
        console.error("API error:", responseData.message);
        setEmployees([]);
        setTotalItems(0);
        setSelectedRows([]);
      }
    } catch (error) {
      console.error("Lỗi khi tải danh sách nhân viên:", error);
      setEmployees([]);
      setTotalItems(0);
      setSelectedRows([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (): Promise<void> => {
    setSearchLoading(true);
    setPage(1);
    await fetchEmployees(1, pageSize, {
      ...searchFilters,
      departmentId: selectedDepartment,
    });
    setSearchLoading(false);
  };

  const handleFilterChange = (newFilters: Record<string, any>): void => {
    setSearchFilters(newFilters as SearchFilters);
  };

  const handleDepartmentSelect = (departmentId: string): void => {
    setSelectedDepartment(departmentId);
    setPage(1);
    setSelectedRows([]);
    setSearchFilters((prev) => ({
      ...prev,
      departmentId: departmentId === "all" ? "" : departmentId,
    }));
  };

  useEffect(() => {
    fetchEmployees(page, pageSize, {
      ...searchFilters,
      departmentId: selectedDepartment,
    });
  }, [page, pageSize, selectedDepartment]);

  // 🟪 CẬP NHẬT: Xử lý thay đổi trang và page size với EnhancedPagination
  const handlePageChange = (newPage: number, newPageSize?: number): void => {
    setPage(newPage);
    if (newPageSize && newPageSize !== pageSize) {
      setPageSize(newPageSize);
    }
  };

  // 🟪 CẬP NHẬT: Xử lý thay đổi page size
  const handleShowSizeChange = (current: number, size: number) => {
    setPageSize(size);
    setPage(1);
  };

  const sortedEmployees = useMemo((): MappedEmployee[] => {
    const data = [...employees];
    if (sortColumn) {
      data.sort((a: MappedEmployee, b: MappedEmployee) => {
        const isAsc = sortDirection === "asc";
        const aValue = a[sortColumn as keyof MappedEmployee];
        const bValue = b[sortColumn as keyof MappedEmployee];

        if (aValue < bValue) return isAsc ? -1 : 1;
        if (aValue > bValue) return isAsc ? 1 : -1;
        return 0;
      });
    }
    return data;
  }, [employees, sortColumn, sortDirection]);

  const handleSort = (columnId: string): void => {
    if (sortColumn === columnId) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(columnId);
      setSortDirection("asc");
    }
  };

  const handleEdit = (employee: MappedEmployee): void => {
    console.log("Sửa nhân viên:", employee);
    setOpen(true);
  };

  const handleDelete = async (employee: MappedEmployee): Promise<void> => {
    if (
      window.confirm(`Bạn có chắc muốn xóa nhân viên ${employee.fullName}?`)
    ) {
      try {
        const employeeId = parseInt(employee.employeeId.replace("NV", ""));
        await employeeApi.delete(employeeId);
        fetchEmployees(page, pageSize, {
          ...searchFilters,
          departmentId: selectedDepartment,
        });
        console.log("Đã xóa nhân viên:", employee.fullName);
      } catch (error) {
        console.error("Lỗi khi xóa nhân viên:", error);
        alert("Không thể xóa nhân viên. Vui lòng thử lại!");
      }
    }
  };

  const handleDeleteMultiple = async (): Promise<void> => {
    if (selectedRows.length === 0) {
      alert("Vui lòng chọn ít nhất một nhân viên để xóa");
      return;
    }

    if (
      window.confirm(`Bạn có chắc muốn xóa ${selectedRows.length} nhân viên?`)
    ) {
      try {
        await Promise.all(
          selectedRows.map((id) => {
            const employeeId = parseInt(id.replace("NV", ""));
            return employeeApi.delete(employeeId);
          })
        );
        alert(`Đã xóa ${selectedRows.length} nhân viên thành công!`);
        setSelectedRows([]);
        if (selectedRows.length === employees.length && page > 1) {
          setPage(page - 1);
        } else {
          fetchEmployees(page, pageSize, {
            ...searchFilters,
            departmentId: selectedDepartment,
          });
        }
      } catch (error) {
        console.error("Lỗi khi xoá nhiều nhân viên:", error);
        alert("Không thể xoá nhân viên. Vui lòng thử lại!");
      }
    }
  };

  const handleCreateSuccess = () => {
    fetchEmployees(page, pageSize, {
      ...searchFilters,
      departmentId: selectedDepartment,
    });
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".xlsx") && !file.name.endsWith(".xls")) {
      alert("Vui lòng chọn file Excel (.xlsx hoặc .xls)");
      return;
    }

    setImportLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await employeeApi.importEmployees(formData);

      if (response.data.success) {
        alert("Import nhân viên thành công!");
        fetchEmployees(page, pageSize, {
          ...searchFilters,
          departmentId: selectedDepartment,
        });
      } else {
        alert(`Import thất bại: ${response.data.message}`);
      }
    } catch (error: any) {
      console.error("Lỗi khi import nhân viên:", error);
      alert(
        `Lỗi khi import: ${error.response?.data?.message || error.message}`
      );
    } finally {
      setImportLoading(false);
      event.target.value = "";
    }
  };

  const handleExport = async () => {
    setExportLoading(true);
    try {
      const apiFilters = {
        search: searchFilters.fullName || undefined,
        departmentId:
          selectedDepartment !== "all"
            ? parseInt(selectedDepartment)
            : undefined,
        positionId: searchFilters.position
          ? parseInt(searchFilters.position)
          : undefined,
        status:
          searchFilters.status === "Đang làm việc"
            ? "active"
            : searchFilters.status === "Ngừng làm việc"
            ? "inactive"
            : searchFilters.status === "Tạm ngừng"
            ? "suspended"
            : undefined,
      };

      const response = await employeeApi.exportEmployees(apiFilters);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      const timestamp = new Date().toISOString().split("T")[0];
      link.setAttribute("download", `danh-sach-nhan-vien-${timestamp}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      alert("Export nhân viên thành công!");
    } catch (error: any) {
      console.error("Lỗi khi export nhân viên:", error);
      alert(
        `Lỗi khi export: ${error.response?.data?.message || error.message}`
      );
    } finally {
      setExportLoading(false);
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      const response = await employeeApi.downloadTemplate();
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "template-import-nhan-vien.xlsx");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error: any) {
      console.error("Lỗi khi tải template:", error);
      alert(
        `Lỗi khi tải template: ${
          error.response?.data?.message || error.message
        }`
      );
    }
  };

  if (loading && page === 1) {
    return <Box className="employee-loading">Đang tải dữ liệu...</Box>;
  }

  return (
    <Box className="employee-container">
      {/* Header với các button action */}
      <Box className="employee-header">
        <Box className="employee-actions">
          <Tooltip title="Import từ Excel">
            <Button
              component="label"
              variant="outlined"
              startIcon={<Upload />}
              disabled={importLoading}
              className="import-button"
            >
              {importLoading ? "Đang import..." : "Import"}
              <input
                type="file"
                hidden
                accept=".xlsx,.xls"
                onChange={handleImport}
              />
            </Button>
          </Tooltip>

          <Tooltip title="Export ra Excel">
            <Button
              variant="outlined"
              startIcon={<Download />}
              onClick={handleExport}
              disabled={exportLoading}
              className="export-button"
            >
              {exportLoading ? "Đang export..." : "Export"}
            </Button>
          </Tooltip>

          <Tooltip title="Tải template import">
            <Button
              variant="outlined"
              startIcon={<Download />}
              onClick={handleDownloadTemplate}
              className="template-button"
            >
              Template
            </Button>
          </Tooltip>

          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setOpen(true)}
            className="add-button"
          >
            Thêm nhân viên
          </Button>

          {selectedRows.length > 0 && (
            <Tooltip title={`Xóa ${selectedRows.length} nhân viên đã chọn`}>
              <IconButton
                onClick={handleDeleteMultiple}
                className="delete-multiple-button"
                color="error"
              >
                <Delete />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      </Box>

      {/* Search Filter */}
      <EmployeeSearchFilter
        filters={searchFilters}
        onFilterChange={handleFilterChange}
        onSearch={handleSearch}
        loading={searchLoading}
        departments={departments}
        positions={positions}
      />

      {/* Main Content */}
      <Box className="employee-content">
        <Box className="employee-layout">
          <DepartmentList
            onDepartmentSelect={handleDepartmentSelect}
            selectedDepartment={selectedDepartment}
          />
        </Box>
        <Box className="employee-layout">
          {view === "list" && (
            <EmployeeTable
              data={employees}
              page={page}
              pageSize={pageSize}
              total={totalItems}
              loading={loading}
              sortColumn={sortColumn || undefined}
              sortDirection={sortDirection}
              onSort={handleSort}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onViewDetail={handleViewDetail}
              onRowClick={handleRowClick}
              onPageSizeChange={handleShowSizeChange}
              selectedRows={selectedRows}
              onSelectedRowsChange={setSelectedRows}
            />
          )}

          {view === "module" && (
            <Box className="employee-grid-view">
              {sortedEmployees.map((emp: MappedEmployee, i: number) => (
                <Card key={emp.employeeId || i} className="employee-card">
                  <CardContent className="employee-card-content">
                    <Box
                      component="img"
                      src={emp.avatar || "/default-avatar.png"}
                      alt={emp.fullName}
                      className="employee-avatar"
                      onError={(
                        e: React.SyntheticEvent<HTMLImageElement, Event>
                      ) => {
                        const target = e.target as HTMLImageElement;
                        target.src = "/default-avatar.png";
                      }}
                    />
                    <Box className="employee-info">
                      <Typography className="employee-name">
                        {emp.fullName}
                      </Typography>
                      <Typography className="employee-code">
                        Mã NV: {emp.employeeCode}
                      </Typography>
                      <Typography className="employee-position">
                        {emp.position}
                      </Typography>
                      <Typography className="employee-department">
                        {emp.department}
                      </Typography>
                      <Typography className="employee-contact">
                        {emp.email}
                      </Typography>
                      <Typography className="employee-contact">
                        {emp.phone}
                      </Typography>
                      <Typography className="employee-hire-date">
                        Ngày vào: {emp.hireDate}
                      </Typography>
                      <Typography
                        className={`status-badge ${
                          emp.status === "Đang làm việc"
                            ? "status-working"
                            : "status-inactive"
                        }`}
                      >
                        {emp.status}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              ))}
            </Box>
          )}

          {/* 🟪 CẬP NHẬT: Sử dụng EnhancedPagination */}
          {employees.length > 0 && (
            <Box className="employee-pagination">
              <EnhancedPagination
                current={page}
                pageSize={pageSize}
                total={totalItems}
                onPageChange={handlePageChange}
                onShowSizeChange={handleShowSizeChange}
                showSizeChanger={true}
                showQuickJumper={true}
                showTotal={true}
                theme="default"
                disabled={loading || searchLoading}
              />
            </Box>
          )}
        </Box>
      </Box>

      {/* Modals */}
      <EmployeeAddModal
        open={open}
        setOpen={setOpen}
        onReload={handleCreateSuccess}
      />

      <EmployeeDetailModal
        open={openDetail}
        setOpen={setOpenDetail}
        employee={selectedEmployee}
      />
    </Box>
  );
}

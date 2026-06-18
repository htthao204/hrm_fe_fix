import { useEffect, useMemo, useState, useRef } from "react";
import { Box, Card, CardContent, Typography, Button } from "@mui/material";
import { Add, Download, Upload, Delete } from "@mui/icons-material";
import { departmentApi } from "../../../api/departmentApi";
import EnhancedPagination from "../../components/EnhancedPagination";
import DepartmentAddModal from "./components/department-add-modal";
import DepartmentUpdateModal from "./components/department-update-modal";
import { columns } from "./data-tmpl/data";
import "./DepartmentPage.css";
import DepartmentToolbar from "./components/DepartmentToolbar";
import DepartmentSearchFilter from "./components/DepartmentSearchFilter";
import DepartmentTable from "./components/department-table";
import DepartmentDetailModal from "./components/department-detail-modal";

// ============================
// Interfaces
// ============================
interface Department {
  id: number;
  name: string;
  code?: string;
  description?: string;
  is_active?: boolean;
  manager_id?: number;
  departmentManager?: {
    id: number;
    fullName: string;
    email: string;
    employeeCode: string;
  };
  employeeCount?: number;

  managerName?: string;
  statusText?: string;
  stt?: number;
}

interface SearchFilters {
  name: string;
  manager: string;
  status: string;
}

export default function DepartmentPage() {
  const [data, setData] = useState<Department[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [view, setView] = useState<"list" | "module">("list");
  const [openAdd, setOpenAdd] = useState<boolean>(false);
  const [openUpdate, setOpenUpdate] = useState<boolean>(false);
  const [openDetail, setOpenDetail] = useState<boolean>(false);
  const [selectedDepartmentDetail, setSelectedDepartmentDetail] =
    useState<Department | null>(null);

  const [selectedDept, setSelectedDept] = useState<Department | null>(null);
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [searchFilters, setSearchFilters] = useState<SearchFilters>({
    name: "",
    manager: "",
    status: "",
  });
  const [searchLoading, setSearchLoading] = useState<boolean>(false);
  const [importLoading, setImportLoading] = useState<boolean>(false);
  const [exportLoading, setExportLoading] = useState<boolean>(false);
  const [selectedRows, setSelectedRows] = useState<number[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const managers = useMemo(() => {
    const uniqueManagers = Array.from(
      new Set(
        data.map((dept) => dept.departmentManager?.fullName).filter(Boolean)
      )
    );
    return uniqueManagers as string[];
  }, [data]);

  const statuses = useMemo(() => {
    return ["Đang hoạt động", "Tạm ngừng"];
  }, []);

  const fetchDepartments = async (filters: Partial<SearchFilters> = {}) => {
    try {
      const res = await departmentApi.getAll(page, pageSize);
      const apiData = res.data;
      console.log("du lieu tra ve", apiData);
      if (apiData.success) {
        const departments: Department[] = apiData.data.map(
          (dept: any, index: number) => ({
            ...dept,
            managerName: dept.departmentManager?.fullName || "Chưa có",
            employeeCount: dept.employeeCount || 0,
            statusText: dept.is_active ? "Đang hoạt động" : "Tạm ngừng",
            stt: (page - 1) * pageSize + index + 1,
          })
        );

        const totalItems =
          apiData.data.totalItems || apiData.data.pagination?.totalItems || 0;

        // Áp dụng filters (lọc phía FE)
        let filteredData = departments;
        if (filters.name) {
          filteredData = filteredData.filter((d) =>
            d.name.toLowerCase().includes(filters.name!.toLowerCase())
          );
        }
        if (filters.manager && filters.manager !== "all") {
          filteredData = filteredData.filter(
            (d) => d.managerName === filters.manager
          );
        }
        if (filters.status && filters.status !== "all") {
          filteredData = filteredData.filter(
            (d) => d.statusText === filters.status
          );
        }

        setData(filteredData);
        setTotal(totalItems);
        setSelectedRows([]);
      } else {
        console.error("API error:", apiData.message);
        setData([]);
        setTotal(0);
        setSelectedRows([]);
      }
    } catch (error) {
      console.error("Lỗi tải danh sách phòng ban:", error);
      setData([]);
      setTotal(0);
      setSelectedRows([]);
    }
  };
  const handleViewDetail = (department: Department): void => {
    setSelectedDepartmentDetail(department);
    setOpenDetail(true);
  };
  useEffect(() => {
    fetchDepartments(searchFilters);
  }, [page, pageSize]);

  const handleExport = async (): Promise<void> => {
    try {
      setExportLoading(true);

      const response = await departmentApi.exportExcel({
        query: searchFilters.name || undefined,
        status: searchFilters.status || undefined,
      });

      // Tạo URL tải file
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;

      // Tạo filename
      const filename = `danh-sach-phong-ban-${
        new Date().toISOString().split("T")[0]
      }.xlsx`;

      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      alert("Xuất file Excel thành công!");
    } catch (error) {
      console.error("Lỗi xuất file:", error);
      alert("Lỗi khi xuất file. Vui lòng thử lại!");
    } finally {
      setExportLoading(false);
    }
  };

  // 🟪 Xử lý nhập file Excel - SỬA API CALL
  const handleImport = async (
    event: React.ChangeEvent<HTMLInputElement>
  ): Promise<void> => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Kiểm tra định dạng file
    if (!file.name.endsWith(".xlsx") && !file.name.endsWith(".xls")) {
      alert("Vui lòng chọn file Excel (.xlsx hoặc .xls)");
      return;
    }

    try {
      setImportLoading(true);

      const formData = new FormData();
      formData.append("file", file);

      // 🟪 SỬA: Gọi API import đúng structure
      const response = await departmentApi.importExcel(formData);

      if (response.data.success) {
        const resultData = response.data.data;
        alert(
          `Nhập file thành công!\n${resultData.success} bản ghi mới\n${resultData.updated} bản ghi cập nhật`
        );

        // Hiển thị lỗi chi tiết nếu có
        if (resultData.errors && resultData.errors.length > 0) {
          console.error("Chi tiết lỗi:", resultData.errors);
          alert(
            `Có ${resultData.errors.length} lỗi xảy ra. Vui lòng kiểm tra console.`
          );
        }

        // Refresh data nếu có bản ghi mới
        if (resultData.success > 0 || resultData.updated > 0) {
          fetchDepartments(searchFilters);
        }
      } else {
        alert("Nhập file thất bại: " + response.data.message);
      }
    } catch (error: any) {
      console.error("Lỗi nhập file:", error);
      const errorMessage = error.response?.data?.message || "Lỗi khi nhập file";
      alert(`Lỗi: ${errorMessage}`);
    } finally {
      setImportLoading(false);
      // Reset input file
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  // 🟪 Download template - SỬA API CALL
  const handleDownloadTemplate = async (): Promise<void> => {
    try {
      const response = await departmentApi.downloadTemplate();

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "template-phong-ban.xlsx");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      alert("Tải template thành công!");
    } catch (error) {
      console.error("Lỗi tải template:", error);
      alert("Lỗi khi tải template. Vui lòng thử lại!");
    }
  };

  // 🟪 Trigger chọn file
  const handleImportClick = (): void => {
    fileInputRef.current?.click();
  };

  const handleSearch = async (): Promise<void> => {
    setSearchLoading(true);
    setPage(1);
    await fetchDepartments(searchFilters);
    setSearchLoading(false);
  };

  const handleFilterChange = (newFilters: Record<string, any>): void => {
    setSearchFilters(newFilters as SearchFilters);
  };

  // ============================
  // Sorting
  // ============================
  const sortedData = useMemo((): Department[] => {
    let list = [...data];
    if (sortColumn) {
      list.sort((a, b) => {
        const isAsc = sortDirection === "asc";
        const aValue = a[sortColumn as keyof Department];
        const bValue = b[sortColumn as keyof Department];

        if (aValue! < bValue!) return isAsc ? -1 : 1;
        if (aValue! > bValue!) return isAsc ? 1 : -1;
        return 0;
      });
    }
    return list;
  }, [data, sortColumn, sortDirection]);

  const handleSort = (columnId: string): void => {
    if (sortColumn === columnId) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(columnId);
      setSortDirection("asc");
    }
  };

  // ============================
  // CRUD actions - ĐÃ SỬA API CALLS
  // ============================
  const handleEdit = (row: Department): void => {
    setSelectedDept(row);
    setOpenUpdate(true);
  };

  const handleDelete = async (row: Department): Promise<void> => {
    if (window.confirm(`Bạn có chắc muốn xóa phòng ban "${row.name}"?`)) {
      try {
        // 🟪 SỬA: Gọi API delete đúng structure
        await departmentApi.delete(row.id);
        alert("Xóa thành công!");
        fetchDepartments(searchFilters);
      } catch (error) {
        console.error("Lỗi khi xoá phòng ban:", error);
        alert("Không thể xoá phòng ban. Vui lòng thử lại!");
      }
    }
  };

  // Xử lý xóa nhiều - SỬA API CALL
  const handleDeleteMultiple = async (): Promise<void> => {
    if (selectedRows.length === 0) {
      alert("Vui lòng chọn ít nhất một phòng ban để xóa");
      return;
    }

    if (
      window.confirm(`Bạn có chắc muốn xóa ${selectedRows.length} phòng ban?`)
    ) {
      try {
        await Promise.all(selectedRows.map((id) => departmentApi.delete(id)));
        alert(`Đã xóa ${selectedRows.length} phòng ban thành công!`);
        setSelectedRows([]);
        fetchDepartments(searchFilters);
      } catch (error) {
        console.error("Lỗi khi xoá nhiều phòng ban:", error);
        alert("Không thể xoá phòng ban. Vui lòng thử lại!");
      }
    }
  };

  // 🟪 THÊM: Xử lý tạo phòng ban mới
  const handleCreateDepartment = async (departmentData: any) => {
    try {
      await departmentApi.create(departmentData);
      alert("Tạo phòng ban thành công!");
      setOpenAdd(false);
      fetchDepartments(searchFilters);
    } catch (error: any) {
      console.error("Lỗi tạo phòng ban:", error);
      alert(
        `Lỗi: ${error.response?.data?.message || "Không thể tạo phòng ban"}`
      );
    }
  };

  // 🟪 THÊM: Xử lý cập nhật phòng ban
  const handleUpdateDepartment = async (id: number, departmentData: any) => {
    try {
      await departmentApi.update(id, departmentData);
      alert("Cập nhật phòng ban thành công!");
      setOpenUpdate(false);
      fetchDepartments(searchFilters);
    } catch (error: any) {
      console.error("Lỗi cập nhật phòng ban:", error);
      alert(
        `Lỗi: ${
          error.response?.data?.message || "Không thể cập nhật phòng ban"
        }`
      );
    }
  };

  // 🟪 CẬP NHẬT: Xử lý thay đổi trang
  const handlePageChange = (newPage: number, newPageSize?: number): void => {
    setPage(newPage);
    if (newPageSize && newPageSize !== pageSize) {
      setPageSize(newPageSize);
    }
  };

  // 🟪 CẬP NHẬT: Xử lý thay đổi page size
  const handleShowSizeChange = (current: number, size: number) => {
    setPageSize(size);
    setPage(1); // Reset về trang đầu khi thay đổi page size
  };

  // ============================
  // Toolbar actions
  // ============================
  const toolbarActions: React.ReactNode = (
    <>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleImport}
        accept=".xlsx, .xls"
        style={{ display: "none" }}
      />

      <Button
        variant="outlined"
        startIcon={<Upload />}
        size="medium"
        onClick={handleImportClick}
        disabled={importLoading}
      >
        {importLoading ? "Đang nhập..." : "Nhập file"}
      </Button>

      <Button
        variant="outlined"
        startIcon={<Download />}
        size="medium"
        onClick={handleExport}
        disabled={exportLoading}
      >
        {exportLoading ? "Đang xuất..." : "Xuất file"}
      </Button>

      <Button
        variant="outlined"
        startIcon={<Download />}
        size="medium"
        onClick={handleDownloadTemplate}
      >
        Template
      </Button>

      {selectedRows.length > 0 && (
        <Button
          variant="outlined"
          startIcon={<Delete />}
          size="medium"
          color="error"
          onClick={handleDeleteMultiple}
        >
          Xóa ({selectedRows.length})
        </Button>
      )}

      <Button
        variant="contained"
        startIcon={<Add />}
        size="medium"
        onClick={() => setOpenAdd(true)}
      >
        Thêm phòng ban
      </Button>
    </>
  );

  return (
    <Box className="department-container">
      <DepartmentToolbar actions={toolbarActions} />

      <DepartmentSearchFilter
        filters={searchFilters}
        onFilterChange={handleFilterChange}
        onSearch={handleSearch}
        loading={searchLoading}
        managers={managers}
        statuses={statuses}
      />

      <Box className="department-layout">
        {/* TABLE VIEW */}
        {view === "list" && (
          <DepartmentTable
            columns={columns}
            data={sortedData}
            sortColumn={sortColumn || undefined}
            sortDirection={sortDirection}
            onSort={handleSort}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onViewDetail={handleViewDetail}
            selectedDepartments={selectedRows}
            onSelectedDepartmentsChange={setSelectedRows}
          />
        )}

        {/* CARD VIEW */}
        {view === "module" && (
          <Box className="department-grid-view">
            {sortedData.length > 0 ? (
              sortedData.map((dept, i) => (
                <Card key={dept.id || i} className="department-card">
                  <CardContent className="department-card-content">
                    <Typography className="department-name">
                      {dept.name}
                    </Typography>
                    <Typography className="department-code">
                      Mã: {dept.code || "N/A"}
                    </Typography>
                    <Typography className="department-manager">
                      Trưởng phòng: {dept.managerName}
                    </Typography>
                    <Typography className="department-employee-count">
                      Số nhân viên: {dept.employeeCount}
                    </Typography>
                    <Typography
                      className={`status-badge ${
                        dept.statusText === "Đang hoạt động"
                          ? "status-active"
                          : "status-inactive"
                      }`}
                    >
                      {dept.statusText}
                    </Typography>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Typography>Không có dữ liệu</Typography>
            )}
          </Box>
        )}

        <Box className="department-pagination">
          <EnhancedPagination
            current={page}
            pageSize={pageSize}
            total={total}
            onPageChange={handlePageChange}
            onShowSizeChange={handleShowSizeChange}
            disabled={searchLoading}
          />
        </Box>
      </Box>

      <DepartmentAddModal
        open={openAdd}
        setOpen={setOpenAdd}
        onReload={() => fetchDepartments(searchFilters)}
        onSubmit={handleCreateDepartment}
      />
      <DepartmentDetailModal
        open={openDetail}
        setOpen={setOpenDetail}
        department={selectedDepartmentDetail}
      />
      <DepartmentUpdateModal
        open={openUpdate}
        setOpen={setOpenUpdate}
        onReload={() => fetchDepartments(searchFilters)}
        department={selectedDept}
        onSubmit={handleUpdateDepartment}
      />
    </Box>
  );
}

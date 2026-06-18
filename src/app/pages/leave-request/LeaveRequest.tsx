// src/pages/leave/LeaveRequestPage.tsx
import React, { useMemo, useState, useEffect, useRef } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Alert,
  CircularProgress,
  Snackbar,
} from "@mui/material";
import { Add, Delete, Download, Upload } from "@mui/icons-material";
import LeaveToolbar from "./components/LeaveToolbar";
import LeaveSearchFilter from "./components/LeaveSearchFilter";
import LeaveCreateModal from "./components/leave-create-modal";
import LeaveDetailModal from "./components/leave-detail";
import LeaveTypeList from "./components/leaveTypeList";
import LeaveTable from "./components/LeaveTable";
import EnhancedPagination from "../../components/EnhancedPagination";
import {
  leaveApi,
  type LeaveRequest,
  type LeaveType,
  handleExportExcel,
  handleDownloadTemplate,
  handleImportExcel,
} from "../../../api/leaveApi";
import "./LeaveRequestPage.css";

// Define types
interface MappedLeave {
  id: string;
  employeeName: string;
  leaveTypeName: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: string;
  createdAt: string;
  employeeCode?: string;
  department?: string;
}

interface SearchFilters {
  employeeName: string;
  departmentName: string;
  status: string;
  startDate?: string;
  endDate?: string;
}

interface ImportResult {
  success: boolean;
  data?: {
    total: number;
    success: number;
    failed: number;
    errors: Array<{
      row: number;
      error: string;
    }>;
  };
  error?: string;
}

export default function LeaveRequestPage() {
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [view, setView] = useState<"list" | "module">("list");
  const [open, setOpen] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [leaveData, setLeaveData] = useState<MappedLeave[]>([]);
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [detailOpen, setDetailOpen] = useState<boolean>(false);
  const [selectedLeave, setSelectedLeave] = useState<LeaveRequest | null>(null);
  const [selectedLeaveTypeId, setSelectedLeaveTypeId] = useState<number | null>(
    null
  );
  const [searchFilters, setSearchFilters] = useState<SearchFilters>({
    employeeName: "",
    departmentName: "",
    status: "",
    startDate: "",
    endDate: "",
  });
  const [searchLoading, setSearchLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error" | "info";
  }>({
    open: false,
    message: "",
    severity: "info",
  });
  const [importLoading, setImportLoading] = useState<boolean>(false);
  const [exportLoading, setExportLoading] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const statuses: string[] = ["Chờ duyệt", "Đã duyệt", "Từ chối"];

  // Lấy danh sách departments từ leaveData
  const departments = useMemo(() => {
    const deptSet = new Set<string>();
    leaveData.forEach((leave) => {
      if (leave.department) {
        deptSet.add(leave.department);
      }
    });
    return Array.from(deptSet).sort();
  }, [leaveData]);

  // Lấy danh sách employees từ leaveData
  const employees = useMemo(() => {
    const empSet = new Set<string>();
    leaveData.forEach((leave) => {
      if (leave.employeeName) {
        empSet.add(leave.employeeName);
      }
    });
    return Array.from(empSet).sort();
  }, [leaveData]);

  // Hiển thị snackbar thông báo
  const showSnackbar = (
    message: string,
    severity: "success" | "error" | "info" = "info"
  ) => {
    setSnackbar({ open: true, message, severity });
  };

  // Xử lý phê duyệt từ table
  const handleApproveLeaveFromTable = async (
    row: MappedLeave
  ): Promise<void> => {
    if (
      window.confirm(
        `Bạn có chắc muốn phê duyệt đơn nghỉ phép của ${row.employeeName}?`
      )
    ) {
      try {
        const response = await leaveApi.approve(parseInt(row.id));
        if (response.data.success) {
          showSnackbar("Phê duyệt đơn nghỉ phép thành công!", "success");
          fetchLeaves(page, pageSize, searchFilters);
        } else {
          setError(response.data.errorMessage || "Lỗi khi phê duyệt đơn nghỉ");
        }
      } catch (error) {
        console.error("Lỗi khi phê duyệt đơn nghỉ:", error);
        setError("Lỗi khi phê duyệt đơn nghỉ");
      }
    }
  };

  // Xử lý từ chối từ table
  const handleRejectLeaveFromTable = async (
    row: MappedLeave
  ): Promise<void> => {
    const reason = window.prompt(
      `Nhập lý do từ chối đơn nghỉ phép của ${row.employeeName}:`
    );
    if (reason !== null) {
      try {
        const response = await leaveApi.reject(parseInt(row.id), reason);
        if (response.data.success) {
          showSnackbar("Từ chối đơn nghỉ phép thành công!", "success");
          fetchLeaves(page, pageSize, searchFilters);
        } else {
          setError(response.data.errorMessage || "Lỗi khi từ chối đơn nghỉ");
        }
      } catch (error) {
        console.error("Lỗi khi từ chối đơn nghỉ:", error);
        setError("Lỗi khi từ chối đơn nghỉ");
      }
    }
  };

  const handleExport = async (): Promise<void> => {
    setExportLoading(true);
    try {
      const exportFilters: any = {
        employeeName: searchFilters.employeeName,
        departmentName: searchFilters.departmentName,
        status: searchFilters.status
          ? searchFilters.status === "Chờ duyệt"
            ? "pending"
            : searchFilters.status === "Đã duyệt"
            ? "approved"
            : searchFilters.status === "Từ chối"
            ? "rejected"
            : searchFilters.status
          : undefined,
        startDate: searchFilters.startDate,
        endDate: searchFilters.endDate,
        leaveTypeId: selectedLeaveTypeId || undefined,
      };

      console.log("Export filters:", exportFilters);

      const result = await handleExportExcel(exportFilters);

      if (result.success) {
        showSnackbar(
          `Xuất file Excel thành công: ${result.fileName}`,
          "success"
        );
      } else {
        showSnackbar(`Lỗi khi xuất file: ${result.error}`, "error");
      }
    } catch (error) {
      console.error("Lỗi khi export:", error);
      showSnackbar("Lỗi khi xuất file Excel", "error");
    } finally {
      setExportLoading(false);
    }
  };

  // Xử lý download template
  const handleDownloadTemplateClick = async (): Promise<void> => {
    try {
      const result = await handleDownloadTemplate();
      if (result.success) {
        showSnackbar(`Tải template thành công: ${result.fileName}`, "success");
      } else {
        showSnackbar(`Lỗi khi tải template: ${result.error}`, "error");
      }
    } catch (error) {
      console.error("Lỗi khi download template:", error);
      showSnackbar("Lỗi khi tải template", "error");
    }
  };

  // Xử lý import Excel
  const handleImport = async (file: File): Promise<void> => {
    setImportLoading(true);
    try {
      const result: ImportResult = await handleImportExcel(file);

      if (result.success && result.data) {
        const { total, success, failed, errors } = result.data;
        showSnackbar(
          `Import thành công: ${success}/${total} bản ghi. ${
            failed > 0 ? `${failed} lỗi.` : ""
          }`,
          failed > 0 ? "error" : "success"
        );

        // Hiển thị chi tiết lỗi nếu có
        if (errors.length > 0) {
          const errorDetails = errors
            .map((e) => `Dòng ${e.row}: ${e.error}`)
            .join("\n");
          alert(`Chi tiết lỗi:\n${errorDetails}`);
        }

        // Refresh data sau khi import thành công
        if (success > 0) {
          fetchLeaves(page, pageSize, searchFilters);
        }
      } else {
        showSnackbar(result.error || "Lỗi khi import file", "error");
      }
    } catch (error) {
      console.error("Lỗi khi import:", error);
      showSnackbar("Lỗi khi import file Excel", "error");
    } finally {
      setImportLoading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  // Xử lý chọn file import
  const handleFileSelect = (
    event: React.ChangeEvent<HTMLInputElement>
  ): void => {
    const file = event.target.files?.[0];
    if (file) {
      // Kiểm tra định dạng file
      const validExtensions = [".xlsx", ".xls", ".csv"];
      const fileExtension = "." + file.name.split(".").pop()?.toLowerCase();

      if (!validExtensions.includes(fileExtension)) {
        showSnackbar(
          "Chỉ chấp nhận file Excel (.xlsx, .xls) hoặc CSV",
          "error"
        );
        return;
      }

      // Kiểm tra kích thước file (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        showSnackbar("Kích thước file không được vượt quá 10MB", "error");
        return;
      }

      if (window.confirm(`Bạn có chắc muốn import file "${file.name}"?`)) {
        handleImport(file);
      }
    }
  };

  // Kích hoạt file input
  const handleImportClick = (): void => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // Map API data to table format
  const mapLeaveData = (data: LeaveRequest[]): MappedLeave[] => {
    console.log("data map api:", data);
    return data.map((leave) => ({
      id: leave.id.toString(),
      employeeName: leave.leaveEmployee?.fullName || "",
      employeeCode: leave.leaveEmployee?.employeeCode,
      leaveTypeName: leave.leaveType?.name || "",
      startDate: leave.startDate,
      endDate: leave.endDate,
      reason: leave.reason || "Không có lý do",
      status:
        leave.status === "pending"
          ? "Chờ duyệt"
          : leave.status === "approved"
          ? "Đã duyệt"
          : leave.status === "rejected"
          ? "Từ chối"
          : "Đã hủy",
      createdAt: leave.createdAt || "",
      department:
        leave.leaveEmployee?.employeeDepartment?.name || "Chưa cập nhật",
    }));
  };

  // Fetch leave types
  const fetchLeaveTypes = async (): Promise<void> => {
    try {
      const response = await leaveApi.getLeaveTypes();
      if (response.data.success) {
        setLeaveTypes(response.data.data);
      }
    } catch (error) {
      console.error("Lỗi tải loại nghỉ phép:", error);
      setError("Lỗi khi tải loại nghỉ phép");
    }
  };

  // Fetch leaves with proper API call
  const fetchLeaves = async (
    page: number,
    size: number,
    filters: Partial<SearchFilters> = {}
  ): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      // Build API filter object
      const apiFilters: any = {
        page,
        pageSize: size,
      };

      // Add search filters
      if (filters.employeeName && filters.employeeName.trim()) {
        apiFilters.employeeName = filters.employeeName.trim();
      }
      if (filters.departmentName && filters.departmentName.trim()) {
        apiFilters.departmentName = filters.departmentName.trim();
      }
      if (filters.status && filters.status.trim()) {
        const statusMap: { [key: string]: string } = {
          "Chờ duyệt": "pending",
          "Đã duyệt": "approved",
          "Từ chối": "rejected",
        };
        apiFilters.status = statusMap[filters.status] || filters.status;
      }
      if (filters.startDate && filters.startDate.trim()) {
        apiFilters.startDate = filters.startDate;
      }
      if (filters.endDate && filters.endDate.trim()) {
        apiFilters.endDate = filters.endDate;
      }

      // Add leave type filter if selected
      if (selectedLeaveTypeId) {
        apiFilters.leaveTypeId = selectedLeaveTypeId;
      }

      console.log("Fetching leaves with filters:", apiFilters);

      const response = await leaveApi.getByFilter(apiFilters);

      if (response.data.success) {
        const rawData = response.data.data.data || [];
        const total = response.data.totalItems || rawData.length;

        const mappedData = mapLeaveData(rawData);
        setLeaveData(mappedData);
        setTotalItems(total);
        setSelectedRows([]); // Reset selection khi data thay đổi
      } else {
        setError(response.data.errorMessage || "Lỗi khi tải dữ liệu");
        setLeaveData([]);
        setTotalItems(0);
        setSelectedRows([]);
      }
    } catch (error: any) {
      console.error("Lỗi khi tải danh sách đơn nghỉ:", error);
      setError(
        error.response?.data?.errorMessage || "Lỗi kết nối khi tải dữ liệu"
      );
      setLeaveData([]);
      setTotalItems(0);
      setSelectedRows([]);
    } finally {
      setLoading(false);
    }
  };

  // Load initial data
  useEffect(() => {
    const loadData = async () => {
      await fetchLeaveTypes();
    };
    loadData();
  }, []);

  // Fetch leaves when page, pageSize, searchFilters or selectedLeaveTypeId changes
  useEffect(() => {
    if (leaveTypes.length > 0) {
      fetchLeaves(page, pageSize, searchFilters);
    }
  }, [page, pageSize, selectedLeaveTypeId, leaveTypes.length]);

  const handleSearch = async (): Promise<void> => {
    setSearchLoading(true);
    setPage(1);
    await fetchLeaves(1, pageSize, searchFilters);
    setSearchLoading(false);
  };

  const handleFilterChange = (newFilters: Record<string, any>): void => {
    setSearchFilters(newFilters as SearchFilters);
  };

  // 🟪 CẬP NHẬT: Xử lý thay đổi trang với EnhancedPagination
  const handlePageChange = (newPage: number, newPageSize?: number): void => {
    setPage(newPage);
    if (newPageSize && newPageSize !== pageSize) {
      setPageSize(newPageSize);
      setPage(1); // Reset về trang đầu khi thay đổi page size
    }
  };

  // 🟪 CẬP NHẬT: Xử lý thay đổi page size
  const handleShowSizeChange = (current: number, size: number) => {
    setPageSize(size);
    setPage(1); // Reset về trang đầu khi thay đổi page size
  };

  const handleSort = (columnId: string): void => {
    if (sortColumn === columnId) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(columnId);
      setSortDirection("asc");
    }
  };

  const handleViewDetail = async (row: MappedLeave): Promise<void> => {
    try {
      const response = await leaveApi.getById(parseInt(row.id));
      if (response.data.success) {
        setSelectedLeave(response.data.data);
        setDetailOpen(true);
      } else {
        setError("Không thể tải chi tiết đơn nghỉ");
      }
    } catch (error) {
      console.error("Lỗi khi tải chi tiết đơn nghỉ:", error);
      setError("Lỗi khi tải chi tiết đơn nghỉ");
    }
  };

  const handleEditLeave = (row: MappedLeave): void => {
    // TODO: Triển khai logic sửa đơn nghỉ
    console.log("Sửa đơn nghỉ:", row);
    alert(`Chức năng sửa đơn nghỉ ${row.id} sẽ được triển khai sau`);
  };

  // Xử lý xóa đơn nghỉ
  const handleDeleteLeave = (row: MappedLeave): void => {
    if (
      window.confirm(
        `Bạn có chắc muốn xóa đơn nghỉ phép của ${row.employeeName}?`
      )
    ) {
      leaveApi
        .delete(parseInt(row.id))
        .then(() => {
          showSnackbar("Xóa đơn nghỉ phép thành công!", "success");
          fetchLeaves(page, pageSize, searchFilters);
        })
        .catch((error) => {
          console.error("Lỗi khi xóa đơn nghỉ:", error);
          showSnackbar(
            "Không thể xóa đơn nghỉ phép. Vui lòng thử lại!",
            "error"
          );
        });
    }
  };
  const handleExportSelected = async (): Promise<void> => {
    if (selectedRows.length === 0) {
      showSnackbar("Vui lòng chọn ít nhất một đơn nghỉ phép để xuất", "info");
      return;
    }

    setExportLoading(true);
    try {
      const exportFilters: any = {
        selectedIds: selectedRows.map((id) => parseInt(id)),
      };

      console.log("Export selected filters:", exportFilters);

      const result = await handleExportExcel(exportFilters);

      if (result.success) {
        showSnackbar(
          `Xuất ${selectedRows.length} đơn nghỉ phép thành công: ${result.fileName}`,
          "success"
        );
      } else {
        showSnackbar(`Lỗi khi xuất file: ${result.error}`, "error");
      }
    } catch (error) {
      console.error("Lỗi khi export selected:", error);
      showSnackbar("Lỗi khi xuất file Excel", "error");
    } finally {
      setExportLoading(false);
    }
  };
  const handleRowClick = async (row: MappedLeave): Promise<void> => {
    try {
      const response = await leaveApi.getById(parseInt(row.id));
      if (response.data.success) {
        setSelectedLeave(response.data.data);
        setDetailOpen(true);
      } else {
        setError("Không thể tải chi tiết đơn nghỉ");
      }
    } catch (error) {
      console.error("Lỗi khi tải chi tiết đơn nghỉ:", error);
      setError("Lỗi khi tải chi tiết đơn nghỉ");
    }
  };

  const handleCreateSuccess = () => {
    showSnackbar("Tạo đơn nghỉ phép thành công!", "success");
    fetchLeaves(page, pageSize, searchFilters);
  };

  const handleApproveLeave = async (leaveId: number) => {
    try {
      const response = await leaveApi.approve(leaveId);
      if (response.data.success) {
        showSnackbar("Phê duyệt đơn nghỉ phép thành công!", "success");
        fetchLeaves(page, pageSize, searchFilters);
        setDetailOpen(false);
      } else {
        setError(response.data.errorMessage || "Lỗi khi phê duyệt đơn nghỉ");
      }
    } catch (error) {
      console.error("Lỗi khi phê duyệt đơn nghỉ:", error);
      setError("Lỗi khi phê duyệt đơn nghỉ");
    }
  };

  const handleRejectLeave = async (leaveId: number, reason?: string) => {
    try {
      const response = await leaveApi.reject(leaveId, reason);
      if (response.data.success) {
        showSnackbar("Từ chối đơn nghỉ phép thành công!", "success");
        fetchLeaves(page, pageSize, searchFilters);
        setDetailOpen(false);
      } else {
        setError(response.data.errorMessage || "Lỗi khi từ chối đơn nghỉ");
      }
    } catch (error) {
      console.error("Lỗi khi từ chối đơn nghỉ:", error);
      setError("Lỗi khi từ chối đơn nghỉ");
    }
  };

  // Xử lý xóa nhiều đơn nghỉ
  const handleDeleteMultiple = async (): Promise<void> => {
    if (selectedRows.length === 0) {
      showSnackbar("Vui lòng chọn ít nhất một đơn nghỉ phép để xóa", "error");
      return;
    }

    if (
      window.confirm(
        `Bạn có chắc muốn xóa ${selectedRows.length} đơn nghỉ phép?`
      )
    ) {
      try {
        await Promise.all(
          selectedRows.map((id) => leaveApi.delete(parseInt(id)))
        );
        showSnackbar(
          `Đã xóa ${selectedRows.length} đơn nghỉ phép thành công!`,
          "success"
        );
        setSelectedRows([]);
        fetchLeaves(page, pageSize, searchFilters);
      } catch (error) {
        console.error("Lỗi khi xoá nhiều đơn nghỉ phép:", error);
        showSnackbar("Không thể xoá đơn nghỉ phép. Vui lòng thử lại!", "error");
      }
    }
  };

  // Toolbar actions
  const toolbarActions: React.ReactNode = (
    <>
      {/* File input ẩn cho import */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        accept=".xlsx,.xls,.csv"
        style={{ display: "none" }}
      />

      <Button
        variant="outlined"
        startIcon={<Upload />}
        size="medium"
        onClick={handleImportClick}
        disabled={importLoading}
      >
        {importLoading ? <CircularProgress size={20} /> : "Nhập file"}
      </Button>

      <Button
        variant="outlined"
        startIcon={<Download />}
        size="medium"
        onClick={handleDownloadTemplateClick}
      >
        Template
      </Button>

      {/* Export tất cả */}
      <Button
        variant="outlined"
        startIcon={<Download />}
        size="medium"
        onClick={handleExport}
        disabled={exportLoading}
      >
        {exportLoading ? <CircularProgress size={20} /> : "Xuất file"}
      </Button>

      {/* Export các mục đã chọn */}
      {selectedRows.length > 0 && (
        <Button
          variant="contained"
          startIcon={<Download />}
          size="medium"
          color="primary"
          onClick={handleExportSelected}
          disabled={exportLoading}
        >
          Xuất đã chọn ({selectedRows.length})
        </Button>
      )}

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
        onClick={() => setOpen(true)}
      >
        Tạo đơn nghỉ phép
      </Button>
    </>
  );

  if (loading && page === 1 && leaveData.length === 0) {
    return (
      <Box className="leave-container">
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          height="50vh"
        >
          <CircularProgress />
          <Typography sx={{ ml: 2 }}>Đang tải dữ liệu...</Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box className="leave-container">
      {/* Toolbar */}
      <LeaveToolbar actions={toolbarActions} />

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Search Filter */}
      <LeaveSearchFilter
        filters={searchFilters}
        onFilterChange={handleFilterChange}
        onSearch={handleSearch}
        loading={searchLoading}
        employees={employees}
        departments={departments}
        statuses={statuses}
      />

      {/* Main Content */}
      <Box className="leave-content">
        <LeaveTypeList
          selectedLeaveTypeId={selectedLeaveTypeId}
          onSelect={(id) => setSelectedLeaveTypeId(id)}
          leaveTypes={leaveTypes}
        />

        <Box className="leave-main">
          <Box className="leave-layout">
            {view === "list" && (
              <>
                <LeaveTable
                  data={leaveData}
                  page={page}
                  pageSize={pageSize}
                  total={totalItems}
                  loading={loading}
                  sortColumn={sortColumn || undefined}
                  sortDirection={sortDirection}
                  onSort={handleSort}
                  selectedRows={selectedRows}
                  onSelectedRowsChange={setSelectedRows}
                  onView={handleViewDetail}
                  onEdit={handleEditLeave}
                  onDelete={handleDeleteLeave}
                  onApprove={handleApproveLeaveFromTable}
                  onReject={handleRejectLeaveFromTable}
                />
                {/* 🟪 Thêm EnhancedPagination */}
                {leaveData.length > 0 && (
                  <Box
                    className="leave-pagination"
                    sx={{ mt: 2, display: "flex", justifyContent: "center" }}
                  >
                    <EnhancedPagination
                      current={page}
                      pageSize={pageSize}
                      total={totalItems}
                      onPageChange={handlePageChange}
                      onShowSizeChange={handleShowSizeChange}
                      disabled={loading || searchLoading}
                    />
                  </Box>
                )}
              </>
            )}
          </Box>
        </Box>
      </Box>

      {/* Modals */}
      <LeaveCreateModal
        open={open}
        setOpen={setOpen}
        onSuccess={handleCreateSuccess}
        leaveTypes={leaveTypes}
      />

      <LeaveDetailModal
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        leave={selectedLeave}
        onApprove={handleApproveLeave}
        onReject={handleRejectLeave}
      />

      {/* Snackbar thông báo */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
      />
    </Box>
  );
}

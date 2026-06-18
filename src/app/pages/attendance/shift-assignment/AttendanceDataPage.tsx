import { useEffect, useState, useCallback } from "react";
import {
  Box,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Typography,
  Card,
  CardContent,
} from "@mui/material";
import {
  Add,
  Person,
  Schedule,
  Download,
  Upload,
  Delete,
  Description,
  Assignment,
  CheckCircle,
  Cancel,
  AccessTime,
} from "@mui/icons-material";

import "./AttendanceDataPage.css";

import AttendanceDataToolbar from "./components/AttendanceDataToolbar";
import AttendanceDataTable from "./components/AttendanceDataTable";
import EnhancedPagination from "../../../components/EnhancedPagination";
import AttendanceDataSearchFilter from "./components/AttendanceDataSearchFilter";
import type { AttendanceRecord } from "../../../../types/attendanceTypes";
import attendanceLogApi from "../../../../api/attendanceLogApi";
import attendanceDataApi from "../../../../api/attendanceApi";
import { useAuth } from "../../../contexts/AuthContext";

export interface AttendanceSummary {
  total: number;
  present: number;
  absent: number;
  late: number;
  earlyLeave: number;
}

interface ApiAttendanceRecord {
  id: number;
  employee_id: number;
  date: string;
  work_shift_id: number | null;
  expected_hours: string;
  actual_hours: string;
  checkin_time: string | null;
  checkout_time: string | null;
  late_minutes: number;
  early_minutes: number;
  overtime_hours: string;
  status: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
  employeeName: string;
  employeeCode: string;
  departmentName: string;
  positionName: string;
  shiftName: string | null;
}

export default function AttendanceDataPage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [filtered, setFiltered] = useState<AttendanceRecord[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  const { employee } = useAuth();
  const [filters, setFilters] = useState<Record<string, any>>({
    employeeName: "",
    department: "all",
    status: "all",
    dateRange: "all",
  });

  const [openDialog, setOpenDialog] = useState(false);
  const [editing, setEditing] = useState<
    (AttendanceRecordPayload & { id?: number }) | null
  >(null);
  const [alert, setAlert] = useState<{
    type: "success" | "error";
    msg: string;
  } | null>(null);

  /* ---------- CONSTANTS ---------- */
  const attendanceStatuses = [
    {
      value: "present",
      label: "Có mặt",
      color: "#10b981",
      icon: <CheckCircle />,
    },
    { value: "absent", label: "Vắng mặt", color: "#ef4444", icon: <Cancel /> },
    { value: "late", label: "Đi muộn", color: "#f59e0b", icon: <AccessTime /> },
    {
      value: "early_leave",
      label: "Về sớm",
      color: "#8b5cf6",
      icon: <AccessTime />,
    },
    {
      value: "half_day",
      label: "Nửa ngày",
      color: "#3b82f6",
      icon: <Schedule />,
    },
  ];

  /* ---------- HELPERS ---------- */
  const getStatusInfo = (status: string) =>
    attendanceStatuses.find((s) => s.value === status) ?? attendanceStatuses[0];

  const showAlert = (type: "success" | "error", msg: string) => {
    setAlert({ type, msg });
    setTimeout(() => setAlert(null), 3000);
  };

  // CẬP NHẬT: Format time từ API (đã là ISO string)
  const formatTime = (timeString: string | null) => {
    if (!timeString) return "--:--";
    try {
      return new Date(timeString).toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "--:--";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("vi-VN");
  };

  // CẬP NHẬT: Map API response sang frontend interface
  const mapApiToFrontend = (
    apiRecord: ApiAttendanceRecord
  ): AttendanceRecord => {
    return {
      id: apiRecord.id,
      employeeId: apiRecord.employee_id,
      workDate: apiRecord.date,
      checkIn: apiRecord.checkin_time,
      checkOut: apiRecord.checkout_time,
      status: apiRecord.status,
      notes: apiRecord.notes || "",
      actualHours: parseFloat(apiRecord.actual_hours) || 0,
      expectedHours: parseFloat(apiRecord.expected_hours) || 0,
      overtimeHours: parseFloat(apiRecord.overtime_hours) || 0,
      lateMinutes: apiRecord.late_minutes || 0,
      earlyMinutes: apiRecord.early_minutes || 0,

      // Map employee data từ API
      employee: {
        id: apiRecord.employee_id,
        fullName: apiRecord.employeeName,
        employeeCode: apiRecord.employeeCode,
        department: {
          name: apiRecord.departmentName,
        },
        position: apiRecord.positionName,
      },

      workShift: apiRecord.shiftName
        ? {
            id: apiRecord.work_shift_id || 0,
            name: apiRecord.shiftName,
          }
        : undefined,
    };
  };

  // Extract employees and departments from records data
  const extractEmployeesAndDepartments = (recordsData: AttendanceRecord[]) => {
    const employeeSet = new Set();
    const departmentSet = new Set<string>();
    const employeesList: any[] = [];

    if (!recordsData || !Array.isArray(recordsData)) {
      return {
        employeesList: [],
        departmentsList: [],
      };
    }

    recordsData.forEach((record) => {
      // Extract employees
      if (record.employee && !employeeSet.has(record.employee.id)) {
        employeeSet.add(record.employee.id);
        employeesList.push({
          id: record.employee.id,
          fullName: record.employee.fullName,
          employeeCode: record.employee.employeeCode,
          department: record.employee.department?.name || "Chưa xác định",
          position: record.employee.position,
        });

        // Extract departments
        if (record.employee.department?.name) {
          departmentSet.add(record.employee.department.name);
        }
      }
    });

    return {
      employeesList,
      departmentsList: Array.from(departmentSet),
    };
  };

  // Thống kê
  const stats: AttendanceSummary = {
    total: filtered.length,
    present: filtered.filter((r) => r.status === "present").length,
    absent: filtered.filter((r) => r.status === "absent").length,
    late: filtered.filter((r) => r.status === "late").length,
    earlyLeave: filtered.filter((r) => r.status === "early_leave").length,
  };

  /* ---------- API CALLS ---------- */
  const loadRecords = useCallback(
    async (
      pageNum: number = 1,
      pageSizeNum: number = 10,
      filterParams: any = {}
    ) => {
      setLoading(true);
      try {
        let response;

        if (Object.keys(filterParams).length > 0) {
          response = await attendanceLogApi.getByFilter(
            filterParams,
            pageNum,
            pageSizeNum
          );
        } else {
          response = await attendanceDataApi.getAll(pageNum, pageSizeNum);
        }

        console.log("📊 API Response:", response);

        if (response.data.success) {
          const apiData = response.data.data;
          const recordsData = apiData?.items || [];

          // CẬP NHẬT: Map API data sang frontend format
          const mappedRecords = recordsData.map(
            (apiRecord: ApiAttendanceRecord) => mapApiToFrontend(apiRecord)
          );

          setRecords(mappedRecords);
          setFiltered(mappedRecords);
          setTotal(apiData?.totalItems || mappedRecords.length);

          const { employeesList, departmentsList } =
            extractEmployeesAndDepartments(mappedRecords);
          setEmployees(employeesList);
          setDepartments(departmentsList);
          setSelectedRows([]);
        } else {
          throw new Error(response.data.errorMessage || "Lỗi khi tải dữ liệu");
        }
      } catch (error: any) {
        console.error("❌ Lỗi tải dữ liệu chấm công:", error);
        showAlert("error", error.message || "Lỗi khi tải dữ liệu");
        setRecords([]);
        setFiltered([]);
        setTotal(0);
        setSelectedRows([]);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const loadEmployees = useCallback(async () => {
    try {
      const employeesResponse = await attendanceDataApi.getEmployees();
      console.log("👥 Employees Response:", employeesResponse.data.data);

      if (employeesResponse.data.success) {
        // CẬP NHẬT: Điều chỉnh theo API response thực tế
        const employeesData =
          employeesResponse.data.data?.data ||
          employeesResponse.data.data ||
          [];
        setEmployees(employeesData);
      }
    } catch (error) {
      console.error("❌ Lỗi tải danh sách nhân viên:", error);
    }
  }, []);

  // Load initial data
  useEffect(() => {
    loadRecords(page, pageSize);
    loadEmployees();
  }, [loadRecords, loadEmployees, page, pageSize]);

  // Filter locally
  useEffect(() => {
    let result = [...records];

    if (filters.employeeName && filters.employeeName !== "all") {
      result = result.filter(
        (r) =>
          r.employee?.fullName
            ?.toLowerCase()
            .includes(filters.employeeName.toLowerCase()) ||
          r.employee?.employeeCode
            ?.toLowerCase()
            .includes(filters.employeeName.toLowerCase())
      );
    }

    if (filters.status && filters.status !== "all") {
      result = result.filter((r) => r.status === filters.status);
    }

    if (filters.department && filters.department !== "all") {
      result = result.filter(
        (r) => r.employee?.department?.name === filters.department
      );
    }

    if (filters.dateRange && filters.dateRange !== "all") {
      const today = new Date();

      switch (filters.dateRange) {
        case "today":
          result = result.filter(
            (r) => new Date(r.workDate).toDateString() === today.toDateString()
          );
          break;
        case "week":
          const startOfWeek = new Date(today);
          startOfWeek.setDate(today.getDate() - today.getDay());
          const endOfWeek = new Date(today);
          endOfWeek.setDate(today.getDate() + (6 - today.getDay()));
          result = result.filter((r) => {
            const workDate = new Date(r.workDate);
            return workDate >= startOfWeek && workDate <= endOfWeek;
          });
          break;
        case "month":
          result = result.filter((r) => {
            const workDate = new Date(r.workDate);
            return (
              workDate.getMonth() === today.getMonth() &&
              workDate.getFullYear() === today.getFullYear()
            );
          });
          break;
      }
    }

    setFiltered(result);
    setTotal(result.length);
    setPage(1);
    setSelectedRows([]);
  }, [records, filters]);

  /* ---------- IMPORT/EXPORT FUNCTIONS ---------- */
  const handleImport = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".xlsx, .xls, .xlsm";
    input.onchange = async (e: any) => {
      const file = e.target.files[0];
      if (file) {
        try {
          setLoading(true);
          const formData = new FormData();
          formData.append("file", file);

          const response = await attendanceDataApi.importFromExcel(formData);

          if (response.data.success) {
            showAlert("success", "Import dữ liệu chấm công thành công!");
            await loadRecords(page, pageSize);
          } else {
            throw new Error(response.data.errorMessage || "Import thất bại");
          }
        } catch (error: any) {
          console.error("❌ Lỗi import:", error);
          showAlert("error", error.message || "Import thất bại");
        } finally {
          setLoading(false);
        }
      }
    };
    input.click();
  };

  const handleExport = async () => {
    try {
      setLoading(true);

      const exportFilters: any = {};

      if (filters.employeeName && filters.employeeName !== "all") {
        exportFilters.employeeName = filters.employeeName;
      }

      if (filters.status && filters.status !== "all") {
        exportFilters.status = filters.status;
      }

      if (filters.department && filters.department !== "all") {
        exportFilters.department = filters.department;
      }

      if (filters.dateRange && filters.dateRange !== "all") {
        const today = new Date();
        let dateFrom, dateTo;

        switch (filters.dateRange) {
          case "today":
            dateFrom = today.toISOString().split("T")[0];
            dateTo = today.toISOString().split("T")[0];
            break;
          case "week":
            const startOfWeek = new Date(today);
            startOfWeek.setDate(today.getDate() - today.getDay());
            const endOfWeek = new Date(today);
            endOfWeek.setDate(today.getDate() + (6 - today.getDay()));
            dateFrom = startOfWeek.toISOString().split("T")[0];
            dateTo = endOfWeek.toISOString().split("T")[0];
            break;
          case "month":
            const startOfMonth = new Date(
              today.getFullYear(),
              today.getMonth(),
              1
            );
            const endOfMonth = new Date(
              today.getFullYear(),
              today.getMonth() + 1,
              0
            );
            dateFrom = startOfMonth.toISOString().split("T")[0];
            dateTo = endOfMonth.toISOString().split("T")[0];
            break;
          default:
            dateFrom = "";
            dateTo = "";
        }

        if (dateFrom) exportFilters.dateFrom = dateFrom;
        if (dateTo) exportFilters.dateTo = dateTo;
      }

      console.log("📤 Export filters:", exportFilters);

      const response = await attendanceDataApi.exportToExcel(exportFilters);

      // Tạo và tải file
      const blob = new Blob([response.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `du-lieu-cham-cong-${
        new Date().toISOString().split("T")[0]
      }.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      showAlert("success", " Xuất file thành công!");
    } catch (error: any) {
      console.error("❌ Lỗi export:", error);
      showAlert("error", error.message || "Xuất file thất bại");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      setLoading(true);
      const blob = await attendanceDataApi.downloadTemplate();

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "template-du-lieu-cham-cong.xlsx";
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      showAlert("success", " Tải template thành công!");
    } catch (error: any) {
      console.error("❌ Lỗi download template:", error);
      showAlert("error", error.message || "Tải template thất bại");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    setSearchLoading(true);

    const apiFilters: any = {};

    if (filters.employeeName && filters.employeeName !== "all") {
      apiFilters.employeeName = filters.employeeName;
    }

    if (filters.status && filters.status !== "all") {
      apiFilters.status = filters.status;
    }

    if (filters.department && filters.department !== "all") {
      apiFilters.department = filters.department;
    }

    if (filters.dateRange && filters.dateRange !== "all") {
      const today = new Date();
      let dateFrom, dateTo;

      switch (filters.dateRange) {
        case "today":
          dateFrom = today.toISOString().split("T")[0];
          dateTo = today.toISOString().split("T")[0];
          break;
        case "week":
          const startOfWeek = new Date(today);
          startOfWeek.setDate(today.getDate() - today.getDay());
          const endOfWeek = new Date(today);
          endOfWeek.setDate(today.getDate() + (6 - today.getDay()));
          dateFrom = startOfWeek.toISOString().split("T")[0];
          dateTo = endOfWeek.toISOString().split("T")[0];
          break;
        case "month":
          const startOfMonth = new Date(
            today.getFullYear(),
            today.getMonth(),
            1
          );
          const endOfMonth = new Date(
            today.getFullYear(),
            today.getMonth() + 1,
            0
          );
          dateFrom = startOfMonth.toISOString().split("T")[0];
          dateTo = endOfMonth.toISOString().split("T")[0];
          break;
        default:
          dateFrom = "";
          dateTo = "";
      }

      if (dateFrom) apiFilters.dateFrom = dateFrom;
      if (dateTo) apiFilters.dateTo = dateTo;
    }

    console.log("🔍 API Filters:", apiFilters);

    await loadRecords(1, pageSize, apiFilters);
    setSearchLoading(false);
  };

  const handleDelete = async (record: AttendanceRecord) => {
    if (
      !window.confirm(
        `Bạn có chắc muốn xóa bản ghi chấm công của "${
          record.employee?.fullName
        }" ngày ${formatDate(record.workDate)}?`
      )
    ) {
      return;
    }

    try {
      if (record.id) {
        await attendanceDataApi.delete(record.id);
        await loadRecords(page, pageSize);
        showAlert("success", " Đã xóa bản ghi chấm công thành công");
      }
    } catch (error: any) {
      console.error("❌ Lỗi xóa bản ghi chấm công:", error);
      showAlert("error", error.message || "Xóa thất bại");
    }
  };

  // Xử lý xóa nhiều
  const handleDeleteMultiple = async (): Promise<void> => {
    if (selectedRows.length === 0) {
      alert("Vui lòng chọn ít nhất một bản ghi để xóa");
      return;
    }

    if (
      window.confirm(
        `Bạn có chắc muốn xóa ${selectedRows.length} bản ghi chấm công?`
      )
    ) {
      try {
        await Promise.all(
          selectedRows.map((id) => attendanceDataApi.delete(id))
        );
        showAlert(
          "success",
          ` Đã xóa ${selectedRows.length} bản ghi chấm công thành công!`
        );
        setSelectedRows([]);
        loadRecords(page, pageSize);
      } catch (error) {
        console.error("❌ Lỗi khi xoá nhiều bản ghi:", error);
        showAlert("error", "Không thể xoá bản ghi. Vui lòng thử lại!");
      }
    }
  };

  const handleUpdateStatus = async (id: number, status: string) => {
    try {
      await attendanceDataApi.updateStatus(id, status);
      await loadRecords(page, pageSize);
      showAlert("success", " Cập nhật trạng thái thành công");
    } catch (error: any) {
      console.error("❌ Lỗi cập nhật trạng thái:", error);
      showAlert("error", error.message || "Cập nhật thất bại");
    }
  };

  const handleSave = async () => {
    if (!editing) return;

    if (!editing.employee_id || editing.employee_id === 0) {
      showAlert("error", "Vui lòng chọn nhân viên");
      return;
    }

    if (!editing.workDate) {
      showAlert("error", "Vui lòng chọn ngày làm việc");
      return;
    }

    try {
      if (editing.id) {
        await attendanceDataApi.update(editing.id, editing);
        showAlert("success", " Cập nhật bản ghi chấm công thành công");
      } else {
        await attendanceDataApi.create(editing);
        showAlert("success", " Thêm bản ghi chấm công thành công");
      }

      setOpenDialog(false);
      setEditing(null);
      await loadRecords(page, pageSize);
    } catch (error: any) {
      console.error("❌ Lỗi lưu bản ghi chấm công:", error);
      showAlert("error", error.message || "Lưu thất bại");
    }
  };

  const handleAdd = () => {
    setEditing({
      employee_id: 0,
      workDate: new Date().toISOString().split("T")[0],
      checkIn: "08:00:00",
      checkOut: "17:00:00",
      status: "present",
      notes: "",
    });
    setOpenDialog(true);
  };

  const handleEdit = (record: AttendanceRecord) => {
    setEditing({
      id: record.id,
      employeeId: record.employeeId,
      workDate: record.workDate,
      checkIn: record.checkIn,
      checkOut: record.checkOut,
      status: record.status,
      notes: record.notes,
    });
    setOpenDialog(true);
  };

  const handleEmployeeChange = (employeeId: number) => {
    if (editing) {
      setEditing({
        ...editing,
        employeeId,
      });
    }
  };

  // Xử lý selection change
  const handleSelectedRowsChange = (selected: number[]): void => {
    setSelectedRows(selected);
  };

  // Xử lý filter change
  const handleFilterChange = (newFilters: Record<string, any>) => {
    const processedFilters = Object.fromEntries(
      Object.entries(newFilters).map(([key, value]) => [
        key,
        value === "all" ? "" : value,
      ])
    );
    setFilters(processedFilters);
  };

  // 🟪 CẬP NHẬT: Xử lý thay đổi trang và kích thước trang với EnhancedPagination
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

  /* ---------- RENDER ---------- */
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <Box className="attendance-data-page">
      <AttendanceDataToolbar
        onAdd={handleAdd}
        onImport={handleImport}
        onExport={handleExport}
        onDeleteMultiple={handleDeleteMultiple}
        selectedCount={selectedRows.length}
        onDownloadTemplate={handleDownloadTemplate}
        stats={stats}
      />
      <Box sx={{ paddingLeft: 1, paddingRight: 1 }}>
        <AttendanceDataSearchFilter
          filters={filters}
          onFilterChange={handleFilterChange}
          onSearch={handleSearch}
          loading={searchLoading}
          departments={departments}
        />
      </Box>

      {/* Alert */}
      {alert && (
        <Alert
          severity={alert.type}
          sx={{ mb: 2 }}
          className="attendance-data-alert"
        >
          {alert.msg}
        </Alert>
      )}

      {/* Main Content */}
      <Box className="attendance-data-main">
        <Box className="attendance-data-layout">
          {loading ? (
            <Box className="attendance-data-loading">
              <CircularProgress />
              <Typography sx={{ mt: 2 }}>Đang tải dữ liệu...</Typography>
            </Box>
          ) : (
            <>
              <AttendanceDataTable
                data={paginated}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onUpdateStatus={handleUpdateStatus}
                getStatusInfo={getStatusInfo}
                formatTime={formatTime}
                formatDate={formatDate}
                selectedRows={selectedRows}
                onSelectedRowsChange={handleSelectedRowsChange}
                page={page}
                pageSize={pageSize}
              />

              {total > 0 && (
                <Box className="attendance-data-pagination">
                  <EnhancedPagination
                    current={page}
                    pageSize={pageSize}
                    total={total}
                    onPageChange={handlePageChange}
                    onShowSizeChange={handleShowSizeChange}
                    theme="default"
                    disabled={searchLoading}
                  />
                </Box>
              )}
            </>
          )}
        </Box>
      </Box>

      {/* Dialog Add / Edit */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="md"
        fullWidth
        className="attendance-data-modal"
      >
        <DialogTitle className="attendance-data-modal-title">
          <Assignment sx={{ mr: 1 }} />
          {editing?.id ? "Sửa bản ghi chấm công" : "Thêm bản ghi chấm công mới"}
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={3} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Nhân viên *</InputLabel>
                <Select
                  value={editing?.employeeId || 0}
                  label="Nhân viên *"
                  onChange={(e) => handleEmployeeChange(Number(e.target.value))}
                >
                  <MenuItem value={0}>
                    <em>Chọn nhân viên</em>
                  </MenuItem>
                  {Array.isArray(employees) &&
                    employees.map((emp) => (
                      <MenuItem key={emp.id} value={emp.id}>
                        <Box
                          sx={{ display: "flex", alignItems: "center", gap: 1 }}
                        >
                          <Person sx={{ color: "#3b61bf" }} />
                          <Box>
                            <Typography variant="body2" fontWeight={500}>
                              {emp.fullName}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {emp.employeeCode} • {emp.department}
                            </Typography>
                          </Box>
                        </Box>
                      </MenuItem>
                    ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Ngày làm việc *"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={editing?.workDate || ""}
                onChange={(e) =>
                  setEditing((p) =>
                    p ? { ...p, workDate: e.target.value } : null
                  )
                }
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Giờ vào"
                type="time"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={editing?.checkIn || ""}
                onChange={(e) =>
                  setEditing((p) =>
                    p ? { ...p, checkIn: e.target.value } : null
                  )
                }
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Giờ ra"
                type="time"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={editing?.checkOut || ""}
                onChange={(e) =>
                  setEditing((p) =>
                    p ? { ...p, checkOut: e.target.value } : null
                  )
                }
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Trạng thái</InputLabel>
                <Select
                  value={editing?.status || "present"}
                  label="Trạng thái"
                  onChange={(e) =>
                    setEditing((p) =>
                      p ? { ...p, status: e.target.value } : null
                    )
                  }
                >
                  {attendanceStatuses.map((status) => (
                    <MenuItem key={status.value} value={status.value}>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <Box
                          sx={{
                            width: 8,
                            height: 8,
                            borderRadius: "50%",
                            backgroundColor: status.color,
                          }}
                        />
                        {status.label}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Ghi chú"
                fullWidth
                multiline
                rows={3}
                value={editing?.notes || ""}
                onChange={(e) =>
                  setEditing((p) =>
                    p ? { ...p, notes: e.target.value } : null
                  )
                }
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Hủy</Button>
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={
              !editing?.employeeId ||
              editing.employeeId === 0 ||
              !editing?.workDate
            }
          >
            {editing?.id ? "Cập nhật" : "Thêm"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

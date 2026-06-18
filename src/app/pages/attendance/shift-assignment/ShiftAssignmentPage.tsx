// src/pages/shift-assignment/ShiftAssignmentPage.tsx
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
} from "@mui/material";
import {
  Add,
  Person,
  Schedule,
  Download,
  Upload,
  Delete,
} from "@mui/icons-material";

import "./ShiftAssignmentPage.css";

import ShiftAssignmentToolbar from "./components/ShiftAssignmentToolbar";
import ShiftAssignmentTable from "./components/ShiftAssignmentTable";
import EnhancedPagination from "../../../components/EnhancedPagination";
import ShiftAssignmentSearchFilter from "./components/ShiftAssignmentSearchFilter";

// Import các API services
import { employeeShiftAssignmentApi } from "../../../../api/employeeShiftAssignmentApi";
import { employeeApi } from "../../../../api/employeeApi";
import { shiftApi } from "../../../../api/workShiftApi";

// ==============================
// INTERFACES
// ==============================

export interface WorkShift {
  id: number;
  name: string;
  startTime: string;
  endTime: string;
  color?: string;
  code?: string;
  totalHours?: number;
  isNightShift?: boolean;
}

export interface Employee {
  id: number;
  fullName: string;
  employeeCode: string;
  email: string;
  phone?: string;
  department?: string;
  position?: string;
  departmentId?: number;
  positionId?: number;
}

export interface EmployeeShiftAssignment {
  id: number;
  employeeId: number;
  workShiftId: number;
  assignmentDate: string;
  assignmentType: string;
  approvedBy: number | null;
  status: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;

  assignmentEmployee?: {
    id: number;
    employeeCode: string;
    fullName: string;
    email: string;
    phone: string;
    departmentId: number;
    positionId: number;
    hireDate: string;
    accountId: number;
    avatar: string | null;
    status: string;
    maritalStatus: string;
    numberOfDependents: number;
    createdAt: string;
    updatedAt: string;
    deletedAt: string | null;
  };

  assignedWorkShift?: {
    id: number;
    code: string;
    name: string;
    startTime: string;
    endTime: string;
    breakStart: string | null;
    breakEnd: string | null;
    totalHours: string;
    isNightShift: boolean;
    isActive: boolean;
    description: string | null;
    createdAt: string;
    updatedAt: string;
  };
}

export interface EmployeeShiftAssignmentPayload {
  employeeId: number;
  workShiftId: number;
  assignmentDate: string;
  assignmentType: string;
  status?: string;
  notes?: string | null;
}

export default function ShiftAssignmentPage() {
  /* ---------- STATE ---------- */
  const [assignments, setAssignments] = useState<EmployeeShiftAssignment[]>([]);
  const [filtered, setFiltered] = useState<EmployeeShiftAssignment[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [shifts, setShifts] = useState<WorkShift[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [selectedRows, setSelectedRows] = useState<number[]>([]);

  const [filters, setFilters] = useState<Record<string, any>>({
    employeeName: "",
    assignmentType: "all",
    workShiftId: "all",
    status: "all",
    dateRange: "all",
  });

  const [openDialog, setOpenDialog] = useState(false);
  const [editing, setEditing] = useState<
    (EmployeeShiftAssignmentPayload & { id?: number }) | null
  >(null);
  const [alert, setAlert] = useState<{
    type: "success" | "error";
    msg: string;
  } | null>(null);

  /* ---------- CONSTANTS ---------- */
  const statuses = [
    { value: "pending", label: "Chờ duyệt", color: "#f59e0b" },
    { value: "confirmed", label: "Đã xác nhận", color: "#10b981" },
    { value: "rejected", label: "Từ chối", color: "#ef4444" },
    { value: "cancelled", label: "Đã hủy", color: "#6b7280" },
  ];

  const assignmentTypes = [
    { value: "regular", label: "Ca thường", color: "#3b82f6" },
    { value: "overtime", label: "Tăng ca", color: "#f59e0b" },
    { value: "holiday", label: "Ca lễ/Tết", color: "#8b5cf6" },
  ];

  /* ---------- HELPERS ---------- */
  const getStatusInfo = (status: string) => {
    const found = statuses.find((s) => s.value === status);
    return found || { label: status, color: "#9ca3af" };
  };

  const getAssignmentTypeInfo = (type: string) => {
    const found = assignmentTypes.find((t) => t.value === type);
    return found || { label: type, color: "#9ca3af" };
  };

  const showAlert = (type: "success" | "error", msg: string) => {
    setAlert({ type, msg });
    setTimeout(() => setAlert(null), 3000);
  };

  const formatTime = (timeString: string) => {
    try {
      return new Date(`1970-01-01T${timeString}`).toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return timeString;
    }
  };

  // Extract employees and shifts from assignments data
  const extractEmployeesAndShifts = (
    assignmentsData: EmployeeShiftAssignment[]
  ) => {
    const employeeSet = new Set<number>();
    const shiftSet = new Set<number>();
    const departmentSet = new Set<string>();
    const employeesList: Employee[] = [];
    const shiftsList: WorkShift[] = [];

    if (!assignmentsData || !Array.isArray(assignmentsData)) {
      return {
        employeesList: [],
        shiftsList: [],
        departmentsList: [],
      };
    }

    assignmentsData.forEach((assignment) => {
      // Extract employees
      if (
        assignment.assignmentEmployee &&
        !employeeSet.has(assignment.assignmentEmployee.id)
      ) {
        employeeSet.add(assignment.assignmentEmployee.id);
        employeesList.push({
          id: assignment.assignmentEmployee.id,
          fullName: assignment.assignmentEmployee.fullName,
          employeeCode: assignment.assignmentEmployee.employeeCode,
          email: assignment.assignmentEmployee.email,
          phone: assignment.assignmentEmployee.phone,
          departmentId: assignment.assignmentEmployee.departmentId,
          positionId: assignment.assignmentEmployee.positionId,
          department: `Phòng ${assignment.assignmentEmployee.departmentId}`,
          position: `Vị trí ${assignment.assignmentEmployee.positionId}`,
        });

        // Extract departments
        if (assignment.assignmentEmployee.departmentId) {
          departmentSet.add(
            `Phòng ${assignment.assignmentEmployee.departmentId}`
          );
        }
      }

      // Extract shifts
      if (
        assignment.assignedWorkShift &&
        !shiftSet.has(assignment.assignedWorkShift.id)
      ) {
        shiftSet.add(assignment.assignedWorkShift.id);
        shiftsList.push({
          id: assignment.assignedWorkShift.id,
          name: assignment.assignedWorkShift.name,
          code: assignment.assignedWorkShift.code,
          startTime: assignment.assignedWorkShift.startTime,
          endTime: assignment.assignedWorkShift.endTime,
          totalHours: parseFloat(assignment.assignedWorkShift.totalHours) || 8,
          isNightShift: assignment.assignedWorkShift.isNightShift,
          color: assignment.assignedWorkShift.isNightShift
            ? "#8b5cf6"
            : "#3b82f6",
        });
      }
    });

    return {
      employeesList,
      shiftsList,
      departmentsList: Array.from(departmentSet),
    };
  };

  /* ---------- API CALLS ---------- */
  const loadAssignments = useCallback(
    async (
      pageNum: number = 1,
      pageSizeNum: number = 10,
      filterParams: any = {}
    ) => {
      setLoading(true);
      try {
        let response;

        console.log("Loading assignments with filters:", filterParams);

        // Kiểm tra nếu có filter thì dùng getByFilter
        const hasFilters =
          Object.keys(filterParams).length > 0 &&
          Object.values(filterParams).some((v) => v && v !== "all");

        if (hasFilters) {
          // Xử lý filters trước khi gửi
          const cleanFilters: any = {};
          Object.entries(filterParams).forEach(([key, value]) => {
            if (value && value !== "all") {
              cleanFilters[key] = value;
            }
          });

          console.log("Clean filters for API:", cleanFilters);
          response = await employeeShiftAssignmentApi.getByFilter(
            cleanFilters,
            pageNum,
            pageSizeNum
          );
        } else {
          response = await employeeShiftAssignmentApi.getAll(
            pageNum,
            pageSizeNum
          );
        }

        console.log("Assignments API response:", response);

        if (response.data.success) {
          const assignmentsData = response.data.data || [];
          const totalItems =
            response.data.totalItems ||
            response.data.totalItem ||
            assignmentsData.length;

          setAssignments(assignmentsData);
          setFiltered(assignmentsData);
          setTotal(totalItems);

          // Extract employees và shifts từ dữ liệu
          const { employeesList, shiftsList, departmentsList } =
            extractEmployeesAndShifts(assignmentsData);

          // Cập nhật state
          setEmployees((prev) => {
            const newEmployees = [...prev];
            employeesList.forEach((emp) => {
              if (!newEmployees.some((e) => e.id === emp.id)) {
                newEmployees.push(emp);
              }
            });
            return newEmployees;
          });

          setShifts((prev) => {
            const newShifts = [...prev];
            shiftsList.forEach((shift) => {
              if (!newShifts.some((s) => s.id === shift.id)) {
                newShifts.push(shift);
              }
            });
            return newShifts;
          });

          setDepartments(departmentsList);
          setSelectedRows([]);
        } else {
          throw new Error(response.data.errorMessage || "Lỗi khi tải dữ liệu");
        }
      } catch (error: any) {
        console.error("Lỗi tải phân ca:", error);
        showAlert(
          "error",
          error.response?.data?.errorMessage ||
            error.message ||
            "Lỗi khi tải dữ liệu phân ca"
        );
        setAssignments([]);
        setFiltered([]);
        setTotal(0);
        setSelectedRows([]);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const loadEmployeesAndShifts = useCallback(async () => {
    try {
      // 1. Lấy danh sách nhân viên từ employeeApi
      const employeesResponse = await employeeApi.getAll(1, 100);
      console.log("Employees API response:", employeesResponse);

      if (employeesResponse.data.success) {
        const employeesData = employeesResponse.data.data.data || [];
        console.log("Employees data:", employeesData);
        const formattedEmployees = employeesData.map((emp: any) => ({
          id: emp.id,
          fullName: emp.fullName,
          employeeCode: emp.employeeCode,
          email: emp.email,
          phone: emp.phone,
          departmentId: emp.departmentId,
          positionId: emp.positionId,
          department:
            emp.department?.name || `Phòng ${emp.departmentId || "N/A"}`,
          position: emp.position?.name || `Vị trí ${emp.positionId || "N/A"}`,
        }));
        setEmployees(formattedEmployees);
      }

      // 2. Lấy danh sách ca làm việc từ shiftApi
      const shiftsResponse = await shiftApi.getAllPaging(1, 100);
      console.log("Shifts API response:", shiftsResponse);

      if (shiftsResponse.data.success) {
        const shiftsData = shiftsResponse.data.data || [];
        const formattedShifts = shiftsData.map((shift: any) => ({
          id: shift.id,
          name: shift.name,
          code: shift.code,
          startTime: shift.startTime,
          endTime: shift.endTime,
          totalHours: shift.totalHours || 8,
          isNightShift: shift.isNightShift || false,
          color: shift.isNightShift ? "#8b5cf6" : "#3b82f6",
        }));
        setShifts(formattedShifts);
      }
    } catch (error) {
      console.error("Lỗi tải danh sách nhân viên/ca làm:", error);
    }
  }, []);

  // Load initial data
  useEffect(() => {
    loadAssignments(page, pageSize);
    loadEmployeesAndShifts();
  }, [loadAssignments, loadEmployeesAndShifts, page, pageSize]);

  // Filter locally
  useEffect(() => {
    let result = [...assignments];

    if (filters.employeeName && filters.employeeName !== "all") {
      result = result.filter(
        (a) =>
          a.assignmentEmployee?.fullName
            ?.toLowerCase()
            .includes(filters.employeeName.toLowerCase()) ||
          a.assignmentEmployee?.employeeCode
            ?.toLowerCase()
            .includes(filters.employeeName.toLowerCase())
      );
    }

    if (filters.status && filters.status !== "all") {
      result = result.filter((a) => a.status === filters.status);
    }

    if (filters.assignmentType && filters.assignmentType !== "all") {
      result = result.filter(
        (a) => a.assignmentType === filters.assignmentType
      );
    }

    if (filters.workShiftId && filters.workShiftId !== "all") {
      result = result.filter(
        (a) => a.workShiftId === parseInt(filters.workShiftId)
      );
    }

    if (filters.dateRange && filters.dateRange !== "all") {
      const today = new Date();

      switch (filters.dateRange) {
        case "today":
          result = result.filter(
            (a) =>
              new Date(a.assignmentDate).toDateString() === today.toDateString()
          );
          break;
        case "week":
          const startOfWeek = new Date(today);
          startOfWeek.setDate(today.getDate() - today.getDay());
          const endOfWeek = new Date(today);
          endOfWeek.setDate(today.getDate() + (6 - today.getDay()));
          result = result.filter((a) => {
            const assignmentDate = new Date(a.assignmentDate);
            return assignmentDate >= startOfWeek && assignmentDate <= endOfWeek;
          });
          break;
        case "month":
          result = result.filter((a) => {
            const assignmentDate = new Date(a.assignmentDate);
            return (
              assignmentDate.getMonth() === today.getMonth() &&
              assignmentDate.getFullYear() === today.getFullYear()
            );
          });
          break;
      }
    }

    setFiltered(result);
    setTotal(result.length);
    setPage(1);
    setSelectedRows([]);
  }, [assignments, filters]);

  /* ---------- EVENT HANDLERS ---------- */
  const handleSearch = async () => {
    setSearchLoading(true);
    await loadAssignments(1, pageSize, filters);
    setSearchLoading(false);
  };

  const handleFilterChange = (newFilters: Record<string, any>) => {
    setFilters(newFilters);
  };

  const handleDelete = async (assignment: EmployeeShiftAssignment) => {
    if (
      !window.confirm(
        `Bạn có chắc muốn xóa phân ca cho "${assignment.assignmentEmployee?.fullName}"?`
      )
    ) {
      return;
    }

    try {
      if (assignment.id) {
        await employeeShiftAssignmentApi.delete(assignment.id);
        showAlert("success", "Đã xóa phân ca thành công");
        await loadAssignments(page, pageSize);
      }
    } catch (error: any) {
      console.error("Lỗi xóa phân ca:", error);
      showAlert(
        "error",
        error.response?.data?.errorMessage || error.message || "Xóa thất bại"
      );
    }
  };

  // Xử lý xóa nhiều
  const handleDeleteMultiple = async (): Promise<void> => {
    if (selectedRows.length === 0) {
      showAlert("error", "Vui lòng chọn ít nhất một phân ca để xóa");
      return;
    }

    if (
      window.confirm(`Bạn có chắc muốn xóa ${selectedRows.length} phân ca?`)
    ) {
      try {
        // Sử dụng bulk delete nếu API hỗ trợ, hoặc xóa từng cái
        await Promise.all(
          selectedRows.map((id) => employeeShiftAssignmentApi.delete(id))
        );
        showAlert(
          "success",
          `Đã xóa ${selectedRows.length} phân ca thành công!`
        );
        setSelectedRows([]);
        await loadAssignments(page, pageSize);
      } catch (error: any) {
        console.error("Lỗi khi xoá nhiều phân ca:", error);
        showAlert(
          "error",
          error.response?.data?.errorMessage ||
            error.message ||
            "Không thể xoá phân ca. Vui lòng thử lại!"
        );
      }
    }
  };

  const handleUpdateStatus = async (id: number, status: string) => {
    try {
      await employeeShiftAssignmentApi.updateStatus(id, status);
      showAlert("success", "Cập nhật trạng thái thành công");
      await loadAssignments(page, pageSize);
    } catch (error: any) {
      console.error("Lỗi cập nhật trạng thái:", error);
      showAlert(
        "error",
        error.response?.data?.errorMessage ||
          error.message ||
          "Cập nhật thất bại"
      );
    }
  };

  const handleSave = async () => {
    if (!editing) return;

    // Validation
    if (!editing.employeeId || editing.employeeId === 0) {
      showAlert("error", "Vui lòng chọn nhân viên");
      return;
    }

    if (!editing.workShiftId || editing.workShiftId === 0) {
      showAlert("error", "Vui lòng chọn ca làm");
      return;
    }

    if (!editing.assignmentDate) {
      showAlert("error", "Vui lòng chọn ngày làm");
      return;
    }

    try {
      // Chuẩn bị payload
      const payload: EmployeeShiftAssignmentPayload = {
        employeeId: editing.employeeId,
        workShiftId: editing.workShiftId,
        assignmentDate: editing.assignmentDate,
        assignmentType: editing.assignmentType || "regular",
        status: editing.status || "pending",
        notes: editing.notes || null,
      };

      console.log("Saving assignment payload:", payload);

      let response;

      if (editing.id) {
        // Cập nhật phân ca
        response = await employeeShiftAssignmentApi.update(editing.id, payload);
      } else {
        // Thêm phân ca mới
        response = await employeeShiftAssignmentApi.create(payload);
      }

      console.log("Save API response:", response);

      if (response.data.success) {
        showAlert(
          "success",
          editing.id
            ? "Cập nhật phân ca thành công!"
            : "Thêm phân ca thành công!"
        );
        setOpenDialog(false);
        setEditing(null);
        await loadAssignments(page, pageSize); // Reload data
      } else {
        throw new Error(
          response.data.errorMessage ||
            (editing.id ? "Cập nhật thất bại" : "Thêm mới thất bại")
        );
      }
    } catch (error: any) {
      console.error("Lỗi khi lưu phân ca:", error);
      showAlert(
        "error",
        error.response?.data?.errorMessage ||
          error.message ||
          "Lỗi khi lưu dữ liệu"
      );
    }
  };

  const handleAdd = () => {
    setEditing({
      employeeId: 0,
      workShiftId: 0,
      assignmentType: "regular",
      status: "pending",
      assignmentDate: new Date().toISOString().split("T")[0],
      notes: null,
    });
    setOpenDialog(true);
  };

  const handleEdit = (assignment: EmployeeShiftAssignment) => {
    setEditing({
      id: assignment.id,
      employeeId: assignment.employeeId,
      workShiftId: assignment.workShiftId,
      assignmentType: assignment.assignmentType,
      status: assignment.status,
      assignmentDate: assignment.assignmentDate,
      notes: assignment.notes,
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

  const handleShiftChange = (workShiftId: number) => {
    if (editing) {
      setEditing({
        ...editing,
        workShiftId,
      });
    }
  };

  // Xử lý selection change
  const handleSelectedRowsChange = (selected: number[]): void => {
    setSelectedRows(selected);
  };

  // Xử lý phân trang
  const handlePageChange = (newPage: number, newPageSize?: number): void => {
    setPage(newPage);
    if (newPageSize && newPageSize !== pageSize) {
      setPageSize(newPageSize);
      setPage(1); // Reset về trang đầu khi thay đổi page size
    }
  };

  const handleShowSizeChange = (current: number, size: number) => {
    setPageSize(size);
    setPage(1);
  };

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

          const response = await employeeShiftAssignmentApi.importFromExcel(
            formData
          );

          if (response.data.success) {
            showAlert("success", "Import dữ liệu thành công!");
            await loadAssignments(page, pageSize);
          } else {
            throw new Error(response.data.errorMessage || "Import thất bại");
          }
        } catch (error: any) {
          console.error("Lỗi import:", error);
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

      // Tạo filters từ state hiện tại
      const exportFilters: any = {};

      if (filters.employeeName && filters.employeeName !== "all") {
        exportFilters.employeeName = filters.employeeName;
      }

      if (filters.status && filters.status !== "all") {
        exportFilters.status = filters.status;
      }

      if (filters.assignmentType && filters.assignmentType !== "all") {
        exportFilters.assignmentType = filters.assignmentType;
      }

      if (filters.workShiftId && filters.workShiftId !== "all") {
        exportFilters.workShiftId = parseInt(filters.workShiftId);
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

      console.log("Export filters:", exportFilters);

      const response = await employeeShiftAssignmentApi.exportToExcel(
        exportFilters
      );

      // Tạo URL tải file
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.download = `phan-ca-lam-viec-${
        new Date().toISOString().split("T")[0]
      }.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      showAlert("success", "Xuất file Excel thành công!");
    } catch (error: any) {
      console.error("Lỗi export:", error);
      showAlert("error", error.message || "Xuất file thất bại");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      setLoading(true);
      const response = await employeeShiftAssignmentApi.downloadTemplate();

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.download = "template-phan-ca-lam-viec.xlsx";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      showAlert("success", "Tải template thành công!");
    } catch (error: any) {
      console.error("Lỗi download template:", error);
      showAlert("error", error.message || "Tải template thất bại");
    } finally {
      setLoading(false);
    }
  };

  /* ---------- RENDER ---------- */
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <Box className="shift-assignment-page">
      {/* Toolbar */}
      <ShiftAssignmentToolbar
        onAdd={handleAdd}
        onImport={handleImport}
        onExport={handleExport}
        onDeleteMultiple={handleDeleteMultiple}
        selectedCount={selectedRows.length}
        onDownloadTemplate={handleDownloadTemplate}
      />

      {/* Search Filter */}
      <ShiftAssignmentSearchFilter
        filters={filters}
        onFilterChange={handleFilterChange}
        onSearch={handleSearch}
        loading={searchLoading}
        employees={employees}
        shifts={shifts}
        departments={departments}
        statuses={statuses.map((s) => s.label)}
        assignmentTypes={assignmentTypes.map((t) => t.label)}
      />

      {/* Alert */}
      {alert && (
        <Alert
          severity={alert.type}
          sx={{ mb: 2 }}
          className="shift-assignment-alert"
          onClose={() => setAlert(null)}
        >
          {alert.msg}
        </Alert>
      )}

      {/* Main Content */}
      <Box className="shift-assignment-main">
        <Box className="shift-assignment-layout">
          {/* Loading State */}
          {loading ? (
            <Box className="shift-assignment-loading">
              <CircularProgress />
              <Typography sx={{ mt: 2 }}>Đang tải dữ liệu...</Typography>
            </Box>
          ) : (
            <>
              {/* Table */}
              <ShiftAssignmentTable
                data={paginated}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onUpdateStatus={handleUpdateStatus}
                getStatusInfo={getStatusInfo}
                getAssignmentTypeInfo={getAssignmentTypeInfo}
                formatTime={formatTime}
                selectedRows={selectedRows}
                onSelectedRowsChange={handleSelectedRowsChange}
                page={page}
                pageSize={pageSize}
              />

              {/* Pagination */}
              {total > 0 && (
                <Box className="shift-assignment-pagination">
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
        className="shift-assignment-modal"
      >
        <DialogTitle className="shift-assignment-modal-title">
          <Schedule sx={{ mr: 1 }} />
          {editing?.id ? "Sửa phân ca" : "Thêm phân ca mới"}
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={3} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required>
                <InputLabel>Nhân viên *</InputLabel>
                <Select
                  value={editing?.employeeId || 0}
                  label="Nhân viên *"
                  onChange={(e) => handleEmployeeChange(Number(e.target.value))}
                  error={!editing?.employeeId || editing.employeeId === 0}
                >
                  <MenuItem value={0}>
                    <em>Chọn nhân viên</em>
                  </MenuItem>
                  {employees.map((emp) => (
                    <MenuItem key={emp.id} value={emp.id}>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <Person sx={{ color: "#3b61bf" }} />
                        <Box>
                          <Typography variant="body2" fontWeight={500}>
                            {emp.fullName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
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
              <FormControl fullWidth required>
                <InputLabel>Ca làm *</InputLabel>
                <Select
                  value={editing?.workShiftId || 0}
                  label="Ca làm *"
                  onChange={(e) => handleShiftChange(Number(e.target.value))}
                  error={!editing?.workShiftId || editing.workShiftId === 0}
                >
                  <MenuItem value={0}>
                    <em>Chọn ca làm</em>
                  </MenuItem>
                  {shifts.map((shift) => (
                    <MenuItem key={shift.id} value={shift.id}>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <Box
                          sx={{
                            width: 12,
                            height: 12,
                            borderRadius: "50%",
                            backgroundColor: shift.color,
                          }}
                        />
                        <Box>
                          <Typography variant="body2" fontWeight={500}>
                            {shift.name} ({shift.code})
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {formatTime(shift.startTime)} -{" "}
                            {formatTime(shift.endTime)}
                            {shift.isNightShift && " (Ca đêm)"}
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
                required
                InputLabelProps={{ shrink: true }}
                value={editing?.assignmentDate || ""}
                onChange={(e) =>
                  setEditing((p) =>
                    p ? { ...p, assignmentDate: e.target.value } : null
                  )
                }
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Loại phân ca</InputLabel>
                <Select
                  value={editing?.assignmentType || "regular"}
                  label="Loại phân ca"
                  onChange={(e) =>
                    setEditing((p) =>
                      p ? { ...p, assignmentType: e.target.value } : null
                    )
                  }
                >
                  {assignmentTypes.map((type) => (
                    <MenuItem key={type.value} value={type.value}>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <Box
                          sx={{
                            width: 8,
                            height: 8,
                            borderRadius: "50%",
                            backgroundColor: type.color,
                          }}
                        />
                        {type.label}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Trạng thái</InputLabel>
                <Select
                  value={editing?.status || "pending"}
                  label="Trạng thái"
                  onChange={(e) =>
                    setEditing((p) =>
                      p ? { ...p, status: e.target.value } : null
                    )
                  }
                >
                  {statuses.map((status) => (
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
              !editing?.workShiftId ||
              editing.workShiftId === 0 ||
              !editing?.assignmentDate
            }
          >
            {editing?.id ? "Cập nhật" : "Thêm"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

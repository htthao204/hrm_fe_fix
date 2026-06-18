import React, { useState, useEffect } from "react";
import { InputAdornment } from "@mui/material";
import { Person, Schedule, Assignment, Search } from "@mui/icons-material";
import SearchFilterCard from "../../../../components/SearchFilterCard";
import { employeeShiftAssignmentApi } from "../../../../../api/employeeShiftAssignmentApi";

interface ShiftAssignmentSearchFilterProps {
  filters: Record<string, any>;
  onFilterChange: (filters: Record<string, any>) => void;
  onSearch: () => void;
  loading?: boolean;
}

interface Employee {
  id: number;
  fullName: string;
  employeeCode: string;
  department?: {
    name: string;
  };
}

interface WorkShift {
  id: number;
  name: string;
  startTime: string;
  endTime: string;
  isNightShift?: boolean;
}

const ShiftAssignmentSearchFilter: React.FC<
  ShiftAssignmentSearchFilterProps
> = ({ filters, onFilterChange, onSearch, loading = false }) => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [shifts, setShifts] = useState<WorkShift[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // Fetch employees và shifts từ API
  useEffect(() => {
    fetchDropdownData();
  }, []);

  const fetchDropdownData = async () => {
    setLoadingData(true);
    try {
      // Gọi API để lấy danh sách nhân viên
      const empResponse = await employeeShiftAssignmentApi.getEmployees();
      const empData =
        empResponse.data.data?.data ||
        empResponse.data.data ||
        empResponse.data ||
        [];
      console.log("Danh sách nhân viên:", empData);
      setEmployees(Array.isArray(empData) ? empData : []);

      // Gọi API để lấy danh sách ca làm
      const shiftResponse = await employeeShiftAssignmentApi.getWorkShifts();
      const shiftData = shiftResponse.data.data || shiftResponse.data || [];
      console.log("Danh sách ca làm:", shiftData);

      const formattedShifts = Array.isArray(shiftData)
        ? shiftData.map((shift: any) => ({
            id: shift.id,
            name: shift.name,
            startTime: shift.startTime,
            endTime: shift.endTime,
            isNightShift: shift.isNightShift || false,
          }))
        : [];

      setShifts(formattedShifts);
    } catch (error) {
      console.error("Lỗi khi fetch dropdown data:", error);
    } finally {
      setLoadingData(false);
    }
  };

  // Format thời gian cho display
  const formatTime = (timeString: string) => {
    return new Date(`1970-01-01T${timeString}`).toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const searchFields = [
    {
      type: "text" as const,
      name: "employeeName",
      label: "Tìm kiếm nhân viên",
      sm: 6,
      md: 3,
      placeholder: "Mã NV hoặc tên nhân viên...",
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <Person fontSize="small" color="action" />
          </InputAdornment>
        ),
      },
    },
    {
      type: "select" as const,
      name: "workShiftId",
      label: "Ca làm việc",
      sm: 6,
      md: 3,
      options: [
        { value: "all", label: "Tất cả ca làm" },
        ...shifts.map((shift) => ({
          value: shift.id.toString(),
          label: `${shift.name} (${formatTime(shift.startTime)} - ${formatTime(
            shift.endTime
          )})`,
        })),
      ],
      loading: loadingData,
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <Schedule fontSize="small" color="action" />
          </InputAdornment>
        ),
      },
    },
    {
      type: "select" as const,
      name: "assignmentType",
      label: "Loại phân ca",
      sm: 6,
      md: 2,
      options: [
        { value: "all", label: "Tất cả loại" },
        { value: "regular", label: "Ca thường" },
        { value: "overtime", label: "Tăng ca" },
        { value: "special", label: "Ca đặc biệt" },
      ],
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <Assignment fontSize="small" color="action" />
          </InputAdornment>
        ),
      },
    },
    {
      type: "select" as const,
      name: "status",
      label: "Trạng thái",
      sm: 6,
      md: 2,
      options: [
        { value: "all", label: "Tất cả trạng thái" },
        { value: "scheduled", label: "Đã lên lịch" },
        { value: "confirmed", label: "Đã xác nhận" },
        { value: "cancelled", label: "Đã hủy" },
      ],
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <Search fontSize="small" color="action" />
          </InputAdornment>
        ),
      },
    },
    {
      type: "select" as const,
      name: "dateRange",
      label: "Khoảng thời gian",
      sm: 6,
      md: 2,
      options: [
        { value: "all", label: "Tất cả thời gian" },
        { value: "today", label: "Hôm nay" },
        { value: "week", label: "Tuần này" },
        { value: "month", label: "Tháng này" },
      ],
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <Schedule fontSize="small" color="action" />
          </InputAdornment>
        ),
      },
    },
  ];

  const handleFieldChange = (fieldName: string, value: any): void => {
    // GIỮ NGUYÊN giá trị "all", không chuyển thành "" nữa
    onFilterChange({
      ...filters,
      [fieldName]: value, // Giữ nguyên cả "all"
    });
  };

  return (
    <SearchFilterCard
      title="Tìm kiếm phân ca làm việc"
      description="Lọc và tìm kiếm phân ca làm việc theo các tiêu chí"
      filters={filters}
      onFilterChange={handleFieldChange}
      onSearch={onSearch}
      searchFields={searchFields}
      loading={loading || loadingData}
      searchButtonText="Tìm kiếm"
      showActiveFilters={true}
    />
  );
};

export default ShiftAssignmentSearchFilter;

// src/pages/leave/components/LeaveSearchFilter.tsx
import React from "react";
import { TextField, MenuItem, InputAdornment } from "@mui/material";
import { Person, Business, CalendarToday, Search } from "@mui/icons-material";
import SearchFilterCard from "../../../components/SearchFilterCard";

interface LeaveSearchFilterProps {
  filters: Record<string, any>;
  onFilterChange: (filters: Record<string, any>) => void;
  onSearch: () => void;
  loading?: boolean;
  employees?: string[];
  departments?: string[];
  statuses?: string[];
}

const LeaveSearchFilter: React.FC<LeaveSearchFilterProps> = ({
  filters,
  onFilterChange,
  onSearch,
  loading = false,
  employees = [],
  departments = [],
  statuses = ["Chờ duyệt", "Đã duyệt", "Từ chối"],
}) => {
  const statusOptions = [
    { value: "all", label: "Tất cả trạng thái" }, // Đổi "" thành "all"
    ...statuses.map((status) => ({ value: status, label: status })),
  ];

  const employeeOptions = [
    { value: "all", label: "Tất cả nhân viên" }, // Đổi "" thành "all"
    ...employees.map((employee) => ({ value: employee, label: employee })),
  ];

  const departmentOptions = [
    { value: "all", label: "Tất cả phòng ban" }, // Đổi "" thành "all"
    ...departments.map((department) => ({
      value: department,
      label: department,
    })),
  ];

  const searchFields = [
    {
      type: "select" as const,
      name: "employeeName",
      label: "Nhân viên",
      sm: 6,
      md: 3,
      options: employeeOptions,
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
      name: "departmentName",
      label: "Phòng ban",
      sm: 6,
      md: 3,
      options: departmentOptions,
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <Business fontSize="small" color="action" />
          </InputAdornment>
        ),
      },
    },
    {
      type: "select" as const,
      name: "status",
      label: "Trạng thái",
      sm: 6,
      md: 3,
      options: statusOptions,
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <Search fontSize="small" color="action" />
          </InputAdornment>
        ),
      },
    },
    {
      type: "date" as const,
      name: "startDate",
      label: "Từ ngày",
      sm: 6,
      md: 3,
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <CalendarToday fontSize="small" color="action" />
          </InputAdornment>
        ),
      },
    },
    {
      type: "date" as const,
      name: "endDate",
      label: "Đến ngày",
      sm: 6,
      md: 3,
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <CalendarToday fontSize="small" color="action" />
          </InputAdornment>
        ),
      },
    },
  ];

  const handleFieldChange = (fieldName: string, value: any): void => {
    // Chuyển "all" thành "" (rỗng) để filter
    const processedValue = value === "all" ? "" : value;

    onFilterChange({
      ...filters,
      [fieldName]: processedValue,
    });
  };

  // Chuyển đổi filters để hiển thị ("" -> "all")
  const displayFilters = {
    ...filters,
    employeeName: filters.employeeName === "" ? "all" : filters.employeeName,
    departmentName:
      filters.departmentName === "" ? "all" : filters.departmentName,
    status: filters.status === "" ? "all" : filters.status,
  };

  return (
    <SearchFilterCard
      title="Tìm kiếm đơn nghỉ phép"
      filters={displayFilters} // Dùng displayFilters đã chuyển đổi
      onFilterChange={handleFieldChange}
      onSearch={onSearch}
      searchFields={searchFields}
      loading={loading}
      searchButtonText="Tìm kiếm"
    />
  );
};

export default LeaveSearchFilter;

// src/components/attendance/AttendanceSearchFilter.tsx
import React from "react";
import { InputAdornment } from "@mui/material";
import { Search, CalendarMonth, FilterList } from "@mui/icons-material";
import SearchFilterCard from "../../../../../components/SearchFilterCard";

interface AttendanceSearchFilterProps {
  filters: {
    month: number;
    year: number;
    status: string;
  };
  onFilterChange: (filters: any) => void;
  onSearch: () => void;
  loading?: boolean;
}

const AttendanceSearchFilter: React.FC<AttendanceSearchFilterProps> = ({
  filters,
  onFilterChange,
  onSearch,
  loading = false,
}) => {
  const months = [
    { value: 1, label: "Tháng 1" },
    { value: 2, label: "Tháng 2" },
    { value: 3, label: "Tháng 3" },
    { value: 4, label: "Tháng 4" },
    { value: 5, label: "Tháng 5" },
    { value: 6, label: "Tháng 6" },
    { value: 7, label: "Tháng 7" },
    { value: 8, label: "Tháng 8" },
    { value: 9, label: "Tháng 9" },
    { value: 10, label: "Tháng 10" },
    { value: 11, label: "Tháng 11" },
    { value: 12, label: "Tháng 12" },
  ];

  const years = Array.from(
    { length: 5 },
    (_, i) => new Date().getFullYear() - i
  );

  const statusOptions = [
    { value: "all", label: "Tất cả trạng thái" },
    { value: "present", label: "Đúng giờ" },
    { value: "absent", label: "Vắng mặt" },
    { value: "late", label: "Đi muộn" },
    { value: "early", label: "Về sớm" },
    { value: "half_day", label: "Nửa ngày" },
    { value: "weekend", label: "Cuối tuần" },
    { value: "holiday", label: "Ngày lễ" },
  ];

  const searchFields = [
    {
      type: "select" as const,
      name: "month",
      label: "Tháng",
      sm: 6,
      md: 3,
      options: months,
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <CalendarMonth fontSize="small" color="action" />
          </InputAdornment>
        ),
      },
    },
    {
      type: "select" as const,
      name: "year",
      label: "Năm",
      sm: 6,
      md: 3,
      options: years.map((year) => ({ value: year, label: year.toString() })),
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <CalendarMonth fontSize="small" color="action" />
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
            <FilterList fontSize="small" color="action" />
          </InputAdornment>
        ),
      },
    },
    {
      type: "custom" as const,
      name: "info",
      label: "Thông tin",
      sm: 6,
      md: 3,
      render: () => (
        <div style={{ textAlign: "center", padding: "8px 0" }}>
          <Search fontSize="small" color="action" style={{ marginRight: 8 }} />
          <span style={{ fontSize: "0.875rem", color: "rgba(0, 0, 0, 0.6)" }}>
            Tìm kiếm lịch sử chấm công
          </span>
        </div>
      ),
    },
  ];

  const handleFieldChange = (fieldName: string, value: any): void => {
    onFilterChange({
      ...filters,
      [fieldName]: value,
    });
  };

  return (
    <SearchFilterCard
      title="Tìm kiếm lịch sử chấm công"
      filters={filters}
      onFilterChange={handleFieldChange}
      onSearch={onSearch}
      searchFields={searchFields}
      loading={loading}
      searchButtonText="Áp dụng"
      showSearchButton={true}
    />
  );
};

export default AttendanceSearchFilter;

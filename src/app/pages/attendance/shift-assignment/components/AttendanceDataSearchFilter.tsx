import React, { useState, useEffect } from "react";
import { InputAdornment } from "@mui/material";
import {
  Person,
  BusinessCenter,
  Search,
  CalendarToday,
} from "@mui/icons-material";
import SearchFilterCard from "../../../../components/SearchFilterCard";

interface AttendanceDataSearchFilterProps {
  filters: Record<string, any>;
  onFilterChange: (filters: Record<string, any>) => void;
  onSearch: () => void;
  loading?: boolean;
  departments: string[];
}

const AttendanceDataSearchFilter: React.FC<AttendanceDataSearchFilterProps> = ({
  filters,
  onFilterChange,
  onSearch,
  loading = false,
  departments = [],
}) => {
  const searchFields = [
    {
      type: "text" as const,
      name: "employeeName",
      label: "Tên nhân viên/Mã NV",
      sm: 6,
      md: 3,
      placeholder: "Nhập tên hoặc mã nhân viên...",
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
      name: "department",
      label: "Phòng ban",
      sm: 6,
      md: 3,
      options: [
        { value: "all", label: "Tất cả phòng ban" },
        ...departments.map((dept) => ({
          value: dept,
          label: dept,
        })),
      ],
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <BusinessCenter fontSize="small" color="action" />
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
      options: [
        { value: "all", label: "Tất cả trạng thái" },
        { value: "present", label: "Có mặt" },
        { value: "absent", label: "Vắng mặt" },
        { value: "late", label: "Đi muộn" },
        { value: "early_leave", label: "Về sớm" },
        { value: "half_day", label: "Nửa ngày" },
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
      md: 3,
      options: [
        { value: "all", label: "Tất cả thời gian" },
        { value: "today", label: "Hôm nay" },
        { value: "week", label: "Tuần này" },
        { value: "month", label: "Tháng này" },
      ],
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
    onFilterChange({
      ...filters,
      [fieldName]: value,
    });
  };

  return (
    <SearchFilterCard
      title="Tìm kiếm dữ liệu chấm công"
      filters={filters}
      onFilterChange={handleFieldChange}
      onSearch={onSearch}
      searchFields={searchFields}
      loading={loading}
      searchButtonText="Tìm kiếm"
    />
  );
};

export default AttendanceDataSearchFilter;

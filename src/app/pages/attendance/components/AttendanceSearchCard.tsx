import React from "react";
import { InputAdornment } from "@mui/material";
import { CalendarToday, Person, BusinessCenter } from "@mui/icons-material";
import SearchFilterCard from "../../../components/SearchFilterCard";

interface AttendanceSearchFilterProps {
  filters: Record<string, any>;
  onFilterChange: (filters: Record<string, any>) => void;
  onSearch: () => void;
  loading?: boolean;
  employees?: string[];
  departments?: string[];
}

const AttendanceSearchFilter: React.FC<AttendanceSearchFilterProps> = ({
  filters,
  onFilterChange,
  onSearch,
  loading = false,
  employees = [],
  departments = [],
}) => {
  const searchFields = [
    {
      type: "date" as const,
      name: "startDate",
      label: "Thời gian bắt đầu",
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
      label: "Thời gian kết thúc",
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
      type: "select" as const,
      name: "employee",
      label: "Nhân viên",
      sm: 6,
      md: 3,
      options: employees.map((emp) => ({ value: emp, label: emp })),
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
      label: "Bộ phận",
      sm: 6,
      md: 3,
      options: departments.map((dept) => ({ value: dept, label: dept })),
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <BusinessCenter fontSize="small" color="action" />
          </InputAdornment>
        ),
      },
    },
  ];

  const handleFieldChange = (fieldName: string, value: any) => {
    onFilterChange({
      ...filters,
      [fieldName]: value,
    });
  };

  return (
    <SearchFilterCard
      title="Tìm kiếm"
      filters={filters}
      onFilterChange={handleFieldChange}
      onSearch={onSearch}
      searchFields={searchFields}
      loading={loading}
      searchButtonText="Tìm kiếm"
    />
  );
};

export default AttendanceSearchFilter;

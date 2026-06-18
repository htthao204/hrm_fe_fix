// components/TimeAdjustmentSearchFilter.tsx
import React from "react";
import { TextField, MenuItem, InputAdornment } from "@mui/material";
import {
  Person,
  BusinessCenter,
  AccessTime,
  CalendarToday,
} from "@mui/icons-material";
import SearchFilterCard from "../../../../components/SearchFilterCard";

interface TimeAdjustmentSearchFilterProps {
  filters: Record<string, any>;
  onFilterChange: (filters: Record<string, any>) => void;
  onSearch: () => void;
  loading?: boolean;
  departments?: string[];
  statuses?: string[];
  adjustmentTypes?: string[];
}

const TimeAdjustmentSearchFilter: React.FC<TimeAdjustmentSearchFilterProps> = ({
  filters,
  onFilterChange,
  onSearch,
  loading = false,
  departments = [],
  statuses = [],
  adjustmentTypes = [],
}) => {
  const searchFields = [
    {
      type: "text" as const,
      name: "employeeName",
      label: "Tên nhân viên",
      sm: 6,
      md: 3,
      placeholder: "Nhập tên nhân viên...",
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
      options: departments.map((dept) => ({ value: dept, label: dept })),
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <BusinessCenter fontSize="small" color="action" />
          </InputAdornment>
        ),
      },
    },
    {
      type: "date" as const,
      name: "dateFrom",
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
      name: "dateTo",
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
    {
      type: "select" as const,
      name: "status",
      label: "Trạng thái",
      sm: 6,
      md: 3,
      options: statuses.map((status) => ({ value: status, label: status })),
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <AccessTime fontSize="small" color="action" />
          </InputAdornment>
        ),
      },
    },
    {
      type: "select" as const,
      name: "adjustmentType",
      label: "Loại điều chỉnh",
      sm: 6,
      md: 3,
      options: adjustmentTypes.map((type) => ({ value: type, label: type })),
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <AccessTime fontSize="small" color="action" />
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
      title="Tìm kiếm đơn điều chỉnh"
      filters={filters}
      onFilterChange={handleFieldChange}
      onSearch={onSearch}
      searchFields={searchFields}
      loading={loading}
      searchButtonText="Tìm kiếm"
      showResetButton={true}
    />
  );
};

export default TimeAdjustmentSearchFilter;

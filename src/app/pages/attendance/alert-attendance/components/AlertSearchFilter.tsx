import React from "react";
import { InputAdornment } from "@mui/material";
import {
  Search,
  Person,
  Business,
  Warning,
  Notifications,
} from "@mui/icons-material";
import SearchFilterCard from "../../../../components/SearchFilterCard";

interface AlertSearchFilterProps {
  filters: Record<string, any>;
  onFilterChange: (filters: Record<string, any>) => void;
  onSearch: () => void;
  loading?: boolean;
  alertTypes?: string[];
  departments?: string[];
  severities?: string[];
  statuses?: string[];
}

const AlertSearchFilter: React.FC<AlertSearchFilterProps> = ({
  filters,
  onFilterChange,
  onSearch,
  loading = false,
  alertTypes = [],
  departments = [],
  severities = [],
  statuses = [],
}) => {
  const dateRanges = ["Hôm nay", "24h qua", "Tuần này", "Tháng này", "Tất cả"];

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
            <Business fontSize="small" color="action" />
          </InputAdornment>
        ),
      },
    },
    {
      type: "select" as const,
      name: "alertType",
      label: "Loại cảnh báo",
      sm: 6,
      md: 3,
      options: alertTypes.map((type) => ({ value: type, label: type })),
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <Warning fontSize="small" color="action" />
          </InputAdornment>
        ),
      },
    },
    {
      type: "select" as const,
      name: "severity",
      label: "Mức độ",
      sm: 6,
      md: 3,
      options: severities.map((severity) => ({
        value: severity,
        label: severity,
      })),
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
            <Notifications fontSize="small" color="action" />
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
      options: dateRanges.map((range) => ({ value: range, label: range })),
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
      title="Tìm kiếm cảnh báo"
      filters={filters}
      onFilterChange={handleFieldChange}
      onSearch={onSearch}
      searchFields={searchFields}
      loading={loading}
      searchButtonText="Tìm kiếm"
    />
  );
};

export default AlertSearchFilter;

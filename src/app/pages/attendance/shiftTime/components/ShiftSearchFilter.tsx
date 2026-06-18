import React from "react";
import { TextField, MenuItem, InputAdornment } from "@mui/material";
import { Search, Schedule, AccessTime } from "@mui/icons-material";
import SearchFilterCard from "../../../../components/SearchFilterCard";

interface ShiftSearchFilterProps {
  filters: Record<string, any>;
  onFilterChange: (filters: Record<string, any>) => void;
  onSearch: () => void;
  loading?: boolean;
  statuses?: string[];
  timeRanges?: string[];
}

const ShiftSearchFilter: React.FC<ShiftSearchFilterProps> = ({
  filters,
  onFilterChange,
  onSearch,
  loading = false,
  statuses = ["Đang hoạt động", "Tạm ngừng"],
  timeRanges = [
    "Sáng (6h-12h)",
    "Chiều (12h-18h)",
    "Tối (18h-24h)",
    "Đêm (0h-6h)",
  ],
}) => {
  const searchFields = [
    {
      type: "text" as const,
      name: "name",
      label: "Tên ca làm việc",
      sm: 6,
      md: 4,
      placeholder: "Nhập tên ca làm việc...",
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
      name: "timeRange",
      label: "Khung giờ",
      sm: 6,
      md: 4,
      options: [
        { value: "all", label: "Tất cả khung giờ" },
        ...timeRanges.map((range) => ({ value: range, label: range })),
      ],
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
      name: "status",
      label: "Trạng thái",
      sm: 6,
      md: 4,
      options: [
        { value: "all", label: "Tất cả trạng thái" },
        ...statuses.map((status) => ({ value: status, label: status })),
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
    onFilterChange({
      ...filters,
      [fieldName]: value,
    });
  };

  return (
    <SearchFilterCard
      title="Tìm kiếm ca làm việc"
      filters={filters}
      onFilterChange={handleFieldChange}
      onSearch={onSearch}
      searchFields={searchFields}
      loading={loading}
      searchButtonText="Tìm kiếm"
    />
  );
};

export default ShiftSearchFilter;

import React from "react";
import { InputAdornment } from "@mui/material";
import { Search, Person, Business, Schedule, Event } from "@mui/icons-material";
import SearchFilterCard from "../../../../components/SearchFilterCard";

interface LateEarlySearchFilterProps {
  filters: Record<string, any>;
  onFilterChange: (filters: Record<string, any>) => void;
  onSearch: () => void;
  loading?: boolean;
  types?: string[];
  departments?: string[];
  statuses?: string[];
}

const LateEarlySearchFilter: React.FC<LateEarlySearchFilterProps> = ({
  filters,
  onFilterChange,
  onSearch,
  loading = false,
  types = ["Đi muộn", "Về sớm", "Cả hai"],
  departments = ["Kinh doanh", "Kỹ thuật", "Nhân sự", "Kế toán"],
  statuses = ["Đã xử lý", "Chưa xử lý"],
}) => {
  const dateRanges = ["Hôm nay", "Tuần này", "Tháng này", "Tất cả"];

  // Thêm giá trị "Tất cả" vào đầu mỗi mảng options
  const departmentOptions = [
    { value: "all", label: "Tất cả phòng ban" },
    ...departments.map((dept) => ({ value: dept, label: dept })),
  ];

  const typeOptions = [
    { value: "all", label: "Tất cả loại" },
    ...types.map((type) => ({ value: type, label: type })),
  ];

  const statusOptions = [
    { value: "all", label: "Tất cả trạng thái" },
    ...statuses.map((status) => ({ value: status, label: status })),
  ];

  const dateRangeOptions = dateRanges.map((range) => ({
    value: range,
    label: range,
  }));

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
      name: "type",
      label: "Loại vi phạm",
      sm: 6,
      md: 3,
      options: typeOptions,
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
      name: "status",
      label: "Trạng thái",
      sm: 6,
      md: 3,
      options: statusOptions,
    },
    {
      type: "select" as const,
      name: "dateRange",
      label: "Khoảng thời gian",
      sm: 6,
      md: 3,
      options: dateRangeOptions,
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <Event fontSize="small" color="action" />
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
      title="Tìm kiếm đi muộn về sớm"
      filters={filters}
      onFilterChange={handleFieldChange}
      onSearch={onSearch}
      searchFields={searchFields}
      loading={loading}
      searchButtonText="Tìm kiếm"
    />
  );
};

export default LateEarlySearchFilter;

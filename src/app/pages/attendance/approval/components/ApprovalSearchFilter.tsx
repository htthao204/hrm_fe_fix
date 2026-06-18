import React from "react";
import { TextField, MenuItem, InputAdornment } from "@mui/material";
import { Search, Person, Business, Schedule, Event } from "@mui/icons-material";
import SearchFilterCard from "../../../../components/SearchFilterCard";

interface ApprovalSearchFilterProps {
  filters: Record<string, any>;
  onFilterChange: (filters: Record<string, any>) => void;
  onSearch: () => void;
  loading?: boolean;
  statuses?: string[];
  departments?: string[];
  shifts?: string[];
}

const ApprovalSearchFilter: React.FC<ApprovalSearchFilterProps> = ({
  filters,
  onFilterChange,
  onSearch,
  loading = false,
  statuses = ["Chờ phê duyệt", "Đã phê duyệt", "Từ chối"],
  departments = ["Kinh doanh", "Kỹ thuật", "Nhân sự", "Kế toán"],
  shifts = ["Ca sáng", "Ca chiều", "Ca tối", "Ca đêm"],
}) => {
  const dateRanges = ["Hôm nay", "Tuần này", "Tháng này", "Tất cả"];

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
      name: "status",
      label: "Trạng thái",
      sm: 6,
      md: 3,
      options: statuses.map((status) => ({ value: status, label: status })),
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
      name: "shift",
      label: "Ca làm việc",
      sm: 6,
      md: 3,
      options: shifts.map((shift) => ({ value: shift, label: shift })),
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <Event fontSize="small" color="action" />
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
      title="Tìm kiếm bản ghi chấm công"
      filters={filters}
      onFilterChange={handleFieldChange}
      onSearch={onSearch}
      searchFields={searchFields}
      loading={loading}
      searchButtonText="Tìm kiếm"
    />
  );
};

export default ApprovalSearchFilter;

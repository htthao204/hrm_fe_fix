import React from "react";
import { InputAdornment } from "@mui/material";
import {
  Person,
  BusinessCenter,
  Schedule,
  Assignment,
  Search,
} from "@mui/icons-material";
import SearchFilterCard from "../../../../components/SearchFilterCard";

interface OvertimeSearchFilterProps {
  filters: Record<string, any>;
  onFilterChange: (filters: Record<string, any>) => void;
  onSearch: () => void;
  loading?: boolean;
}

const OvertimeSearchFilter: React.FC<OvertimeSearchFilterProps> = ({
  filters,
  onFilterChange,
  onSearch,
  loading = false,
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
      options: [
        { value: "all", label: "Tất cả phòng ban" },
        { value: "Kinh doanh", label: "Kinh doanh" },
        { value: "Kỹ thuật", label: "Kỹ thuật" },
        { value: "Nhân sự", label: "Nhân sự" },
        { value: "Kế toán", label: "Kế toán" },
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
        { value: "Chờ phê duyệt", label: "Chờ phê duyệt" },
        { value: "Đã phê duyệt", label: "Đã phê duyệt" },
        { value: "Từ chối", label: "Từ chối" },
        { value: "Hoàn thành", label: "Hoàn thành" },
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
      label: "Thời gian",
      sm: 6,
      md: 3,
      options: [
        { value: "all", label: "Tất cả thời gian" },
        { value: "Hôm nay", label: "Hôm nay" },
        { value: "Tuần này", label: "Tuần này" },
        { value: "Tháng này", label: "Tháng này" },
      ],
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <Schedule fontSize="small" color="action" />
          </InputAdornment>
        ),
      },
    },
    {
      type: "text" as const,
      name: "projectCode",
      label: "Mã dự án",
      sm: 6,
      md: 3,
      placeholder: "Nhập mã dự án...",
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <Assignment fontSize="small" color="action" />
          </InputAdornment>
        ),
      },
    },
  ];

  const handleFieldChange = (fieldName: string, value: any): void => {
    onFilterChange({
      ...filters,
      [fieldName]: value === "all" ? "" : value,
    });
  };

  return (
    <SearchFilterCard
      title="Tìm kiếm yêu cầu làm thêm giờ"
      filters={{
        ...filters,
        department: filters.department === "" ? "all" : filters.department,
        status: filters.status === "" ? "all" : filters.status,
        dateRange: filters.dateRange === "" ? "all" : filters.dateRange,
      }}
      onFilterChange={handleFieldChange}
      onSearch={onSearch}
      searchFields={searchFields}
      loading={loading}
      searchButtonText="Tìm kiếm"
    />
  );
};

export default OvertimeSearchFilter;

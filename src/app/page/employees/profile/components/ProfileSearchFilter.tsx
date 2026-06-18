// src/pages/employees/components/ProfileSearchFilter.tsx
import React from "react";
import { InputAdornment } from "@mui/material";
import { Person, BusinessCenter, Folder, Search } from "@mui/icons-material";
import SearchFilterCard from "../../../../components/SearchFilterCard";

interface ProfileSearchFilterProps {
  filters: Record<string, any>;
  onFilterChange: (filters: Record<string, any>) => void;
  onSearch: () => void;
  loading?: boolean;
  departments?: string[];
  positions?: string[];
  profileTypes?: string[];
  statusOptions?: string[];
}

const ProfileSearchFilter: React.FC<ProfileSearchFilterProps> = ({
  filters,
  onFilterChange,
  onSearch,
  loading = false,
  departments = [],
  positions = [],
  profileTypes = [],
  statusOptions = [],
}) => {
  const searchFields = [
    {
      type: "text" as const,
      name: "fullName",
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
      type: "select" as const,
      name: "position",
      label: "Chức vụ",
      sm: 6,
      md: 3,
      options: positions.map((pos) => ({ value: pos, label: pos })),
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
      name: "profileType",
      label: "Loại hồ sơ",
      sm: 6,
      md: 3,
      options: profileTypes.map((type) => ({ value: type, label: type })),
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <Folder fontSize="small" color="action" />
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
      options: statusOptions.map((status) => ({
        value: status,
        label: status,
      })),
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
      name: "createdDateFrom",
      label: "Từ ngày tạo",
      sm: 6,
      md: 3,
    },
    {
      type: "date" as const,
      name: "createdDateTo",
      label: "Đến ngày tạo",
      sm: 6,
      md: 3,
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
      title="Tìm kiếm hồ sơ"
      filters={filters}
      onFilterChange={handleFieldChange}
      onSearch={onSearch}
      searchFields={searchFields}
      loading={loading}
      searchButtonText="Tìm kiếm"
      showClearButton={true}
    />
  );
};

export default ProfileSearchFilter;

// src/pages/payroll/configuration/allowance/components/AllowanceSearchFilter.tsx
import React from "react";
import {
  Box,
  TextField,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  InputAdornment,
} from "@mui/material";
import { Search, Business, AttachMoney, Public } from "@mui/icons-material";
import SearchFilterCard from "../../../../../components/SearchFilterCard";

interface SearchFilters {
  search: string;
  category: string;
  is_taxable: string;
  is_active: string;
}

interface AllowanceSearchFilterProps {
  filters: SearchFilters;
  onFilterChange: (filters: Partial<SearchFilters>) => void;
  onSearch: () => void;
  loading?: boolean;
}

const AllowanceSearchFilter: React.FC<AllowanceSearchFilterProps> = ({
  filters,
  onFilterChange,
  onSearch,
  loading = false,
}) => {
  const searchFields = [
    {
      type: "text" as const,
      name: "search",
      label: "Tìm kiếm phụ cấp",
      sm: 12,
      md: 4,
      placeholder: "Nhập mã, tên phụ cấp...",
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
      name: "category",
      label: "Nhóm phụ cấp",
      sm: 6,
      md: 2,
      options: [
        { value: "all", label: "Tất cả nhóm" },
        { value: "allowance", label: "Phụ cấp" },
        { value: "deduction", label: "Khấu trừ" },
        { value: "bonus", label: "Thưởng" },
        { value: "other", label: "Khác" },
      ],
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
      name: "is_taxable",
      label: "Loại thuế",
      sm: 6,
      md: 2,
      options: [
        { value: "all", label: "Tất cả loại thuế" },
        { value: "yes", label: "Chịu thuế" },
        { value: "no", label: "Không chịu thuế" },
      ],
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <AttachMoney fontSize="small" color="action" />
          </InputAdornment>
        ),
      },
    },
    {
      type: "select" as const,
      name: "is_active",
      label: "Trạng thái",
      sm: 6,
      md: 2,
      options: [
        { value: "all", label: "Tất cả trạng thái" },
        { value: "active", label: "Đang hoạt động" },
        { value: "inactive", label: "Tạm ngừng" },
      ],
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <Public fontSize="small" color="action" />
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
      title="Tìm kiếm phụ cấp"
      filters={filters}
      onFilterChange={handleFieldChange}
      onSearch={onSearch}
      searchFields={searchFields}
      loading={loading}
      searchButtonText="Tìm kiếm"
    />
  );
};

export default AllowanceSearchFilter;

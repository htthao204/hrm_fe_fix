// src/pages/employees/components/DocumentSearchFilter.tsx
import React from "react";
import { InputAdornment } from "@mui/material";
import {
  Person,
  BusinessCenter,
  Description,
  Search,
  Folder,
} from "@mui/icons-material";
import SearchFilterCard from "../../../../components/SearchFilterCard";

interface DocumentSearchFilterProps {
  filters: Record<string, any>;
  onFilterChange: (filters: Record<string, any>) => void;
  onSearch: () => void;
  loading?: boolean;
  departments?: string[];
  documentTypes?: string[];
  statusOptions?: string[];
}

const DocumentSearchFilter: React.FC<DocumentSearchFilterProps> = ({
  filters,
  onFilterChange,
  onSearch,
  loading = false,
  departments = [],
  documentTypes = [],
  statusOptions = [],
}) => {
  const searchFields = [
    {
      type: "text" as const,
      name: "documentName",
      label: "Tên tài liệu",
      sm: 6,
      md: 3,
      placeholder: "Nhập tên tài liệu...",
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <Description fontSize="small" color="action" />
          </InputAdornment>
        ),
      },
    },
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
      type: "select" as const,
      name: "documentType",
      label: "Loại tài liệu",
      sm: 6,
      md: 3,
      options: documentTypes.map((type) => ({ value: type, label: type })),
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
      name: "uploadDateFrom",
      label: "Từ ngày upload",
      sm: 6,
      md: 3,
    },
    {
      type: "date" as const,
      name: "uploadDateTo",
      label: "Đến ngày upload",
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
      title="Tìm kiếm tài liệu"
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

export default DocumentSearchFilter;

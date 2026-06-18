import React from "react";
import { TextField, MenuItem, InputAdornment } from "@mui/material";
import { BusinessCenter, Person, Search } from "@mui/icons-material";
import SearchFilterCard from "../../../components/SearchFilterCard";

interface DepartmentSearchFilterProps {
  filters: Record<string, any>;
  onFilterChange: (filters: Record<string, any>) => void;
  onSearch: () => void;
  loading?: boolean;
  managers?: string[];
  statuses?: string[];
}

const DepartmentSearchFilter: React.FC<DepartmentSearchFilterProps> = ({
  filters,
  onFilterChange,
  onSearch,
  loading = false,
  managers = [],
  statuses = ["Đang hoạt động", "Tạm ngừng"],
}) => {
  const searchFields = [
    {
      type: "text" as const,
      name: "name",
      label: "Tên phòng ban",
      sm: 6,
      md: 4,
      placeholder: "Nhập tên phòng ban...",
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
      name: "manager",
      label: "Trưởng phòng",
      sm: 6,
      md: 4,
      options: [
        { value: "all", label: "Tất cả trưởng phòng" }, // Dùng "all" thay vì ""
        ...managers.map((manager) => ({ value: manager, label: manager })),
      ],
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
      name: "status",
      label: "Trạng thái",
      sm: 6,
      md: 4,
      options: [
        { value: "all", label: "Tất cả trạng thái" }, // Dùng "all" thay vì ""
        ...statuses.map((status) => ({ value: status, label: status })),
      ],
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <Search fontSize="small" color="action" />
          </InputAdornment>
        ),
      },
    },
  ];

  const handleFieldChange = (fieldName: string, value: any): void => {
    onFilterChange({
      ...filters,
      [fieldName]: value === "all" ? "" : value, // Chuyển "all" thành ""
    });
  };

  return (
    <SearchFilterCard
      title="Tìm kiếm phòng ban"
      filters={{
        ...filters,
        manager: filters.manager === "" ? "all" : filters.manager, // Chuyển "" thành "all" để hiển thị
        status: filters.status === "" ? "all" : filters.status, // Chuyển "" thành "all" để hiển thị
      }}
      onFilterChange={handleFieldChange}
      onSearch={onSearch}
      searchFields={searchFields}
      loading={loading}
      searchButtonText="Tìm kiếm"
    />
  );
};

export default DepartmentSearchFilter;

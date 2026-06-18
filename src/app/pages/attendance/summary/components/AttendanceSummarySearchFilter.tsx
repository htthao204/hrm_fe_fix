// components/AttendanceSummarySearchFilter.tsx - VERSION WITH COLORED CHIPS
import React from "react";
import { TextField, MenuItem, InputAdornment, Box, Chip } from "@mui/material";
import {
  CalendarMonth,
  BusinessCenter,
  TrendingUp,
  Search,
} from "@mui/icons-material";
import SearchFilterCard from "../../../../components/SearchFilterCard";

interface SearchFilterProps {
  filters: Record<string, any>;
  onFilterChange: (filters: Record<string, any>) => void;
  onSearch: () => void;
  loading: boolean;
  departments: string[];
  periods: Array<{ value: string; label: string }>;
  statuses: Array<{ value: string; label: string; color: string }>;
}

const AttendanceSummarySearchFilter: React.FC<SearchFilterProps> = ({
  filters,
  onFilterChange,
  onSearch,
  loading,
  departments,
  periods,
  statuses,
}) => {
  console.log("📊 Filter period received:", filters.period);
  console.log("📊 Available periods:", periods);

  // Tìm label cho period hiện tại
  const currentPeriod = periods.find((p) => p.value === filters.period);
  console.log("📊 Current period found:", currentPeriod);

  const searchFields = [
    {
      type: "select" as const,
      name: "period",
      label: "Kỳ chấm công",
      sm: 6,
      md: 3,
      options: periods.map((period) => ({
        value: period.value,
        label: period.label,
      })),
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <CalendarMonth fontSize="small" color="action" />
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
        ...departments.map((dept) => ({ value: dept, label: dept })),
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
      md: 2,
      options: [
        { value: "all", label: "Tất cả trạng thái" },
        ...statuses.map((status) => ({
          value: status.value,
          label: (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Box
                sx={{
                  width: 12,
                  height: 12,
                  borderRadius: "50%",
                  backgroundColor: status.color,
                }}
              />
              {status.label}
            </Box>
          ),
        })),
      ],
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <TrendingUp fontSize="small" color="action" />
          </InputAdornment>
        ),
      },
    },
    {
      type: "select" as const,
      name: "viewType",
      label: "Loại xem",
      sm: 6,
      md: 2,
      options: [
        { value: "monthly", label: "Theo tháng" },
        { value: "weekly", label: "Theo tuần" },
        { value: "daily", label: "Theo ngày" },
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
    // DEBUG: Kiểm tra khi thay đổi period
    if (fieldName === "period") {
      console.log("🔄 Period changed from:", filters.period, "to:", value);
    }

    onFilterChange({
      ...filters,
      [fieldName]: value === "all" ? "" : value,
    });
  };

  // Chuyển đổi filters để hiển thị "all" thay vì ""
  const displayFilters = {
    ...filters,
    department: filters.department === "" ? "all" : filters.department,
    status: filters.status === "" ? "all" : filters.status,
  };

  // Tạo custom active filters với màu sắc
  const customActiveFilters = () => {
    const filters = [];

    if (displayFilters.department && displayFilters.department !== "all") {
      filters.push(
        <Chip
          key="department"
          label={`Phòng ban: ${displayFilters.department}`}
          size="small"
          onDelete={() => handleFieldChange("department", "all")}
          color="primary"
          variant="outlined"
        />
      );
    }

    if (displayFilters.status && displayFilters.status !== "all") {
      const statusInfo = statuses.find(
        (s) => s.value === displayFilters.status
      );
      filters.push(
        <Chip
          key="status"
          label={`Trạng thái: ${statusInfo?.label || displayFilters.status}`}
          size="small"
          onDelete={() => handleFieldChange("status", "all")}
          sx={{
            backgroundColor: statusInfo ? `${statusInfo.color}20` : undefined,
            color: statusInfo ? statusInfo.color : undefined,
            borderColor: statusInfo ? statusInfo.color : undefined,
          }}
        />
      );
    }

    // Thêm filter cho period
    if (displayFilters.period) {
      const periodInfo = periods.find((p) => p.value === displayFilters.period);
      if (periodInfo) {
        filters.push(
          <Chip
            key="period"
            label={`Kỳ: ${periodInfo.label}`}
            size="small"
            onDelete={() => {}}
            color="info"
            variant="outlined"
          />
        );
      }
    }

    return filters;
  };

  return (
    <SearchFilterCard
      title="Tìm kiếm báo cáo chấm công"
      filters={displayFilters}
      onFilterChange={handleFieldChange}
      onSearch={onSearch}
      searchFields={searchFields}
      loading={loading}
      searchButtonText={loading ? "Đang tìm..." : "Tìm kiếm"}
      showActiveFilters={true}
      customActiveFilters={customActiveFilters()}
    />
  );
};

export default AttendanceSummarySearchFilter;

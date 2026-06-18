// src/pages/attendance-history/components/AttendanceHistorySearchFilter.tsx
import { InputAdornment } from "@mui/material";
import { Search, Person, Business, Event, Schedule } from "@mui/icons-material";
import SearchFilterCard from "../../../../components/SearchFilterCard";

interface Status {
  value: string;
  label: string;
  color: string;
}

interface Props {
  filters: Record<string, any>;
  onFilterChange: (filters: Record<string, any>) => void;
  onSearch: () => void;
  loading?: boolean;
  departments: string[];
  statuses: Status[];
}

export default function AttendanceHistorySearchFilter({
  filters,
  onFilterChange,
  onSearch,
  loading = false,
  departments,
  statuses,
}: Props) {
  const searchFields = [
    {
      type: "text" as const,
      name: "employeeName",
      label: "Tên nhân viên",
      sm: 12,
      md: 3,
      placeholder: "Nhập tên nhân viên...",
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <Person fontSize="small" />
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
        { value: "", label: "Tất cả phòng ban" },
        ...departments.map((dept) => ({ value: dept, label: dept })),
      ],
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <Business fontSize="small" />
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
        { value: "", label: "Tất cả trạng thái" },
        ...statuses.map((status) => ({
          value: status.value,
          label: status.label,
        })),
      ],
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <Schedule fontSize="small" />
          </InputAdornment>
        ),
      },
    },
    {
      type: "date" as const,
      name: "startDate",
      label: "Từ ngày",
      sm: 6,
      md: 3,
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <Event fontSize="small" />
          </InputAdornment>
        ),
      },
    },
    {
      type: "date" as const,
      name: "endDate",
      label: "Đến ngày",
      sm: 6,
      md: 3,
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <Event fontSize="small" />
          </InputAdornment>
        ),
      },
    },
  ];

  const handleChange = (field: string, value: any) => {
    onFilterChange({ ...filters, [field]: value });
  };

  return (
    <SearchFilterCard
      title="Tìm kiếm lịch sử chấm công"
      filters={filters}
      onFilterChange={handleChange}
      onSearch={onSearch}
      searchFields={searchFields}
      loading={loading}
      searchButtonText="Tìm kiếm"
    />
  );
}

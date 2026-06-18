// src/pages/holiday/components/HolidaySearchFilter.tsx
import { InputAdornment } from "@mui/material";
import { Search, CalendarMonth, Public } from "@mui/icons-material";
import SearchFilterCard from "../../../../components/SearchFilterCard";

interface Props {
  filters: Record<string, any>;
  onFilterChange: (f: Record<string, any>) => void;
  onSearch: () => void;
  loading?: boolean;
  years: number[];
  holidayTypes: {
    value: string;
    label: string;
    icon: React.ReactNode;
    color: string;
  }[];
}

export default function HolidaySearchFilter({
  filters,
  onFilterChange,
  onSearch,
  loading = false,
  years,
  holidayTypes,
}: Props) {
  const fields = [
    {
      type: "text" as const,
      name: "name",
      label: "Tên ngày lễ",
      sm: 12,
      md: 4,
      placeholder: "Nhập tên...",
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <Search fontSize="small" />
          </InputAdornment>
        ),
      },
    },
    {
      type: "select" as const,
      name: "year",
      label: "Năm",
      sm: 6,
      md: 3,
      options: years.map((y) => ({ value: y.toString(), label: `Năm ${y}` })),
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <CalendarMonth fontSize="small" />
          </InputAdornment>
        ),
      },
    },
    {
      type: "select" as const,
      name: "type",
      label: "Loại",
      sm: 6,
      md: 3,
      options: [
        { value: "all", label: "Tất cả loại" },
        ...holidayTypes.map((t) => ({ value: t.value, label: t.label })),
      ],
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <Public fontSize="small" />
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
      title="Tìm kiếm ngày lễ"
      filters={filters}
      onFilterChange={handleChange}
      onSearch={onSearch}
      searchFields={fields}
      loading={loading}
      searchButtonText="Tìm kiếm"
    />
  );
}

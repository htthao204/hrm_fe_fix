// src/pages/employees/components/ContractSearchFilter.tsx
import React, { useState, useEffect } from "react";
import { InputAdornment } from "@mui/material";
import {
  Person,
  BusinessCenter,
  Description,
  Search,
} from "@mui/icons-material";
import SearchFilterCard from "../../../../components/SearchFilterCard";
import departmentApi from "../../../../../api/departmentApi";
import positionApi from "../../../../../api/positionApi";

interface ContractSearchFilterProps {
  filters: Record<string, any>;
  onFilterChange: (filters: Record<string, any>) => void;
  onSearch: () => void;
  loading?: boolean;
  contractTypes?: string[];
  statusOptions?: string[];
}

interface Department {
  id: number;
  name: string;
  code?: string;
}

interface Position {
  id: number;
  name: string;
  code?: string;
}

const ContractSearchFilter: React.FC<ContractSearchFilterProps> = ({
  filters,
  onFilterChange,
  onSearch,
  loading = false,
  contractTypes = [],
  statusOptions = [],
}) => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // Fetch departments và positions từ API
  useEffect(() => {
    fetchDropdownData();
  }, []);

  const fetchDropdownData = async () => {
    setLoadingData(true);
    try {
      // Gọi API để lấy danh sách phòng ban
      const deptResponse = await departmentApi.getAll();
      const deptData = deptResponse.data.data || deptResponse.data || [];
      setDepartments(Array.isArray(deptData) ? deptData : []);

      // Gọi API để lấy danh sách chức vụ
      const posResponse = await positionApi.getAllWithoutPagination();
      const posData = posResponse.data.data || posResponse.data || [];
      setPositions(Array.isArray(posData) ? posData : []);
    } catch (error) {
      console.error("Lỗi khi fetch dropdown data:", error);
      setDepartments([]);
      setPositions([]);
    } finally {
      setLoadingData(false);
    }
  };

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
      options: [
        { value: "all", label: "Tất cả phòng ban" },
        ...departments.map((dept) => ({
          value: dept.id.toString(),
          label: dept.name,
        })),
      ],
      loading: loadingData,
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
      options: [
        { value: "all", label: "Tất cả chức vụ" },
        ...positions.map((pos) => ({
          value: pos.id.toString(),
          label: pos.name,
        })),
      ],
      loading: loadingData,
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
      name: "contractType",
      label: "Loại hợp đồng",
      sm: 6,
      md: 3,
      options: [
        { value: "all", label: "Tất cả loại hợp đồng" },
        ...contractTypes.map((type) => ({ value: type, label: type })),
      ],
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <Description fontSize="small" color="action" />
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
        ...statusOptions.map((status) => ({
          value: status,
          label: status,
        })),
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
      type: "date" as const,
      name: "startDateFrom",
      label: "Từ ngày bắt đầu",
      sm: 6,
      md: 3,
    },
    {
      type: "date" as const,
      name: "startDateTo",
      label: "Đến ngày bắt đầu",
      sm: 6,
      md: 3,
    },
    {
      type: "date" as const,
      name: "endDateFrom",
      label: "Từ ngày kết thúc",
      sm: 6,
      md: 3,
    },
    {
      type: "date" as const,
      name: "endDateTo",
      label: "Đến ngày kết thúc",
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
      title="Tìm kiếm hợp đồng"
      filters={filters}
      onFilterChange={handleFieldChange}
      onSearch={onSearch}
      searchFields={searchFields}
      loading={loading || loadingData}
      searchButtonText="Tìm kiếm"
      showClearButton={true}
    />
  );
};

export default ContractSearchFilter;

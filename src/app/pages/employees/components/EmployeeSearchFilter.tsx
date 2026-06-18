import React, { useState, useEffect } from "react";
import { InputAdornment } from "@mui/material";
import { Person, BusinessCenter, Search, Work } from "@mui/icons-material";
import SearchFilterCard from "../../../components/SearchFilterCard";
import { departmentApi } from "../../../../api/departmentApi";
import { positionApi } from "../../../../api/positionApi";

interface EmployeeSearchFilterProps {
  filters: Record<string, any>;
  onFilterChange: (filters: Record<string, any>) => void;
  onSearch: () => void;
  loading?: boolean;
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

const EmployeeSearchFilter: React.FC<EmployeeSearchFilterProps> = ({
  filters,
  onFilterChange,
  onSearch,
  loading = false,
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
      console.log("vi tri:", posData);
      setPositions(Array.isArray(posData) ? posData : []);
    } catch (error) {
      console.error("Lỗi khi fetch dropdown data:", error);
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
      name: "departmentId",
      label: "Phòng ban",
      sm: 6,
      md: 3,
      options: [
        { value: "all", label: "Tất cả phòng ban" }, // 👈 Đổi từ "" thành "all"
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
      name: "positionId",
      label: "Chức vụ",
      sm: 6,
      md: 3,
      options: [
        { value: "all", label: "Tất cả chức vụ" }, // 👈 Đổi từ "" thành "all"
        ...positions.map((pos) => ({
          value: pos.id.toString(),
          label: pos.name,
        })),
      ],
      loading: loadingData,
      InputProps: {
        startAdornment: (
          <InputAdornment position="start">
            <Work fontSize="small" color="action" />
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
        { value: "active", label: "Đang làm việc" },
        { value: "inactive", label: "Ngừng làm việc" },
        { value: "suspended", label: "Tạm ngừng" },
        { value: "terminated", label: "Đã nghỉ" },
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
      [fieldName]: value,
    });
  };

  return (
    <SearchFilterCard
      title="Tìm kiếm nhân viên"
      filters={filters}
      onFilterChange={handleFieldChange}
      onSearch={onSearch}
      searchFields={searchFields}
      loading={loading || loadingData}
      searchButtonText="Tìm kiếm"
    />
  );
};

export default EmployeeSearchFilter;

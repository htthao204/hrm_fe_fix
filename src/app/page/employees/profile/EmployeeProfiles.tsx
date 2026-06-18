// src/pages/employees/components/EmployeeProfiles.tsx
import { useEffect, useMemo, useState } from "react";
import { Box, Card, CardContent, Typography, Button } from "@mui/material";
import { Add, Download, Upload } from "@mui/icons-material";
import PaginationComponent from "../../../components/pagination";
import TableComponent from "../../../components/table";

import "./EmployeeProfiles.css";
import ProfileToolbar from "./components/ProfileToolbar";
import ProfileSearchFilter from "./components/ProfileSearchFilter";
import { employeeApi } from "../../../../api/employeeApi";

interface MappedProfile {
  stt: number;
  profileId: string;
  employeeId: string;
  fullName: string;
  department: string;
  position: string;
  profileType: string;
  status: string;
  createdDate: string;
  updatedDate: string;
  documentCount: number;
}

interface SearchFilters {
  fullName: string;
  department: string;
  position: string;
  profileType: string;
  status: string;
}

export default function EmployeeProfiles() {
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [open, setOpen] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [profiles, setProfiles] = useState<MappedProfile[]>([]);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [openDetail, setOpenDetail] = useState<boolean>(false);
  const [selectedProfile, setSelectedProfile] = useState<MappedProfile | null>(
    null
  );
  const [searchFilters, setSearchFilters] = useState<SearchFilters>({
    fullName: "",
    department: "",
    position: "",
    profileType: "",
    status: "",
  });
  const [searchLoading, setSearchLoading] = useState<boolean>(false);

  const departments: string[] = [
    "Mobile",
    "Game",
    "Web",
    "Design",
    "Marketing",
  ];
  const positions: string[] = [
    "Developer",
    "Designer",
    "Manager",
    "HR",
    "Tester",
  ];
  const profileTypes: string[] = [
    "Hồ sơ ứng tuyển",
    "Hồ sơ thử việc",
    "Hồ sơ chính thức",
    "Hồ sơ thăng chức",
  ];
  const statusOptions: string[] = [
    "Đang xử lý",
    "Đã duyệt",
    "Từ chối",
    "Chờ bổ sung",
  ];

  const columns = [
    { id: "stt", label: "STT", sortable: true, width: 80 },
    { id: "profileId", label: "Mã hồ sơ", sortable: true, width: 120 },
    { id: "employeeId", label: "Mã NV", sortable: true, width: 100 },
    { id: "fullName", label: "Họ và tên", sortable: true, width: 200 },
    { id: "department", label: "Phòng ban", sortable: true, width: 150 },
    { id: "position", label: "Chức vụ", sortable: true, width: 150 },
    { id: "profileType", label: "Loại hồ sơ", sortable: true, width: 150 },
    { id: "status", label: "Trạng thái", sortable: true, width: 130 },
    { id: "documentCount", label: "Số tài liệu", sortable: true, width: 120 },
    { id: "createdDate", label: "Ngày tạo", sortable: true, width: 120 },
    { id: "updatedDate", label: "Cập nhật", sortable: true, width: 120 },
    { id: "actions", label: "Thao tác", sortable: false, width: 150 },
  ];

  const handleRowClick = (profile: MappedProfile): void => {
    setSelectedProfile(profile);
    setOpenDetail(true);
  };

  const mapProfiles = (data: any[]): MappedProfile[] => {
    return data.map((item, index) => ({
      stt: (page - 1) * pageSize + index + 1,
      profileId: item.profileCode || `HS${item.id.toString().padStart(3, "0")}`,
      employeeId:
        item.employee?.employeeCode ||
        `NV${item.employeeId.toString().padStart(3, "0")}`,
      fullName: item.employee?.fullName || "Chưa cập nhật",
      department: item.employee?.department?.name || "Chưa cập nhật",
      position: item.employee?.position?.name || "Chưa cập nhật",
      profileType: item.type || "Chưa cập nhật",
      status:
        item.status === "pending"
          ? "Đang xử lý"
          : item.status === "approved"
          ? "Đã duyệt"
          : item.status === "rejected"
          ? "Từ chối"
          : "Chờ bổ sung",
      createdDate: item.createdDate
        ? new Date(item.createdDate).toLocaleDateString("vi-VN")
        : "Chưa cập nhật",
      updatedDate: item.updatedDate
        ? new Date(item.updatedDate).toLocaleDateString("vi-VN")
        : "Chưa cập nhật",
      documentCount: item.documents?.length || 0,
    }));
  };

  const fetchProfiles = async (
    page: number,
    size: number,
    filters: Partial<SearchFilters> = {}
  ): Promise<void> => {
    setLoading(true);
    try {
      const apiFilters = {
        search: filters.fullName,
        department: filters.department,
        position: filters.position,
        profileType: filters.profileType,
        status:
          filters.status === "Đang xử lý"
            ? "pending"
            : filters.status === "Đã duyệt"
            ? "approved"
            : filters.status === "Từ chối"
            ? "rejected"
            : "waiting",
      };

      const res = await employeeApi.getAll(page, size, apiFilters);
      const responseData = res.data;

      if (responseData.success) {
        const rawData = responseData.data.data || [];
        const total =
          responseData.data.pagination?.totalItems || rawData.length;

        const mappedData = mapProfiles(rawData);
        setProfiles(mappedData);
        setTotalItems(total);
      } else {
        console.error("API error:", responseData.message);
        setProfiles([]);
        setTotalItems(0);
      }
    } catch (error) {
      console.error("Lỗi khi tải danh sách hồ sơ:", error);
      setProfiles([]);
      setTotalItems(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfiles(page, pageSize, searchFilters);
  }, [page, pageSize]);

  const handleSearch = async (): Promise<void> => {
    setSearchLoading(true);
    setPage(1);
    await fetchProfiles(1, pageSize, searchFilters);
    setSearchLoading(false);
  };

  const handleFilterChange = (newFilters: Record<string, any>): void => {
    setSearchFilters(newFilters as SearchFilters);
  };

  const handlePageChange = (newPage: number): void => {
    setPage(newPage);
  };

  const sortedProfiles = useMemo((): MappedProfile[] => {
    const data = [...profiles];
    if (sortColumn) {
      data.sort((a: MappedProfile, b: MappedProfile) => {
        const isAsc = sortDirection === "asc";
        const aValue = a[sortColumn as keyof MappedProfile];
        const bValue = b[sortColumn as keyof MappedProfile];

        if (aValue < bValue) return isAsc ? -1 : 1;
        if (aValue > bValue) return isAsc ? 1 : -1;
        return 0;
      });
    }
    return data;
  }, [profiles, sortColumn, sortDirection]);

  const handleSort = (columnId: string): void => {
    if (sortColumn === columnId) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(columnId);
      setSortDirection("asc");
    }
  };

  const handleEdit = (profile: MappedProfile): void => {
    console.log("Sửa hồ sơ:", profile);
    setOpen(true);
  };

  const handleDelete = async (profile: MappedProfile): Promise<void> => {
    if (window.confirm(`Bạn có chắc muốn xóa hồ sơ ${profile.profileId}?`)) {
      try {
        const profileId = parseInt(profile.profileId.replace("HS", ""));
        await employeeApi.delete(profileId);
        fetchProfiles(page, pageSize, searchFilters);
        console.log("Đã xóa hồ sơ:", profile.profileId);
      } catch (error) {
        console.error("Lỗi khi xóa hồ sơ:", error);
        alert("Không thể xóa hồ sơ. Vui lòng thử lại!");
      }
    }
  };

  const handleCreateSuccess = () => {
    fetchProfiles(page, pageSize, searchFilters);
  };

  const toolbarActions: React.ReactNode = (
    <>
      <Button variant="outlined" startIcon={<Upload />} size="medium">
        Nhập file
      </Button>
      <Button variant="outlined" startIcon={<Download />} size="medium">
        Xuất file
      </Button>
      <Button
        variant="contained"
        startIcon={<Add />}
        size="medium"
        onClick={() => setOpen(true)}
      >
        Thêm hồ sơ
      </Button>
    </>
  );

  if (loading && page === 1) {
    return <Box className="profile-loading">Đang tải dữ liệu hồ sơ...</Box>;
  }

  return (
    <Box className="profile-container">
      <ProfileToolbar
        title="Quản lý hồ sơ nhân viên"
        actions={toolbarActions}
      />

      <ProfileSearchFilter
        filters={searchFilters}
        onFilterChange={handleFilterChange}
        onSearch={handleSearch}
        loading={searchLoading}
        departments={departments}
        positions={positions}
        profileTypes={profileTypes}
        statusOptions={statusOptions}
      />

      <Box className="profile-content">
        <Box className="profile-main">
          <Box className="profile-layout">
            <Box className="profile-table-container">
              <TableComponent
                columns={columns}
                data={sortedProfiles}
                sortColumn={sortColumn || undefined}
                sortDirection={sortDirection}
                onSort={handleSort}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onRowClick={handleRowClick}
                style={{ minWidth: "1200px" }}
              />
            </Box>

            <Box className="profile-pagination">
              <PaginationComponent
                page={page}
                pageSize={pageSize}
                total={totalItems}
                onChange={handlePageChange}
              />
            </Box>
          </Box>
        </Box>
      </Box>

      {/* <ProfileAddModal
        open={open}
        setOpen={setOpen}
        onReload={handleCreateSuccess}
      />

      <ProfileDetailModal
        open={openDetail}
        setOpen={setOpenDetail}
        profile={selectedProfile}
      /> */}
    </Box>
  );
}

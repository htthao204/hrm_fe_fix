// src/pages/employee/MyLeaveRequestsPage.tsx
import React, { useState, useEffect, useMemo } from "react";
import { Box, Card, CardContent, Button, Alert } from "@mui/material";
import { Refresh } from "@mui/icons-material";
import PageToolbar from "../../../../components/PageToolbar";
import SearchFilterCard from "../../../../components/SearchFilterCard";
import EnhancedPagination from "../../../../components/EnhancedPagination";
import MyLeaveTable from "./MyLeaveTable";
import "./MyLeaveRequestsPage.css";
import leaveApi, { type LeaveRequest } from "../../../../../api/leaveApi";
import { useAuth } from "../../../../contexts/AuthContext";
import LeaveDetailModal from "../../../../pages/leave-request/components/leave-detail";

interface MappedLeave {
  id: string;
  stt: number;
  leaveTypeName: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: string;
  createdAt: string;
  totalDays: number;
}

export default function MyLeaveRequestsPage() {
  const [leaves, setLeaves] = useState<MappedLeave[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [selectedLeave, setSelectedLeave] = useState<LeaveRequest | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const { employee } = useAuth();

  const [filters, setFilters] = useState({
    status: "all",
    startDate: "",
    endDate: "",
    leaveType: "all",
  });

  const statusOptions = [
    { value: "all", label: "Tất cả trạng thái" },
    { value: "Chờ duyệt", label: "Chờ duyệt" },
    { value: "Đã duyệt", label: "Đã duyệt" },
    { value: "Từ chối", label: "Từ chối" },
    { value: "Đã hủy", label: "Đã hủy" },
  ];

  const searchFields = [
    {
      type: "select" as const,
      name: "status",
      label: "Trạng thái",
      sm: 6,
      md: 3,
      options: statusOptions,
    },
    {
      type: "date" as const,
      name: "startDate",
      label: "Từ ngày",
      sm: 6,
      md: 3,
    },
    {
      type: "date" as const,
      name: "endDate",
      label: "Đến ngày",
      sm: 6,
      md: 3,
    },
  ];

  const mapLeaveData = (data: LeaveRequest[]): MappedLeave[] => {
    return data.map((leave, index) => ({
      id: leave.id.toString(),
      stt: (currentPage - 1) * pageSize + index + 1,
      leaveTypeName: leave.leaveType?.name || "",
      startDate: leave.startDate,
      endDate: leave.endDate,
      reason: leave.reason || "Không có lý do",
      status:
        leave.status === "pending"
          ? "Chờ duyệt"
          : leave.status === "approved"
          ? "Đã duyệt"
          : leave.status === "rejected"
          ? "Từ chối"
          : leave.status === "cancelled"
          ? "Đã hủy"
          : "Không xác định",
      createdAt: leave.createdAt || "",
      totalDays: leave.totalDays || 0,
    }));
  };

  const fetchMyLeaves = async () => {
    setLoading(true);
    setError(null);

    try {
      const apiFilters: any = {
        page: currentPage,
        pageSize,
        employeeId: employee?.id,
      };

      if (filters.status && filters.status !== "all") {
        const statusMap: { [key: string]: string } = {
          "Chờ duyệt": "pending",
          "Đã duyệt": "approved",
          "Từ chối": "rejected",
          "Đã hủy": "cancelled",
        };
        apiFilters.status = statusMap[filters.status] || filters.status;
      }

      if (filters.startDate) apiFilters.startDate = filters.startDate;
      if (filters.endDate) apiFilters.endDate = filters.endDate;

      const response = await leaveApi.getByFilter(apiFilters);

      if (response.data.success) {
        const rawData = response.data.data.data || [];
        const totalItems = response.data.totalItems || rawData.length;

        const mappedData = mapLeaveData(rawData);
        setLeaves(mappedData);
        setTotal(totalItems);
      } else {
        setError(response.data.errorMessage || "Lỗi khi tải dữ liệu");
        setLeaves([]);
        setTotal(0);
      }
    } catch (error: any) {
      console.error("Lỗi khi tải danh sách đơn nghỉ:", error);
      setError(
        error.response?.data?.errorMessage || "Lỗi kết nối khi tải dữ liệu"
      );
      setLeaves([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyLeaves();
  }, [currentPage, pageSize]);

  const handleSearch = () => {
    setCurrentPage(1);
    fetchMyLeaves();
  };

  const handleFilterChange = (fieldName: string, value: any) => {
    const processedValue = value === "all" ? "" : value;
    setFilters((prev) => ({
      ...prev,
      [fieldName]: processedValue,
    }));
  };

  const handleViewDetail = async (row: MappedLeave) => {
    try {
      const response = await leaveApi.getById(parseInt(row.id));
      if (response.data.success) {
        setSelectedLeave(response.data.data);
        setDetailOpen(true);
      } else {
        setError("Không thể tải chi tiết đơn nghỉ");
      }
    } catch (error) {
      console.error("Lỗi khi tải chi tiết đơn nghỉ:", error);
      setError("Lỗi khi tải chi tiết đơn nghỉ");
    }
  };

  const handleCancelLeave = async (row: MappedLeave) => {
    if (window.confirm(`Bạn có chắc muốn hủy đơn nghỉ phép này?`)) {
      try {
        const response = await leaveApi.cancel(parseInt(row.id));
        if (response.data.success) {
          fetchMyLeaves();
          setError(null);
        } else {
          setError(response.data.errorMessage || "Lỗi khi hủy đơn nghỉ");
        }
      } catch (error: any) {
        console.error("Lỗi khi hủy đơn nghỉ:", error);
        setError(error.response?.data?.errorMessage || "Lỗi khi hủy đơn nghỉ");
      }
    }
  };

  const handlePageChange = (page: number, newPageSize?: number) => {
    setCurrentPage(page);
    if (newPageSize && newPageSize !== pageSize) {
      setPageSize(newPageSize);
      setCurrentPage(1);
    }
  };

  const handleShowSizeChange = (current: number, newSize: number) => {
    setPageSize(newSize);
    setCurrentPage(1);
  };

  const displayFilters = {
    ...filters,
    status: filters.status === "" ? "all" : filters.status,
  };

  return (
    <Box className="my-leaves-container">
      <Box sx={{ marginLeft: 2 }}>
        <PageToolbar
          breadcrumbs={[
            { label: "Trang chủ", href: "/employee/dashboard" },
            { label: "Nghỉ phép", href: "/employee/my-leave-requests" },
            { label: "Đơn đã gửi", active: true },
          ]}
          actions={
            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={fetchMyLeaves}
              disabled={loading}
              size="medium"
              sx={{ mr: 3 }}
            >
              Làm mới
            </Button>
          }
        />
      </Box>

      <Card
        sx={{
          borderRadius: 2,
        }}
      >
        <CardContent sx={{ p: 3 }}>
          {error && (
            <Alert
              severity="error"
              sx={{ mb: 3 }}
              onClose={() => setError(null)}
            >
              {error}
            </Alert>
          )}

          <SearchFilterCard
            title="Tìm kiếm đơn nghỉ phép"
            filters={displayFilters}
            onFilterChange={handleFilterChange}
            onSearch={handleSearch}
            searchFields={searchFields}
            loading={loading}
            searchButtonText="Tìm kiếm"
          />

          {/* Table Component */}
          <Box sx={{ mt: 3 }}>
            <MyLeaveTable
              data={leaves}
              loading={loading}
              onViewDetail={handleViewDetail}
              onCancelLeave={handleCancelLeave}
              onRowClick={handleViewDetail}
            />
          </Box>

          {/* Enhanced Pagination */}
          {total > 0 && (
            <Box className="pagination" sx={{ mt: 3 }}>
              <EnhancedPagination
                current={currentPage}
                pageSize={pageSize}
                total={total}
                showSizeChanger={true}
                showQuickJumper={true}
                showTotal={true}
                showPageControls={true}
                pageSizeOptions={["10", "20", "50", "100"]}
                size="default"
                align="space-between"
                theme="default"
                onPageChange={handlePageChange}
                onShowSizeChange={handleShowSizeChange}
                style={{ padding: "16px 0" }}
              />
            </Box>
          )}
        </CardContent>
      </Card>

      <LeaveDetailModal
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        leave={selectedLeave}
        readOnly={true}
      />
    </Box>
  );
}

// src/app/pages/approval/components/OvertimeTabContent.tsx
import { useState, useEffect } from "react";
import { Box, CircularProgress } from "@mui/material";
import { overtimeApprovalApi } from "../../../../../api/approvalApi";
import {
  approveOvertimeRequestWithTransaction,
  bulkApproveOvertimeRequests,
  approveAllOvertimeRequests,
} from "../../../../../api/overtimeRequestApi"; // Import API mới
import OvertimeApprovalTable from "./OvertimeApprovalTable";
import OvertimeSearchFilter from "./OvertimeSearchFilter";
import type { OvertimeRecord } from "../../../../../types/overtimeRulesType";

interface OvertimeTabContentProps {
  searchFilters: any;
  onFilterChange: (filters: any) => void;
  selectedRows: string[];
  onSelectedRowsChange: (rows: string[]) => void;
  onViewDetail: (record: any) => void;
  onApprove: (record: any) => void;
  onReject: (record: any) => void;
  showAlert: (type: "success" | "error", message: string) => void;
  onBulkApprove?: (ids: number[]) => Promise<void>; // Thêm prop mới
  onBulkReject?: (ids: number[]) => Promise<void>; // Thêm prop mới
}

export default function OvertimeTabContent({
  searchFilters,
  onFilterChange,
  selectedRows,
  onSelectedRowsChange,
  onViewDetail,
  onApprove,
  onReject,
  showAlert,
  onBulkApprove,
  onBulkReject,
}: OvertimeTabContentProps) {
  const [overtimeData, setOvertimeData] = useState<OvertimeRecord[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [loading, setLoading] = useState<boolean>(false);
  const [searchLoading, setSearchLoading] = useState<boolean>(false);
  const [approvingIds, setApprovingIds] = useState<number[]>([]); // Theo dõi các ID đang phê duyệt

  // SỬA LẠI hàm mapApiToOvertimeRecord trong OvertimeTabContent.tsx
  const mapApiToOvertimeRecord = (apiData: any): OvertimeRecord => {
    // Tính toán hourly rate và amount
    const baseSalary = 5000000; // Giả định lương cơ bản 5,000,000 VND
    const standardHours = 8 * 22; // 8h/ngày * 22 ngày
    const hourlyRate = baseSalary / standardHours;
    const multiplier = 1.5; // Hệ số làm thêm
    const totalHours = parseFloat(apiData.total_hours) || 0;
    const calculatedAmount = totalHours * hourlyRate * multiplier;

    return {
      id: apiData.id.toString(),
      employeeId: apiData.employee_id,
      employeeName: apiData.overtimeEmployee?.fullName || "N/A",
      employeeCode: apiData.overtimeEmployee?.employeeCode || "N/A",
      department: apiData.overtimeEmployee?.departmentId
        ? `Phòng ban ${apiData.overtimeEmployee.departmentId}`
        : "Chưa có dữ liệu",
      position: apiData.overtimeEmployee?.positionId
        ? `Vị trí ${apiData.overtimeEmployee.positionId}`
        : "N/A",

      // Thông tin ca làm
      workShiftId: apiData.work_shift_id,
      shiftName: apiData.overtimeWorkShift?.name || "N/A",
      overtimeDate: apiData.overtime_date,
      startTime: apiData.start_time,
      endTime: apiData.end_time,
      totalHours: totalHours,
      actualHours: apiData.actual_hours
        ? parseFloat(apiData.actual_hours)
        : undefined,

      // Tính toán lương
      multiplier: multiplier,
      calculatedAmount: calculatedAmount,
      baseSalary: baseSalary,
      hourlyRate: hourlyRate,

      // Trạng thái
      reason: apiData.reason || "",
      status: apiData.status,
      approvedBy: apiData.approved_by || undefined,
      approverName: apiData.approved_by ? "Đã duyệt" : undefined,
      approvedAt: apiData.approved_at || undefined,

      // Metadata
      notes: apiData.notes || undefined,
      attachment: apiData.attachment,
      projectCode: apiData.project_code,
      taskDescription: apiData.task_description,

      // Timestamps
      createdAt: apiData.createdAt,
      updatedAt: apiData.updatedAt,
      submittedAt: apiData.createdAt,
    };
  };

  // ================================
  // 🔹 HÀM PHÊ DUYỆT - THÊM VÀO ĐÂY
  // ================================

  // Phê duyệt 1 bản ghi
  const handleApproveSingle = async (record: OvertimeRecord): Promise<void> => {
    try {
      setApprovingIds((prev) => [...prev, parseInt(record.id)]);

      const approverId = 1; // Lấy từ context/auth thực tế

      const result = await approveOvertimeRequestWithTransaction(
        parseInt(record.id),
        approverId,
        "Phê duyệt yêu cầu tăng ca"
      );

      if (result.data.success) {
        showAlert("success", "Phê duyệt yêu cầu tăng ca thành công!");

        // Refresh data
        await fetchRecords(searchFilters);

        // Gọi callback từ parent nếu có
        if (onApprove) {
          onApprove(record);
        }
      } else {
        throw new Error(result.data.message || "Phê duyệt thất bại");
      }
    } catch (error: any) {
      console.error("Lỗi khi phê duyệt:", error);
      showAlert(
        "error",
        error.response?.data?.message ||
          "Không thể phê duyệt. Vui lòng thử lại!"
      );
    } finally {
      setApprovingIds((prev) =>
        prev.filter((id) => id !== parseInt(record.id))
      );
    }
  };

  // Phê duyệt nhiều bản ghi
  const handleBulkApprove = async (ids: number[]): Promise<void> => {
    try {
      setApprovingIds((prev) => [...prev, ...ids]);

      const approverId = 1; // Lấy từ context/auth thực tế

      const result = await bulkApproveOvertimeRequests({
        ids,
        approverId,
        notes: "Phê duyệt hàng loạt yêu cầu tăng ca",
      });

      if (result.data.success) {
        showAlert(
          "success",
          `Đã phê duyệt thành công ${result.data.data.totalApproved} yêu cầu tăng ca!`
        );

        // Refresh data
        await fetchRecords(searchFilters);

        // Clear selection
        onSelectedRowsChange([]);

        // Gọi callback từ parent nếu có
        if (onBulkApprove) {
          await onBulkApprove(ids);
        }
      } else {
        throw new Error(result.data.message || "Phê duyệt hàng loạt thất bại");
      }
    } catch (error: any) {
      console.error("Lỗi khi phê duyệt hàng loạt:", error);
      showAlert(
        "error",
        error.response?.data?.message ||
          "Không thể phê duyệt hàng loạt. Vui lòng thử lại!"
      );
    } finally {
      setApprovingIds((prev) => prev.filter((id) => !ids.includes(id)));
    }
  };

  // Phê duyệt tất cả bản ghi đang chờ
  const handleApproveAll = async (): Promise<void> => {
    try {
      const approverId = 1; // Lấy từ context/auth thực tế

      const result = await approveAllOvertimeRequests({
        approverId,
        notes: "Phê duyệt tất cả yêu cầu tăng ca đang chờ",
        departmentId: searchFilters.department
          ? parseInt(searchFilters.department)
          : undefined,
        fromDate: searchFilters.fromDate,
        toDate: searchFilters.toDate,
      });

      if (result.data.success) {
        showAlert(
          "success",
          result.data.message || "Phê duyệt tất cả yêu cầu thành công!"
        );

        // Refresh data
        await fetchRecords(searchFilters);
      } else {
        throw new Error(result.data.message || "Phê duyệt tất cả thất bại");
      }
    } catch (error: any) {
      console.error("Lỗi khi phê duyệt tất cả:", error);
      showAlert(
        "error",
        error.response?.data?.message ||
          "Không thể phê duyệt tất cả. Vui lòng thử lại!"
      );
    }
  };

  // Từ chối 1 bản ghi
  const handleRejectSingle = async (
    record: OvertimeRecord,
    reason: string
  ): Promise<void> => {
    try {
      setApprovingIds((prev) => [...prev, parseInt(record.id)]);

      const approverId = 1; // Lấy từ context/auth thực tế

      // Gọi API từ chối (cần import từ API)
      // const result = await rejectOvertimeRequest(parseInt(record.id), approverId, reason);

      // Tạm thời dùng API cũ
      const result = await overtimeApprovalApi.reject(parseInt(record.id), {
        approverId,
        notes: reason,
      });

      if (result.data.success) {
        showAlert("success", "Từ chối yêu cầu tăng ca thành công!");

        // Refresh data
        await fetchRecords(searchFilters);

        // Gọi callback từ parent nếu có
        if (onReject) {
          onReject(record);
        }
      } else {
        throw new Error(result.data.message || "Từ chối thất bại");
      }
    } catch (error: any) {
      console.error("Lỗi khi từ chối:", error);
      showAlert(
        "error",
        error.response?.data?.message || "Không thể từ chối. Vui lòng thử lại!"
      );
    } finally {
      setApprovingIds((prev) =>
        prev.filter((id) => id !== parseInt(record.id))
      );
    }
  };

  // ================================
  // 🔹 CÁC HÀM HIỆN CÓ
  // ================================

  const mapApprovalStatus = (
    status: string
  ): "pending" | "approved" | "rejected" => {
    switch (status) {
      case "pending":
        return "pending";
      case "approved":
        return "approved";
      case "rejected":
        return "rejected";
      default:
        return "pending";
    }
  };

  // Fetch data
  const fetchRecords = async (filters: Partial<any> = {}): Promise<void> => {
    try {
      setLoading(true);
      setSearchLoading(true);

      const apiFilters: any = {};
      if (filters.status && filters.status !== "all") {
        apiFilters.status =
          filters.status === "Chờ phê duyệt"
            ? "pending"
            : filters.status === "Đã phê duyệt"
            ? "approved"
            : filters.status === "Từ chối"
            ? "rejected"
            : filters.status;
      }
      if (filters.employeeName) apiFilters.employeeName = filters.employeeName;
      if (filters.projectCode) apiFilters.projectCode = filters.projectCode;

      const response = await overtimeApprovalApi.getAllPaging(
        page,
        pageSize,
        apiFilters
      );

      if (response.data.success) {
        const apiRecords = response.data.data?.data || response.data.data || [];
        const mappedData = apiRecords.map(mapApiToOvertimeRecord);

        // Áp dụng filters frontend
        let filteredData = mappedData;
        if (filters.employeeName) {
          filteredData = filteredData.filter((record: any) =>
            record.employeeName
              .toLowerCase()
              .includes(filters.employeeName!.toLowerCase())
          );
        }

        if (filters.department && filters.department !== "Chưa có dữ liệu") {
          filteredData = filteredData.filter(
            (record: any) => record.department === filters.department
          );
        }

        if (filters.dateRange) {
          filteredData = filteredData.filter((record: any) => {
            const recordDate = new Date(record.overtimeDate);
            return isDateInRange(recordDate, filters.dateRange!);
          });
        }

        setOvertimeData(filteredData);
        setTotal(
          response.data.data?.total ||
            response.data.total ||
            filteredData.length
        );
        onSelectedRowsChange([]);
      } else {
        throw new Error(response?.data.message || "Lỗi khi tải dữ liệu");
      }
    } catch (error: any) {
      console.error("Lỗi tải dữ liệu:", error);
      showAlert(
        "error",
        error.response?.data?.message || "Lỗi khi tải dữ liệu"
      );
      setOvertimeData([]);
      setTotal(0);
      onSelectedRowsChange([]);
    } finally {
      setLoading(false);
      setSearchLoading(false);
    }
  };

  const isDateInRange = (date: Date, range: string): boolean => {
    const today = new Date();
    const startDate = new Date(date);

    switch (range) {
      case "Hôm nay":
        return startDate.toDateString() === today.toDateString();
      case "Tuần này":
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay());
        const endOfWeek = new Date(today);
        endOfWeek.setDate(today.getDate() + (6 - today.getDay()));
        return startDate >= startOfWeek && startDate <= endOfWeek;
      case "Tháng này":
        return (
          startDate.getMonth() === today.getMonth() &&
          startDate.getFullYear() === today.getFullYear()
        );
      default:
        return true;
    }
  };

  useEffect(() => {
    fetchRecords(searchFilters);
  }, [page, pageSize]);

  const handleSearch = async (): Promise<void> => {
    setPage(1);
    await fetchRecords(searchFilters);
  };

  const handlePageChange = (newPage: number): void => {
    setPage(newPage);
  };

  const handlePageSizeChange = (newSize: number): void => {
    setPageSize(newSize);
    setPage(1);
  };

  // Xử lý khi click nút phê duyệt trong table
  const handleTableApprove = (record: OvertimeRecord): void => {
    if (
      window.confirm(
        `Bạn có chắc muốn phê duyệt yêu cầu tăng ca của ${record.employeeName}?`
      )
    ) {
      handleApproveSingle(record);
    }
  };

  // Xử lý khi click nút từ chối trong table
  const handleTableReject = (record: OvertimeRecord): void => {
    const reason = window.prompt("Nhập lý do từ chối:");
    if (reason !== null && reason.trim() !== "") {
      handleRejectSingle(record, reason);
    } else if (reason !== null) {
      showAlert("error", "Vui lòng nhập lý do từ chối!");
    }
  };

  return (
    <Box>
      <OvertimeSearchFilter
        filters={searchFilters}
        onFilterChange={onFilterChange}
        onSearch={handleSearch}
        onApproveAll={handleApproveAll} // Thêm prop mới
        loading={searchLoading}
        selectedCount={selectedRows.length}
      />

      {loading && (
        <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
          <CircularProgress />
        </Box>
      )}

      <OvertimeApprovalTable
        data={overtimeData}
        page={page}
        pageSize={pageSize}
        total={total}
        onApprove={handleTableApprove} // Sử dụng hàm mới
        onReject={handleTableReject} // Sử dụng hàm mới
        onViewDetail={onViewDetail}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
        selectedRows={selectedRows}
        onSelectedRowsChange={onSelectedRowsChange}
        onBulkApprove={handleBulkApprove} // Thêm prop mới
        approvingIds={approvingIds} // Truyền danh sách ID đang phê duyệt
      />
    </Box>
  );
}

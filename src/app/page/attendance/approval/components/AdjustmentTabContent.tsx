// src/app/pages/approval/components/AdjustmentTabContent.tsx
import { useState, useEffect } from "react";
import { Box, CircularProgress } from "@mui/material";
import attendanceAdjustmentApi from "../../../../../api/attendanceAdjustmentApi";
import AdjustmentApprovalTable from "./AdjustmentApprovalTable";
import AdjustmentSearchFilter from "./AdjustmentSearchFilter";
import { useAuth } from "../../../../contexts/AuthContext";

interface AdjustmentTabContentProps {
  searchFilters: any;
  onFilterChange: (filters: any) => void;
  selectedRows: string[];
  onSelectedRowsChange: (rows: string[]) => void;
  onViewDetail: (record: any) => void;
  onApprove: (record: any) => void;
  onReject: (record: any) => void;
  showAlert: (type: "success" | "error", message: string) => void;
  onBulkApprove?: (ids: number[]) => Promise<void>;
  onBulkReject?: (ids: number[], reason?: string) => Promise<void>;
}

export default function AdjustmentTabContent({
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
}: AdjustmentTabContentProps) {
  const { employee } = useAuth();
  const [adjustmentData, setAdjustmentData] = useState<any[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [loading, setLoading] = useState<boolean>(false);
  const [searchLoading, setSearchLoading] = useState<boolean>(false);
  const [approvingId, setApprovingId] = useState<number | null>(null);
  const [rejectingId, setRejectingId] = useState<number | null>(null);

  console.log("🔄 Rendering AdjustmentTabContent, employee:", employee);

  // Hàm map dữ liệu từ API
  const mapApiToAdjustmentRecord = (apiData: any): any => {
    if (!apiData) return null;

    const employee = apiData.employee || {};
    const department = employee.department || {};
    const requester = apiData.requester || {};
    const approver = apiData.approver || {};

    return {
      id: apiData.id?.toString() || "",
      employeeId: apiData.employeeId || apiData.employee?.id || "",
      adjustmentDate: apiData.adjustmentDate || "",
      originalHours: apiData.originalHours || 0,
      adjustedHours: apiData.adjustedHours || 0,
      adjustmentType: apiData.adjustmentType || "",
      reason: apiData.reason || "",
      status: apiData.status || "",
      createdAt: apiData.createdAt || "",
      updatedAt: apiData.updatedAt || "",
      approvedAt: apiData.approvedAt || null,

      // Mapped data
      employee: {
        id: employee.id || apiData.employeeId || "",
        fullName:
          employee.fullName || employee.name || employee.fullname || "N/A",
        employeeCode: employee.employeeCode || employee.code || "N/A",
        department: department.name || department.departmentName || "—",
      },

      employeeName:
        employee.fullName || employee.name || employee.fullname || "N/A",
      employeeCode: employee.employeeCode || employee.code || "N/A",
      department: department.name || department.departmentName || "—",
    };
  };

  // Fetch data
  const fetchRecords = async (filters: any = {}): Promise<void> => {
    try {
      setLoading(true);
      setSearchLoading(true);

      const apiFilters: any = {
        page: page,
        limit: pageSize,
      };

      if (filters.status && filters.status !== "all") {
        apiFilters.status = filters.status;
      }
      if (filters.adjustmentType && filters.adjustmentType !== "all") {
        apiFilters.adjustmentType = filters.adjustmentType;
      }
      if (filters.startDate) {
        apiFilters.startDate = filters.startDate;
      }
      if (filters.endDate) {
        apiFilters.endDate = filters.endDate;
      }

      console.log("📡 Fetching with filters:", apiFilters);

      const response = await attendanceAdjustmentApi.getAllPaging(apiFilters);

      if (response.data && response.data.success) {
        const apiRecords = response.data.data || [];
        const mappedData = apiRecords
          .map(mapApiToAdjustmentRecord)
          .filter((record: any) => record !== null);

        // Filter client-side nếu cần
        let filteredData = mappedData;
        if (filters.employeeName) {
          filteredData = filteredData.filter((record: any) =>
            record.employeeName
              .toLowerCase()
              .includes(filters.employeeName.toLowerCase())
          );
        }

        if (filters.department && filters.department !== "all") {
          filteredData = filteredData.filter(
            (record: any) => record.department === filters.department
          );
        }

        setAdjustmentData(filteredData);
        setTotal(
          response.data.totalItem || response.data.total || filteredData.length
        );
        onSelectedRowsChange([]);
      } else {
        throw new Error(response.data?.errorMessage || "Lỗi khi tải dữ liệu");
      }
    } catch (error: any) {
      console.error("❌ Lỗi tải dữ liệu:", error);
      showAlert(
        "error",
        error.response?.data?.errorMessage ||
          error.message ||
          "Lỗi khi tải dữ liệu"
      );
      setAdjustmentData([]);
      setTotal(0);
      onSelectedRowsChange([]);
    } finally {
      setLoading(false);
      setSearchLoading(false);
    }
  };

  // 🟢 SỬA LỖI: Xử lý phê duyệt - GỬI ĐÚNG CẤU TRÚC
  const handleApprove = async (record: any): Promise<void> => {
    try {
      const adjustmentId = parseInt(record.id);
      if (isNaN(adjustmentId)) {
        showAlert("error", "ID điều chỉnh không hợp lệ");
        return;
      }

      setApprovingId(adjustmentId);

      const confirmMessage =
        `Bạn có chắc muốn phê duyệt điều chỉnh?\n\n` +
        `Nhân viên: ${record.employeeName}\n` +
        `Ngày: ${record.adjustmentDate}\n` +
        `Giờ: ${record.originalHours} → ${record.adjustedHours}h\n` +
        `Lý do: ${record.reason}`;

      if (!window.confirm(confirmMessage)) {
        setApprovingId(null);
        return;
      }

      // 🟢 QUAN TRỌNG: Lấy approverId từ user context
      if (!employee || !employee.id) {
        showAlert("error", "Không xác định được người phê duyệt");
        setApprovingId(null);
        return;
      }

      const approverId = employee.id;
      console.log("🟢 Approving with approverId:", approverId);

      // 🟢 Gọi API với đúng tham số: (id, approverId, reviewNote?)
      const response = await attendanceAdjustmentApi.approve(
        adjustmentId,
        approverId,
        "Đã phê duyệt"
      );

      console.log("🟢 API Response:", response.data);

      if (response.data && response.data.success) {
        showAlert("success", "Phê duyệt thành công!");
        await fetchRecords(searchFilters);

        if (onApprove) {
          onApprove(record);
        }
      } else {
        throw new Error(response.data?.errorMessage || "Không thể phê duyệt");
      }
    } catch (error: any) {
      console.error("❌ Lỗi khi phê duyệt:", error);
      showAlert(
        "error",
        error.response?.data?.errorMessage ||
          error.message ||
          "Không thể phê duyệt"
      );
    } finally {
      setApprovingId(null);
    }
  };

  // 🟢 SỬA LỖI: Xử lý từ chối - GỬI ĐÚNG CẤU TRÚC
  const handleReject = async (record: any): Promise<void> => {
    try {
      const adjustmentId = parseInt(record.id);
      if (isNaN(adjustmentId)) {
        showAlert("error", "ID điều chỉnh không hợp lệ");
        return;
      }

      setRejectingId(adjustmentId);

      const reason = window.prompt(
        `Nhập lý do từ chối điều chỉnh của ${record.employeeName}:`
      );

      if (!reason || reason.trim() === "") {
        showAlert("error", "Vui lòng nhập lý do từ chối!");
        setRejectingId(null);
        return;
      }

      // 🟢 QUAN TRỌNG: Lấy approverId từ user context
      if (!employee || !employee.id) {
        showAlert("error", "Không xác định được người phê duyệt");
        setRejectingId(null);
        return;
      }

      const approverId = employee.id;
      console.log("🟢 Rejecting with approverId:", approverId);

      // 🟢 Gọi API với đúng tham số: (id, approverId, reviewNote?)
      const response = await attendanceAdjustmentApi.reject(
        adjustmentId,
        approverId,
        reason.trim()
      );

      console.log("🟢 API Response:", response.data);

      if (response.data && response.data.success) {
        showAlert("success", "Từ chối thành công!");
        await fetchRecords(searchFilters);

        if (onReject) {
          onReject(record);
        }
      } else {
        throw new Error(response.data?.errorMessage || "Không thể từ chối");
      }
    } catch (error: any) {
      console.error("❌ Lỗi khi từ chối:", error);
      showAlert(
        "error",
        error.response?.data?.errorMessage ||
          error.message ||
          "Không thể từ chối"
      );
    } finally {
      setRejectingId(null);
    }
  };

  // 🟢 SỬA LỖI: Xử lý phê duyệt hàng loạt
  const handleBulkApprove = async (ids: number[]): Promise<void> => {
    try {
      if (ids.length === 0) {
        showAlert("error", "Vui lòng chọn ít nhất một bản ghi để phê duyệt");
        return;
      }

      const confirmMessage = `Bạn có chắc muốn phê duyệt ${ids.length} điều chỉnh?`;

      if (!window.confirm(confirmMessage)) {
        return;
      }

      // 🟢 QUAN TRỌNG: Lấy approverId từ user context
      if (!employee || !employee.id) {
        showAlert("error", "Không xác định được người phê duyệt");
        return;
      }

      const approverId = employee.id;
      console.log("🟢 Bulk approving with approverId:", approverId);

      // 🟢 Gọi API với đúng tham số: (ids, approverId, reviewNote?)
      const response = await attendanceAdjustmentApi.bulkApprove(
        ids,
        approverId,
        "Đã phê duyệt hàng loạt"
      );

      console.log("🟢 Bulk API Response:", response.data);

      if (response.data && response.data.success) {
        showAlert(
          "success",
          `Đã phê duyệt thành công ${ids.length} điều chỉnh!`
        );
        await fetchRecords(searchFilters);
        onSelectedRowsChange([]);

        if (onBulkApprove) {
          await onBulkApprove(ids);
        }
      } else {
        throw new Error(
          response.data?.errorMessage || "Không thể phê duyệt hàng loạt"
        );
      }
    } catch (error: any) {
      console.error("❌ Lỗi khi phê duyệt hàng loạt:", error);
      showAlert(
        "error",
        error.response?.data?.errorMessage ||
          error.message ||
          "Không thể phê duyệt hàng loạt"
      );
    }
  };

  // 🟢 SỬA LỖI: Xử lý từ chối hàng loạt
  const handleBulkReject = async (
    ids: number[],
    reason?: string
  ): Promise<void> => {
    try {
      if (ids.length === 0) {
        showAlert("error", "Vui lòng chọn ít nhất một bản ghi để từ chối");
        return;
      }

      if (!reason || reason.trim() === "") {
        const inputReason = window.prompt(
          `Nhập lý do từ chối ${ids.length} điều chỉnh:`
        );
        if (!inputReason || inputReason.trim() === "") {
          showAlert("error", "Vui lòng nhập lý do từ chối!");
          return;
        }
        reason = inputReason;
      }

      // 🟢 QUAN TRỌNG: Lấy approverId từ user context
      if (!employee || !employee.id) {
        showAlert("error", "Không xác định được người phê duyệt");
        return;
      }

      const approverId = employee.id;
      console.log("🟢 Bulk rejecting with approverId:", approverId);

      // 🟢 Gọi API với đúng tham số: (ids, approverId, reviewNote?)
      const response = await attendanceAdjustmentApi.bulkReject(
        ids,
        approverId,
        reason.trim()
      );

      console.log("🟢 Bulk Reject API Response:", response.data);

      if (response.data && response.data.success) {
        showAlert("success", `Đã từ chối thành công ${ids.length} điều chỉnh!`);
        await fetchRecords(searchFilters);
        onSelectedRowsChange([]);

        if (onBulkReject) {
          await onBulkReject(ids, reason);
        }
      } else {
        throw new Error(
          response.data?.errorMessage || "Không thể từ chối hàng loạt"
        );
      }
    } catch (error: any) {
      console.error("❌ Lỗi khi từ chối hàng loạt:", error);
      showAlert(
        "error",
        error.response?.data?.errorMessage ||
          error.message ||
          "Không thể từ chối hàng loạt"
      );
    }
  };

  // Xem ảnh hưởng phê duyệt
  const handleViewImpact = async (record: any): Promise<void> => {
    try {
      const hoursDiff = record.adjustedHours - record.originalHours;
      const salaryImpact = hoursDiff * 50000;

      const message =
        `Ảnh hưởng khi phê duyệt:\n\n` +
        `• Nhân viên: ${record.employeeName}\n` +
        `• Ngày: ${record.adjustmentDate}\n` +
        `• Thay đổi giờ: ${record.originalHours}h → ${record.adjustedHours}h (${
          hoursDiff > 0 ? "+" : ""
        }${hoursDiff}h)\n` +
        `• Ảnh hưởng lương: ${salaryImpact.toLocaleString()} VND\n` +
        `• Loại điều chỉnh: ${record.adjustmentType}\n\n` +
        `Bạn có muốn phê duyệt điều chỉnh này?`;

      if (window.confirm(message)) {
        await handleApprove(record);
      }
    } catch (error: any) {
      console.error("❌ Lỗi khi xem ảnh hưởng:", error);
      showAlert("error", "Không thể xem thông tin ảnh hưởng");
    }
  };

  useEffect(() => {
    fetchRecords(searchFilters);
  }, [page, pageSize, searchFilters]);

  const handlePageChange = (newPage: number, newPageSize?: number): void => {
    setPage(newPage);
    if (newPageSize && newPageSize !== pageSize) {
      setPageSize(newPageSize);
    }
  };

  const handleShowSizeChange = (current: number, size: number) => {
    setPageSize(size);
    setPage(1);
  };

  const handleSearch = async (): Promise<void> => {
    setPage(1);
    await fetchRecords(searchFilters);
  };

  return (
    <Box>
      <AdjustmentSearchFilter
        filters={searchFilters}
        onFilterChange={onFilterChange}
        onSearch={handleSearch}
        loading={searchLoading}
      />

      {loading && (
        <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
          <CircularProgress />
        </Box>
      )}

      {!loading && (
        <AdjustmentApprovalTable
          data={adjustmentData}
          page={page}
          pageSize={pageSize}
          total={total}
          onApprove={handleApprove}
          onReject={handleReject}
          onViewDetail={onViewDetail}
          onViewImpact={handleViewImpact}
          onPageChange={handlePageChange}
          onPageSizeChange={handleShowSizeChange}
          selectedRows={selectedRows}
          onSelectedRowsChange={onSelectedRowsChange}
          approvingId={approvingId}
          rejectingId={rejectingId}
          onBulkApprove={handleBulkApprove}
          onBulkReject={handleBulkReject}
        />
      )}
    </Box>
  );
}

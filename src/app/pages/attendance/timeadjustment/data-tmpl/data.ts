// data-tmpl/data.ts
import { Chip } from "@mui/material";
import type { Column } from "../../../../components/table-header";

export const columns: Column[] = [
  {
    id: "stt",
    label: "STT",
    minWidth: 60,
    align: "center",
    sortable: false,
  },
  {
    id: "employeeCode",
    label: "MÃ NV",
    minWidth: 100,
    sortable: true,
  },
  {
    id: "employeeName",
    label: "TÊN NHÂN VIÊN",
    minWidth: 150,
    sortable: true,
  },
  {
    id: "department",
    label: "PHÒNG BAN",
    minWidth: 150,
    sortable: true,
  },
  {
    id: "date",
    label: "NGÀY CHẤM CÔNG",
    minWidth: 120,
    sortable: true,
    render: (value: any) => {
      if (!value) return "-";
      try {
        return new Date(value).toLocaleDateString("vi-VN");
      } catch {
        return value;
      }
    },
  },
  {
    id: "checkInTime",
    label: "CHECK-IN",
    minWidth: 100,
    sortable: true,
    render: (value: any) => value || "-",
  },
  {
    id: "checkOutTime",
    label: "CHECK-OUT",
    minWidth: 100,
    sortable: true,
    render: (value: any) => value || "-",
  },
  {
    id: "adjustmentType",
    label: "LOẠI ĐIỀU CHỈNH",
    minWidth: 120,
    sortable: true,
    render: (value: any) => {
      const typeMap: Record<string, string> = {
        CHECK_IN: "Check-in",
        CHECK_OUT: "Check-out",
        BOTH: "Cả hai",
        FORGOT_CHECKIN: "Quên check-in",
        FORGOT_CHECKOUT: "Quên check-out",
        WRONG_TIME: "Sai giờ",
        OTHER: "Khác",
      };
      return typeMap[value] || value;
    },
  },
  {
    id: "reason",
    label: "LÝ DO",
    minWidth: 200,
    sortable: false,
    render: (value: any) => {
      if (!value) return "-";
      return value.length > 50 ? `${value.substring(0, 50)}...` : value;
    },
  },
  {
    id: "createdDate",
    label: "NGÀY TẠO",
    minWidth: 120,
    sortable: true,
    render: (value: any) => {
      if (!value) return "-";
      try {
        return new Date(value).toLocaleDateString("vi-VN");
      } catch {
        return value;
      }
    },
  },
  {
    id: "action",
    label: "THAO TÁC",
    minWidth: 150,
    align: "center",
    sortable: false,
  },
];

// Sample data for testing
export const sampleAdjustmentData = [
  {
    id: 1,
    stt: 1,
    employeeCode: "NV001",
    employeeName: "Nguyễn Văn A",
    department: "Kỹ thuật",
    date: "2024-01-15",
    checkInTime: "08:15",
    checkOutTime: "17:00",
    adjustmentType: "CHECK_IN",
    reason: "Quên check-in do bận họp đột xuất",
    status: "PENDING",
    createdDate: "2024-01-15T08:30:00Z",
  },
  {
    id: 2,
    stt: 2,
    employeeCode: "NV002",
    employeeName: "Trần Thị B",
    department: "Kinh doanh",
    date: "2024-01-15",
    checkInTime: "08:00",
    checkOutTime: "16:30",
    adjustmentType: "CHECK_OUT",
    reason: "Về sớm do hẹn khám bệnh, đã báo trước với quản lý",
    status: "APPROVED",
    createdDate: "2024-01-15T16:35:00Z",
  },
  {
    id: 3,
    stt: 3,
    employeeCode: "NV003",
    employeeName: "Lê Văn C",
    department: "Nhân sự",
    date: "2024-01-14",
    checkInTime: "09:00",
    checkOutTime: "18:00",
    adjustmentType: "BOTH",
    reason: "Nhập sai giờ chấm công do sự cố hệ thống",
    status: "REJECTED",
    createdDate: "2024-01-14T18:30:00Z",
  },
  {
    id: 4,
    stt: 4,
    employeeCode: "NV004",
    employeeName: "Phạm Thị D",
    department: "Kế toán",
    date: "2024-01-16",
    checkInTime: "08:00",
    checkOutTime: "17:30",
    adjustmentType: "FORGOT_CHECKOUT",
    reason: "Quên check-out do làm thêm giờ và ra về muộn",
    status: "PENDING",
    createdDate: "2024-01-16T17:45:00Z",
  },
];

// Filter options
export const filterOptions = {
  status: [
    { value: "ALL", label: "Tất cả trạng thái" },
    { value: "PENDING", label: "Chờ duyệt" },
    { value: "APPROVED", label: "Đã duyệt" },
    { value: "REJECTED", label: "Từ chối" },
  ],
  adjustmentType: [
    { value: "ALL", label: "Tất cả loại" },
    { value: "CHECK_IN", label: "Check-in" },
    { value: "CHECK_OUT", label: "Check-out" },
    { value: "BOTH", label: "Cả hai" },
    { value: "FORGOT_CHECKIN", label: "Quên check-in" },
    { value: "FORGOT_CHECKOUT", label: "Quên check-out" },
  ],
  department: [
    { value: "ALL", label: "Tất cả phòng ban" },
    { value: "Kỹ thuật", label: "Kỹ thuật" },
    { value: "Kinh doanh", label: "Kinh doanh" },
    { value: "Nhân sự", label: "Nhân sự" },
    { value: "Kế toán", label: "Kế toán" },
    { value: "IT", label: "IT" },
  ],
};

// Utility functions
export const getStatusColor = (status: string) => {
  const statusConfig = {
    PENDING: "warning",
    APPROVED: "success",
    REJECTED: "error",
    CANCELLED: "default",
  };
  return statusConfig[status as keyof typeof statusConfig] || "default";
};

export const getStatusText = (status: string) => {
  const statusConfig = {
    PENDING: "Chờ duyệt",
    APPROVED: "Đã duyệt",
    REJECTED: "Từ chối",
    CANCELLED: "Đã hủy",
  };
  return statusConfig[status as keyof typeof statusConfig] || status;
};

export const getAdjustmentTypeText = (type: string) => {
  const typeMap = {
    CHECK_IN: "Check-in",
    CHECK_OUT: "Check-out",
    BOTH: "Cả hai",
    FORGOT_CHECKIN: "Quên check-in",
    FORGOT_CHECKOUT: "Quên check-out",
    WRONG_TIME: "Sai giờ",
    OTHER: "Khác",
  };
  return typeMap[type as keyof typeof typeMap] || type;
};

// Mock API functions
export const adjustmentApi = {
  getAdjustments: async (filters?: any) => {
    // Simulate API call
    return new Promise((resolve) => {
      setTimeout(() => {
        let data = [...sampleAdjustmentData];

        // Apply filters
        if (filters?.status && filters.status !== "ALL") {
          data = data.filter((item) => item.status === filters.status);
        }
        if (filters?.adjustmentType && filters.adjustmentType !== "ALL") {
          data = data.filter(
            (item) => item.adjustmentType === filters.adjustmentType
          );
        }
        if (filters?.department && filters.department !== "ALL") {
          data = data.filter((item) => item.department === filters.department);
        }
        if (filters?.search) {
          const searchLower = filters.search.toLowerCase();
          data = data.filter(
            (item) =>
              item.employeeName.toLowerCase().includes(searchLower) ||
              item.employeeCode.toLowerCase().includes(searchLower) ||
              item.reason.toLowerCase().includes(searchLower)
          );
        }

        resolve({
          success: true,
          data,
          total: data.length,
        });
      }, 1000);
    });
  },

  approveAdjustment: async (id: number, notes?: string) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          message: "Đã phê duyệt điều chỉnh thành công",
        });
      }, 800);
    });
  },

  rejectAdjustment: async (id: number, reason: string) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          message: "Đã từ chối điều chỉnh",
        });
      }, 800);
    });
  },

  getAdjustmentDetail: async (id: number) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const detail = sampleAdjustmentData.find((item) => item.id === id);
        resolve({
          success: true,
          data: detail,
        });
      }, 500);
    });
  },
};

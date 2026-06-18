// src/api/calculationRuleApi.ts
import axiosClient from "./axiosClient";

export interface CalculationRuleResponse {
  id: number;
  ruleCode: string;
  name: string;
  description?: string | null;
  ruleureCategory:
    | "ATTENDANCE"
    | "SALARY"
    | "ALLOWANCE"
    | "DEDUCTION"
    | "TAX"
    | "INSURANCE"
    | "BONUS";
  ruleType:
    | "FIXED_AMOUNT"
    | "PERCENTAGE"
    | "FORMULA"
    | "DAILY_RATE"
    | "HOURLY_RATE";
  formulaTemplate: string;
  conditionExpression?: string | null;
  defaultValue?: number;
  minValue?: number | null;
  maxValue?: number | null;
  executionOrder?: number;
  isActive: boolean;
  isSystemRule: boolean;
  appliesTo?:
    | "ALL_EMPLOYEES"
    | "SPECIFIC_DEPARTMENT"
    | "SPECIFIC_POSITION"
    | "SPECIFIC_EMPLOYEE";
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedCalculationRuleResponse {
  success: boolean;
  data: CalculationRuleResponse[];
  pagination: {
    totalItems: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
  };
}

const calculationRuleApi = {
  // ===============================
  // BASIC CRUD APIs
  // ===============================

  // Lấy danh sách + tìm kiếm + lọc (phân trang)
  getAll: (
    page: number = 1,
    pageSize: number = 10,
    filters?: {
      ruleCode?: string;
      name?: string;
      ruleCategory?: string;
      ruleType?: string;
      isActive?: boolean;
    },
  ) => {
    const params: any = { page, pageSize };
    if (filters?.ruleCode) params.ruleCode = filters.ruleCode;
    if (filters?.name) params.name = filters.name;
    if (filters?.ruleCategory) params.ruleCategory = filters.ruleCategory;
    if (filters?.ruleType) params.ruleType = filters.ruleType;
    if (typeof filters?.isActive === "boolean")
      params.isActive = filters.isActive;

    return axiosClient.get<PaginatedCalculationRuleResponse>(
      "/calculation-rules",
      { params },
    );
  },

  // Lấy theo ID
  getById: (id: number) =>
    axiosClient.get<CalculationRuleResponse>(`/calculation-rules/${id}`),

  // Tạo mới
  create: (data: {
    ruleCode: string;
    name: string;
    ruleCategory: CalculationRuleResponse["ruleCategory"];
    ruleType: CalculationRuleResponse["ruleType"];
    formulaTemplate: string;
    description?: string;
    conditionExpression?: string;
    defaultValue?: number;
    minValue?: number;
    maxValue?: number;
    executionOrder?: number;
    isActive?: boolean;
    isSystemRule?: boolean;
    appliesTo?: CalculationRuleResponse["appliesTo"];
  }) => axiosClient.post<CalculationRuleResponse>("/calculation-rules", data),

  // Cập nhật
  update: (
    id: number,
    data: Partial<{
      ruleCode: string;
      name: string;
      description?: string;
      formulaTemplate: string;
      conditionExpression?: string;
      defaultValue?: number;
      minValue?: number;
      maxValue?: number;
      executionOrder?: number;
      isActive?: boolean;
      appliesTo?: string;
    }>,
  ) =>
    axiosClient.put<CalculationRuleResponse>(`/calculation-rules/${id}`, data),

  // Xóa
  delete: (id: number) => axiosClient.delete(`/calculation-rules/${id}`),

  // ===============================
  // EXCEL IMPORT/EXPORT APIs
  // ===============================

  // Xuất Excel
  exportToExcel: (filters?: { ruleCategory?: string; isActive?: boolean }) => {
    const params: any = {};
    if (filters?.ruleCategory) params.ruleCategory = filters.ruleCategory;
    if (filters?.isActive !== undefined) params.isActive = filters.isActive;

    return axiosClient.get("/calculation-rules/export", {
      params,
      responseType: "blob",
    });
  },

  // Nhập Excel
  importFromExcel: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    return axiosClient.post("/calculation-rules/import", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  // Tải template
  downloadTemplate: () =>
    axiosClient.get("/calculation-rules/template", {
      responseType: "blob",
    }),
};

// ===============================
// HELPER FUNCTIONS – SIÊU TIỆN DỤNG TRONG COMPONENT
// ===============================

/**
 * Tải file từ Blob
 */
export const downloadFileFromBlob = (blob: Blob, filename: string) => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

/**
 * Helper: Xuất danh sách quy tắc tính lương
 */
export const handleCalculationRuleExport = async (
  filters?: { ruleCategory?: string; isActive?: boolean },
  customFilename?: string,
) => {
  try {
    const response = await calculationRuleApi.exportToExcel(filters);
    const filename =
      customFilename ||
      `quy-tac-tinh-luong_${new Date().toISOString().slice(0, 10)}.xlsx`;
    downloadFileFromBlob(response.data, filename);
    return { success: true, message: "Xuất file Excel thành công!" };
  } catch (error: any) {
    console.error("Lỗi xuất Excel quy tắc:", error);
    return {
      success: false,
      message: error.response?.data?.message || "Xuất file thất bại!",
    };
  }
};

/**
 * Helper: Tải template Excel
 */
export const handleCalculationRuleTemplateDownload = async () => {
  try {
    const response = await calculationRuleApi.downloadTemplate();
    downloadFileFromBlob(response.data, "template-quy-tac-tinh-luong.xlsx");
    return { success: true, message: "Tải template thành công!" };
  } catch (error: any) {
    console.error("Lỗi tải template:", error);
    return {
      success: false,
      message: error.response?.data?.message || "Tải template thất bại!",
    };
  }
};

/**
 * Helper: Import Excel
 */
export const handleCalculationRuleImport = async (file: File) => {
  try {
    const response = await calculationRuleApi.importFromExcel(file);
    const result = response.data.data;
    return {
      success: true,
      message: `Import thành công! Tổng: ${result.total} | Thêm mới: ${result.success} | Cập nhật: ${result.updated}`,
      data: result,
    };
  } catch (error: any) {
    console.error("Lỗi import Excel:", error);
    const errors = error.response?.data?.data?.errors || [];
    return {
      success: false,
      message: error.response?.data?.message || "Import file thất bại!",
      errors,
    };
  }
};

// Export các enum để dùng trong Select
export const RULE_CATEGORIES = [
  { value: "ATTENDANCE", label: "Chấm công" },
  { value: "SALARY", label: "Lương cơ bản" },
  { value: "ALLOWANCE", label: "Phụ cấp" },
  { value: "DEDUCTION", label: "Khấu trừ" },
  { value: "TAX", label: "Thuế" },
  { value: "INSURANCE", label: "Bảo hiểm" },
  { value: "BONUS", label: "Thưởng" },
];

export const RULE_TYPES = [
  { value: "FIXED_AMOUNT", label: "Số tiền cố định" },
  { value: "PERCENTAGE", label: "Theo %" },
  { value: "FORMULA", label: "Công thức" },
  { value: "DAILY_RATE", label: "Theo ngày" },
  { value: "HOURLY_RATE", label: "Theo giờ" },
];

export const APPLIES_TO_OPTIONS = [
  { value: "ALL_EMPLOYEES", label: "Tất cả nhân viên" },
  { value: "SPECIFIC_DEPARTMENT", label: "Phòng ban cụ thể" },
  { value: "SPECIFIC_POSITION", label: "Vị trí cụ thể" },
  { value: "SPECIFIC_EMPLOYEE", label: "Nhân viên cụ thể" },
];

export default calculationRuleApi;

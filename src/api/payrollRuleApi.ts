// src/api/payrollRuleApi.ts
import axiosClient from "./axiosClient";

export interface PayrollRuleParameter {
  id: number;
  param_key: string;
  param_name: string;
  param_type: string;
  is_required: boolean;
  default_value?: string;
}

export interface PayrollRuleResponse {
  id: number;
  name: string;
  rule_code: string;
  rule_category:
    | "SALARY"
    | "ALLOWANCE"
    | "DEDUCTION"
    | "INSURANCE"
    | "TAX"
    | "BONUS"
    | "OVERTIME";
  rule_type: "FORMULA" | "PERCENTAGE" | "FIXED_AMOUNT";
  formula_template: string;
  execution_order: number;
  is_system_rule: boolean;
  is_active: boolean;
  parameters: PayrollRuleParameter[];
  created_at: string;
  updated_at: string;
}

export interface PaginatedPayrollRuleResponse {
  success: boolean;
  data: PayrollRuleResponse[];
  pagination: {
    totalItems: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
  };
}

export interface PayrollConfigResponse {
  tax: {
    personalDeduction: number;
    dependentDeduction: number;
    brackets: Array<{
      from: number;
      to: number | null;
      rate: number;
      deduct?: number;
    }>;
  };
  insurance: Record<string, { employee: number; employer: number }>;
  standardWorkingDays: number;
  defaultWorkHours: number;
  lateEarlyRules: any[];
  salaryGrades: any[];
}

export interface PayrollResult {
  employee: {
    id: number;
    code: string;
    name: string;
    department: string;
  };
  period: string;
  summary: {
    gross: number;
    net: number;
    totalDeduction: number;
  };
  details: Array<{
    name: string;
    amount: number;
    ruleCode: string;
    formula?: string;
  }>;
  logs: string[];
}

const payrollRuleApi = {
  // ===============================
  // BASIC CRUD + SEARCH
  // ===============================

  getAll: (
    page: number = 1,
    pageSize: number = 10,
    search?: string,
    category?: string,
    is_active?: boolean,
  ) => {
    const params: any = { page, pageSize };
    if (search) params.search = search;
    if (category) params.category = category;
    if (typeof is_active === "boolean") params.is_active = is_active;

    return axiosClient.get<PaginatedPayrollRuleResponse>("payroll/rules", {
      params,
    });
  },

  getConfig: () =>
    axiosClient.get<{ success: true; data: PayrollConfigResponse }>(
      "payroll/rules/config",
    ),

  getForDropdown: () => axiosClient.get("payroll/rules/dropdown"),

  getById: (id: number) =>
    axiosClient.get<{ success: true; data: PayrollRuleResponse }>(
      `payroll/rules/${id}`,
    ),

  create: (data: {
    name: string;
    rule_code: string;
    rule_category: string;
    rule_type: string;
    formula_template: string;
    execution_order?: number;
    is_system_rule?: boolean;
    is_active?: boolean;
  }) =>
    axiosClient.post<{ success: true; data: PayrollRuleResponse }>(
      "payroll/rules",
      data,
    ),

  update: (
    id: number,
    data: Partial<{
      name: string;
      rule_code: string;
      rule_category: string;
      rule_type: string;
      formula_template: string;
      execution_order: number;
      is_system_rule: boolean;
      is_active: boolean;
    }>,
  ) =>
    axiosClient.put<{ success: true; data: PayrollRuleResponse }>(
      `payroll/rules/${id}`,
      data,
    ),

  toggleStatus: (id: number) =>
    axiosClient.patch<{ success: true; data: PayrollRuleResponse }>(
      `payroll/rules/${id}/toggle`,
    ),

  delete: (id: number) => axiosClient.delete(`payroll/rules/${id}`),

  // ===============================
  // TÍNH LƯƠNG PREVIEW (API SIÊU MẠNH)
  // ===============================
  calculate: (payload: {
    employeeId: number;
    month: string; // YYYY-MM
    overrides?: Record<string, number>;
  }) =>
    axiosClient.post<{ success: true; data: PayrollResult }>(
      "payroll/rules/calculate",
      payload,
    ),

  // ===============================
  // EXCEL EXPORT
  // ===============================
  exportToExcel: () => {
    return axiosClient.get("payroll/rules/export", {
      responseType: "blob",
    });
  },

  // ===============================
  // HELPER FUNCTIONS
  // ===============================

  downloadFileFromBlob: (blob: Blob, filename: string) => {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  },

  handleExport: async (customFilename?: string) => {
    try {
      const response = await payrollRuleApi.exportToExcel();
      const filename =
        customFilename ||
        `quy-tac-tinh-luong_${new Date().toISOString().slice(0, 10)}.xlsx`;
      payrollRuleApi.downloadFileFromBlob(response.data, filename);
      return { success: true, message: "Xuất file Excel thành công!" };
    } catch (error: any) {
      console.error("Lỗi xuất Excel quy tắc:", error);
      return {
        success: false,
        message: error.response?.data?.message || "Xuất file thất bại!",
      };
    }
  },

  handleCalculatePayroll: async (payload: {
    employeeId: number;
    month: string;
    overrides?: Record<string, number>;
  }) => {
    try {
      const response = await payrollRuleApi.calculate(payload);
      return {
        success: true,
        message: "Tính lương thành công!",
        data: response.data.data,
      };
    } catch (error: any) {
      console.error("Lỗi tính lương:", error);
      return {
        success: false,
        message: error.response?.data?.message || "Tính lương thất bại!",
      };
    }
  },
};

export default payrollRuleApi;

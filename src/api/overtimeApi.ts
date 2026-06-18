// src/api/overtimeApi.ts
import axiosClient from "./axiosClient";

// ==============================
// Interfaces
// ==============================
export interface OvertimeRule {
  id: number;
  name: string;
  multiplier: number;
  startTime: string;
  endTime: string;
  applyDays: string;
  minHours: number;
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OvertimeRulePayload {
  name: string;
  multiplier: number;
  startTime: string;
  endTime: string;
  applyDays: string;
  minHours: number;
  description?: string;
  isActive?: boolean;
}

export interface OvertimeRuleUpdatePayload {
  name?: string;
  multiplier?: number;
  startTime?: string;
  endTime?: string;
  applyDays?: string;
  minHours?: number;
  description?: string;
  isActive?: boolean;
}

export interface OvertimeRuleFilter {
  name?: string;
  dayType?: string;
  status?: string;
  isActive?: boolean;
}

export interface OvertimeRuleResponse {
  success: boolean;
  statusCode: number;
  errorCode: string | null;
  errorMessage: string | null;
  data: OvertimeRule[];
  totalItem: number;
}

export interface SingleOvertimeRuleResponse {
  success: boolean;
  statusCode: number;
  errorCode: string | null;
  errorMessage: string | null;
  data: OvertimeRule;
}

// ==============================
// API CALLS
// ==============================
export const overtimeApi = {
  /**
   * Lấy danh sách tất cả quy tắc tăng ca
   * Backend: GET time-rules
   */
  getAll: async (): Promise<OvertimeRuleResponse> => {
    const response = await axiosClient.get(`time-rules`);
    return response.data;
  },

  /**
   * Lấy danh sách quy tắc tăng ca có phân trang
   * Backend: GET time-rules?page=1&pageSize=10
   */
  getAllPaging: async (
    page: number = 1,
    pageSize: number = 10,
  ): Promise<OvertimeRuleResponse> => {
    const response = await axiosClient.get(`time-rules`, {
      params: { page, pageSize },
    });
    return response.data;
  },

  /**
   * Lấy chi tiết 1 quy tắc tăng ca theo ID
   * Backend: GET time-rules/:id
   */
  getById: async (id: number): Promise<SingleOvertimeRuleResponse> => {
    const response = await axiosClient.get(`time-rules/${id}`);
    return response.data;
  },

  /**
   * Tạo quy tắc tăng ca mới
   * Backend: POST time-rules
   */
  create: async (
    data: OvertimeRulePayload,
  ): Promise<SingleOvertimeRuleResponse> => {
    const response = await axiosClient.post(`time-rules`, data);
    return response.data;
  },

  /**
   * Cập nhật quy tắc tăng ca theo ID
   * Backend: PUT time-rules/:id
   */
  update: async (
    id: number,
    data: OvertimeRuleUpdatePayload,
  ): Promise<SingleOvertimeRuleResponse> => {
    const response = await axiosClient.put(`time-rules/${id}`, data);
    return response.data;
  },

  /**
   * Xóa quy tắc tăng ca theo ID
   * Backend: DELETE time-rules/:id
   */
  delete: async (
    id: number,
  ): Promise<{
    success: boolean;
    statusCode: number;
    errorCode: string | null;
    errorMessage: string | null;
  }> => {
    const response = await axiosClient.delete(`time-rules/${id}`);
    return response.data;
  },

  /**
   * Lọc + phân trang (nếu backend có hỗ trợ filter)
   * Backend: GET time-rules?page=1&pageSize=10&name=...&dayType=...&status=...
   */
  getAllFilter: async (
    page: number = 1,
    pageSize: number = 10,
    filter?: OvertimeRuleFilter,
  ): Promise<OvertimeRuleResponse> => {
    const params: any = {
      page,
      pageSize,
      ...filter,
    };

    // Remove undefined fields
    Object.keys(params).forEach((key) => {
      if (params[key] === undefined || params[key] === "") {
        delete params[key];
      }
    });

    const response = await axiosClient.get(`time-rules`, { params });
    return response.data;
  },

  /**
   * Kích hoạt/vô hiệu hóa quy tắc tăng ca
   * Backend: PATCH time-rules/:id/toggle
   */
  toggleActive: async (id: number): Promise<SingleOvertimeRuleResponse> => {
    const response = await axiosClient.patch(`time-rules/${id}/toggle`);
    return response.data;
  },

  /**
   * Lấy quy tắc tăng ca theo loại ngày
   * Backend: GET time-rules/by-day-type?dayType=weekday
   */
  getByDayType: async (dayType: string): Promise<OvertimeRuleResponse> => {
    const response = await axiosClient.get(`time-rules/by-day-type`, {
      params: { dayType },
    });
    return response.data;
  },

  /**
   * Lấy quy tắc tăng ca đang hoạt động
   * Backend: GET time-rules/active
   */
  getActiveRules: async (): Promise<OvertimeRuleResponse> => {
    const response = await axiosClient.get(`time-rules/active`);
    return response.data;
  },

  /**
   * Validate quy tắc tăng ca
   * Backend: POST time-rules/validate
   */
  validateRule: async (
    data: OvertimeRulePayload,
  ): Promise<{
    success: boolean;
    statusCode: number;
    errorCode: string | null;
    errorMessage: string | null;
    data: {
      isValid: boolean;
      conflicts: string[];
      suggestions: string[];
    };
  }> => {
    const response = await axiosClient.post(`time-rules/validate`, data);
    return response.data;
  },
};

// ==============================
// Helper Functions
// ==============================
export const overtimeRuleHelpers = {
  /**
   * Parse applyDays string to array of day numbers
   */
  parseApplyDays: (applyDays: string): number[] => {
    return applyDays
      .split(",")
      .map((day) => parseInt(day.trim()))
      .filter((day) => !isNaN(day));
  },

  /**
   * Format applyDays array to string
   */
  formatApplyDays: (days: number[]): string => {
    return days.join(",");
  },

  /**
   * Get day names from applyDays
   */
  getDayNames: (applyDays: string): string[] => {
    const daysMap: { [key: number]: string } = {
      1: "Thứ 2",
      2: "Thứ 3",
      3: "Thứ 4",
      4: "Thứ 5",
      5: "Thứ 6",
      6: "Thứ 7",
      7: "Chủ nhật",
    };

    return overtimeRuleHelpers
      .parseApplyDays(applyDays)
      .map((day) => daysMap[day] || `Ngày ${day}`);
  },

  /**
   * Check if rule applies to specific day
   */
  appliesToDay: (rule: OvertimeRule, dayNumber: number): boolean => {
    const applyDays = overtimeRuleHelpers.parseApplyDays(rule.applyDays);
    return applyDays.includes(dayNumber);
  },

  /**
   * Calculate overtime hours
   */
  calculateOvertimeHours: (startTime: string, endTime: string): number => {
    const start = new Date(`2000-01-01T${startTime}`);
    const end = new Date(`2000-01-01T${endTime}`);

    // Handle overnight overtime
    if (end < start) {
      end.setDate(end.getDate() + 1);
    }

    const diffMs = end.getTime() - start.getTime();
    return diffMs / (1000 * 60 * 60); // Convert to hours
  },

  /**
   * Calculate overtime amount
   */
  calculateOvertimeAmount: (
    baseSalary: number,
    hours: number,
    multiplier: number,
  ): number => {
    const hourlyRate = baseSalary / (22 * 8); // Assuming 22 working days, 8 hours per day
    return hourlyRate * hours * multiplier;
  },

  /**
   * Validate time range
   */
  isValidTimeRange: (startTime: string, endTime: string): boolean => {
    const start = new Date(`2000-01-01T${startTime}`);
    const end = new Date(`2000-01-01T${endTime}`);
    return start < end;
  },
};

export default overtimeApi;

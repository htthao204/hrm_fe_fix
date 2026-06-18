import axiosClient from "../../../../api/axiosClient";

export interface OvertimeRules {
  id?: number;
  companyName: string;
  enabled: boolean;
  requireApproval: boolean;
  maxDailyHours: number;
  maxWeeklyHours: number;
  maxMonthlyHours: number;
  rateConfigurations: RateConfiguration[];
  specialDayRates: SpecialDayRate[];
  restrictions: OvertimeRestriction[];
  autoApprovalSettings: AutoApprovalSetting[];
  createdAt?: string;
  updatedAt?: string;
}

export interface RateConfiguration {
  id?: number;
  name: string;
  dayType: "normal" | "weekend" | "holiday";
  timePeriod: "normal" | "night";
  rate: number;
  startTime?: string;
  endTime?: string;
  minHours: number;
  maxHours: number;
}

export interface SpecialDayRate {
  id?: number;
  name: string;
  date: string;
  rate: number;
  description?: string;
}

export interface OvertimeRestriction {
  id?: number;
  type: "daily_limit" | "weekly_limit" | "monthly_limit" | "consecutive_days";
  value: number;
  message: string;
}

export interface AutoApprovalSetting {
  id?: number;
  condition: string;
  enabled: boolean;
  maxHours: number;
  requireManagerCheck: boolean;
}

export interface OvertimeRulesResponse {
  success: boolean;
  code: number;
  message: string;
  error: string | null;
  data: OvertimeRules;
}

export const overtimeRulesApi = {
  // Lấy quy định làm thêm giờ
  get: () => axiosClient.get<OvertimeRulesResponse>("/overtime-rules"),

  // Cập nhật quy định làm thêm giờ
  update: (data: OvertimeRules) =>
    axiosClient.put<OvertimeRulesResponse>("/overtime-rules", data),

  // Reset về mặc định
  reset: () => axiosClient.post<OvertimeRulesResponse>("/overtime-rules/reset"),
};

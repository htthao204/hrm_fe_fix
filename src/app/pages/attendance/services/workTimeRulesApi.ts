import axiosClient from "../../../../api/axiosClient";

export interface WorkTimeRules {
  id?: number;
  companyName: string;
  startTime: string;
  endTime: string;
  workingDays: number[];
  isFlexibleTime: boolean;
  flexibleStart: string;
  flexibleEnd: string;
  overtimeEnabled: boolean;
  nightShiftEnabled: boolean;
  nightShiftStart: string;
  nightShiftEnd: string;
  breakTimes: BreakTime[];
  specialDays: SpecialDay[];
  createdAt?: string;
  updatedAt?: string;
}

export interface BreakTime {
  id?: number;
  name: string;
  startTime: string;
  endTime: string;
  duration: number;
  isPaid: boolean;
}

export interface SpecialDay {
  id?: number;
  name: string;
  date: string;
  type: "holiday" | "special_working_day";
  workingHours?: number;
}

export interface WorkTimeRulesResponse {
  success: boolean;
  code: number;
  message: string;
  error: string | null;
  data: WorkTimeRules;
}

export const workTimeRulesApi = {
  // Lấy quy định giờ làm việc
  get: () => axiosClient.get<WorkTimeRulesResponse>("/work-time-rules"),

  // Cập nhật quy định giờ làm việc
  update: (data: WorkTimeRules) =>
    axiosClient.put<WorkTimeRulesResponse>("/work-time-rules", data),

  // Reset về mặc định
  reset: () =>
    axiosClient.post<WorkTimeRulesResponse>("/work-time-rules/reset"),
};

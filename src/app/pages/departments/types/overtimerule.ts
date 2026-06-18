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

export interface TabConfig {
  id: string;
  label: string;
  icon: React.ReactNode;
}

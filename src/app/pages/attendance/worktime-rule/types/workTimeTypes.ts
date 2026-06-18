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

export interface WorkTimeRulesProps {
  rules: WorkTimeRules;
  onRulesChange: (updates: Partial<WorkTimeRules>) => void;
}

export interface BreakTimesSectionProps extends WorkTimeRulesProps {
  onBreakTimeChange: (index: number, field: string, value: any) => void;
  onAddBreakTime: () => void;
  onRemoveBreakTime: (index: number) => void;
}

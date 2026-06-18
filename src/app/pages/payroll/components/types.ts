// types.ts
export interface Allowance {
  id: string;
  name: string;
  type: "fixed" | "percentage";
  value: number;
  applicableTo: string;
  isTaxable: boolean;
}

export interface BonusRule {
  id: string;
  name: string;
  formula: string;
  applicableTo: string;
  type: "individual" | "team" | "department";
  conditions: BonusCondition[];
  isTaxable: boolean;
}

export interface BonusCondition {
  field: string;
  operator: ">" | "<" | ">=" | "<=" | "==";
  value: number;
}

export interface OTRule {
  dayType: "weekday" | "weekend" | "holiday";
  multiplier: number;
  startTime: string;
  endTime: string;
  minimumHours: number;
}

export interface TaxConfig {
  personalDeduction: number;
  dependentDeduction: number;
  taxBrackets: TaxBracket[];
  region: string;
}

export interface TaxBracket {
  min: number;
  max: number;
  rate: number;
}

export interface InsuranceConfig {
  socialInsurance: {
    companyRate: number;
    employeeRate: number;
    maxSalary: number;
  };
  healthInsurance: {
    companyRate: number;
    employeeRate: number;
    maxSalary: number;
  };
  unemploymentInsurance: {
    companyRate: number;
    employeeRate: number;
    maxSalary: number;
  };
}

export interface SalaryStructure {
  id: string;
  name: string;
  type: "monthly" | "hourly" | "commission" | "project" | "hybrid";
  components: string[];
  applicableTo: string[];
  isActive: boolean;
}

export interface PayrollSchedule {
  calculationDay: number;
  approvalDay: number;
  paymentDay: number;
  cutoffDate: number;
}

export interface AdvancedSettings {
  roundingMethod: "round" | "floor" | "ceil";
  decimalPlaces: number;
  autoCalculate: boolean;
  notifyOnCompletion: boolean;
  backupBeforeCalculation: boolean;
  auditLogRetention: number;
}

export type TabType =
  | "basic"
  | "allowance"
  | "bonus"
  | "structure"
  | "tax"
  | "schedule"
  | "advanced"
  | "formula";

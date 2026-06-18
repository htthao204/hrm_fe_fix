// src/types/salaryTypeTypes.ts
// Dùng chung cho toàn bộ dự án: page, component, api, modal,...

export type SalaryTypeCategory =
  | "basic"
  | "allowance"
  | "bonus"
  | "deduction"
  | "overtime";

export interface SalaryTypeItem {
  id: number;
  name: string;
  code: string;
  description?: string;
  category: SalaryTypeCategory;
  is_taxable: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  // Dùng cho table: STT tự sinh
  stt?: number;
}

export interface SalaryTypeCreateData {
  name: string;
  code: string;
  category: SalaryTypeCategory;
  description?: string;
  is_taxable?: boolean;
  is_active?: boolean;
}

export interface SalaryTypeUpdateData extends Partial<SalaryTypeCreateData> {
  id: number;
}

export interface PaginatedSalaryTypeResponse {
  success: boolean;
  data: SalaryTypeItem[];
  pagination: {
    totalItems: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
  };
}

export interface SalaryTypeImportResult {
  total: number;
  success: number;
  updated: number;
  failed: number;
  errors?: Array<{
    row: number;
    field: string;
    message: string;
  }>;
}

export interface SalaryTypeExportOptions {
  category?: SalaryTypeCategory;
  is_active?: boolean;
}

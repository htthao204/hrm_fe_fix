// types/holiday.ts
export interface Holiday {
  id: number;
  name: string;
  holidayDate: string;
  year: number;
  isRecurring: boolean;
  isActive: boolean;
  description?: string;
  type?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface HolidayCreateData {
  name: string;
  holidayDate: string;
  year: number;
  isRecurring?: boolean;
  description?: string;
  type?: string;
  isActive?: boolean;
}

export interface HolidayUpdateData extends HolidayCreateData {
  id: number;
}

export interface ImportResult {
  total: number;
  success: number;
  errors: string[];
  duplicates: number;
  updated: number;
}

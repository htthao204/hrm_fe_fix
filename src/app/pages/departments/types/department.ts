export interface Department {
  id: string;
  name: string;
  description?: string;
  manager?: {
    id: string;
    fullName: string;
    email?: string;
  };
  employeeCount?: number;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface DepartmentApiResponse {
  data: Department[];
  totalItems: number;
  currentPage: number;
  totalPages: number;
}

export interface SearchFilters {
  name: string;
  manager: string;
  status: string;
}

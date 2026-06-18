export interface Employee {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  avatar?: string;
  hireDate: string;
  deleted_at?: string;
  privateInfo?: {
    gender?: string;
    dateOfBirth?: string;
  };
  department?: {
    id: string;
    name: string;
  };
  position?: {
    id: string;
    name: string;
  };
}

export interface MappedEmployee {
  stt: number;
  employeeId: string;
  fullName: string;
  gender: string;
  dob: string;
  age: number | string;
  email: string;
  phone: string;
  department: string;
  position: string;
  hireDate: string;
  status: string;
  avatar?: string;
}

export interface SearchFilters {
  fullName: string;
  department: string;
  position: string;
  status: string;
}

export interface EmployeeApiResponse {
  data: Employee[];
  totalItem: number;
  currentPage?: number;
  totalPages?: number;
}

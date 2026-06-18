// src/api/employeeContractApi.ts
import axiosClient from "./axiosClient";

export interface EmployeeContract {
  id: number;
  employeeId: number;
  contractTypeId: number;
  contractNumber: string;
  contractName: string;
  startDate: string;
  endDate?: string;
  signDate: string;
  workLocation?: string;
  positionId: number;
  departmentId: number;

  // Thông tin lương và phúc lợi
  baseSalary: number;
  salaryType: "monthly" | "hourly" | "daily" | "project";
  probationPeriodDays?: number;
  probationSalary?: number;

  // Các loại phụ cấp
  positionAllowance?: number;
  responsibilityAllowance?: number;
  otherAllowances?: number;

  // Thông tin công việc
  workingHoursPerWeek?: number;
  jobDescription?: string;
  responsibilities?: string;

  // Trạng thái hợp đồng
  status: "draft" | "active" | "expired" | "terminated" | "cancelled";
  terminationDate?: string;
  terminationReason?: string;

  // Người ký hợp đồng
  signedByEmployee: boolean;
  signedByCompany: boolean;
  companySignerId?: number;
  employeeSignedAt?: string;
  companySignedAt?: string;

  // File đính kèm
  contractFilePath?: string;
  attachmentPaths?: string[];

  createdBy: number;
  updatedBy?: number;
  createdAt?: string;
  updatedAt?: string;

  // Relations
  employee?: {
    id: number;
    employeeCode: string;
    fullName: string;
    email: string;
    phone?: string;
  };
  contractType?: {
    id: number;
    name: string;
    code: string;
    durationMonths?: number;
  };
  department?: {
    id: number;
    name: string;
    code: string;
  };
  position?: {
    id: number;
    name: string;
  };
  companySigner?: {
    id: number;
    fullName: string;
    employeeCode: string;
  };
  creator?: {
    id: number;
    fullName: string;
  };
  updater?: {
    id: number;
    fullName: string;
  };
  amendments?: ContractAmendment[];
}

export interface ContractAmendment {
  id: number;
  contractId: number;
  amendmentNumber: string;
  amendmentDate: string;
  amendmentType:
    | "salary_adjustment"
    | "position_change"
    | "extension"
    | "other";
  changeDescription: string;
  oldData?: any;
  newData?: any;
  effectiveDate: string;
  status: "draft" | "active" | "cancelled";
  amendmentFilePath?: string;
  createdBy: number;
  approvedBy?: number;
  approvedAt?: string;
  createdAt?: string;
  updatedAt?: string;

  // Relations
  contract?: EmployeeContract;
  creator?: {
    id: number;
    fullName: string;
  };
  approver?: {
    id: number;
    fullName: string;
  };
}

export interface ContractType {
  id: number;
  name: string;
  code: string;
  description?: string;
  durationMonths?: number;
  isRenewable: boolean;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface EmployeeContractPayload {
  employeeId: number;
  contractTypeId: number;
  contractNumber?: string;
  contractName: string;
  startDate: string;
  endDate?: string;
  signDate: string;
  workLocation?: string;
  positionId: number;
  departmentId: number;
  baseSalary: number;
  salaryType?: "monthly" | "hourly" | "daily" | "project";
  probationPeriodDays?: number;
  probationSalary?: number;
  positionAllowance?: number;
  responsibilityAllowance?: number;
  otherAllowances?: number;
  workingHoursPerWeek?: number;
  jobDescription?: string;
  responsibilities?: string;
  status?: "draft" | "active" | "expired" | "terminated" | "cancelled";
  contractFilePath?: string;
  attachmentPaths?: string[];
  createdBy: number;
}

export interface ContractAmendmentPayload {
  contractId: number;
  amendmentNumber?: string;
  amendmentDate: string;
  amendmentType:
    | "salary_adjustment"
    | "position_change"
    | "extension"
    | "other";
  changeDescription: string;
  oldData?: any;
  newData?: any;
  effectiveDate: string;
  amendmentFilePath?: string;
  createdBy: number;
}

export interface EmployeeContractSearchDTO {
  employeeId?: number;
  employeeName?: string;
  contractNumber?: string;
  contractTypeId?: number;
  departmentId?: number;
  status?: string;
  startDateFrom?: string;
  startDateTo?: string;
  endDateFrom?: string;
  endDateTo?: string;
  signedByEmployee?: boolean;
  signedByCompany?: boolean;
}

export interface ContractStatistics {
  totalContracts: number;
  activeContracts: number;
  expiringThisMonth: number;
  byStatus: Array<{
    status: string;
    count: number;
  }>;
  byDepartment: Array<{
    departmentId: number;
    count: number;
    department?: {
      name: string;
    };
  }>;
  byContractType: Array<{
    contractTypeId: number;
    count: number;
    contractType?: {
      name: string;
    };
  }>;
}

// ==============================
// API CALLS - EMPLOYEE CONTRACTS
// ==============================
export const employeeContractApi = {
  /**
   * Lấy danh sách hợp đồng có phân trang
   * Backend: GET /contracts/contracts?page=1&pageSize=10
   */
  getAllPaging: (page: number = 1, pageSize: number = 10) => {
    return axiosClient.get(`employee-contracts`, {
      params: { page, pageSize },
    });
  },

  /**
   * Lọc + phân trang hợp đồng
   * Backend: GET /contracts/contracts?page=1&pageSize=10&employeeId=...&contractTypeId=...&status=...
   */
  getAllFilter: (
    page: number = 1,
    pageSize: number = 10,
    filter?: EmployeeContractSearchDTO,
  ) => {
    const params = new URLSearchParams();
    params.append("page", page.toString());
    params.append("pageSize", pageSize.toString());

    if (filter) {
      Object.entries(filter).forEach(([key, value]) => {
        if (value !== undefined && value !== "" && value !== null) {
          params.append(key, value.toString());
        }
      });
    }

    return axiosClient.get(`employee-contracts?${params.toString()}`);
  },

  /**
   * Lấy thống kê hợp đồng
   * Backend: GET /contracts/contracts/statistics
   */
  getStatistics: () => {
    return axiosClient.get(`employee-contracts/statistics`);
  },

  /**
   * Lấy chi tiết hợp đồng theo ID
   * Backend: GET /contracts/contracts/:id
   */
  getById: (id: number) => {
    return axiosClient.get(`employee-contracts/${id}`);
  },

  /**
   * Tạo hợp đồng mới
   * Backend: POST /contracts/contracts
   */
  create: (data: EmployeeContractPayload) => {
    return axiosClient.post(`employee-contracts`, data);
  },

  /**
   * Cập nhật hợp đồng theo ID
   * Backend: PUT /contracts/contracts/:id
   */
  update: (id: number, data: Partial<EmployeeContractPayload>) => {
    return axiosClient.put(`employee-contracts/${id}`, data);
  },

  /**
   * Xóa hợp đồng theo ID
   * Backend: DELETE /contracts/contracts/:id
   */
  delete: (id: number) => {
    return axiosClient.delete(`employee-contracts/${id}`);
  },

  /**
   * Lấy hợp đồng theo nhân viên ID
   * Backend: GET /contracts/contracts/employee/:employeeId
   */
  getByEmployeeId: (employeeId: number) => {
    return axiosClient.get(`employee-contracts/employee/${employeeId}`);
  },

  /**
   * Cập nhật trạng thái hợp đồng
   * Backend: PATCH /contracts/contracts/:id/status
   */
  updateStatus: (id: number, status: string, updatedBy: number) => {
    return axiosClient.patch(`employee-contracts/${id}/status`, {
      status,
      updatedBy,
    });
  },

  /**
   * Ký hợp đồng
   * Backend: PATCH /contracts/contracts/:id/sign
   */
  signContract: (
    id: number,
    signedBy: "employee" | "company",
    signerId: number,
  ) => {
    return axiosClient.patch(`employee-contracts/${id}/sign`, {
      signedBy,
      signerId,
    });
  },

  /**
   * Lấy hợp đồng sắp hết hạn
   * Backend: GET /contracts/contracts/expiring?days=30
   */
  getExpiringContracts: (days: number = 30) => {
    return axiosClient.get(`employee-contracts/expiring`, {
      params: { days },
    });
  },

  /**
   * Export danh sách hợp đồng
   * Backend: GET /contracts/contracts/export
   */
  exportContracts: (filter?: EmployeeContractSearchDTO) => {
    const params = new URLSearchParams();

    if (filter) {
      Object.entries(filter).forEach(([key, value]) => {
        if (value !== undefined && value !== "" && value !== null) {
          params.append(key, value.toString());
        }
      });
    }

    return axiosClient.get(
      `/emplemployee-contracts/export?${params.toString()}`,
      {
        rseType: "blob",
      },
    );
  },
};

// ==============================
// API CALLS - CONTRACT TYPES
// ==============================
export const contractTypeApi = {
  /**
   * Lấy danh sách loại hợp đồng
   * Backend: GET /contracts/types
   */
  getAll: () => {
    return axiosClient.get(`/contracts/types`);
  },

  /**
   * Lấy loại hợp đồng theo ID
   * Backend: GET /contracts/types/:id
   */
  getById: (id: number) => {
    return axiosClient.get(`/contracts/types/${id}`);
  },

  /**
   * Tạo loại hợp đồng mới
   * Backend: POST /contracts/types
   */
  create: (data: Partial<ContractType>) => {
    return axiosClient.post(`/contracts/types`, data);
  },

  /**
   * Cập nhật loại hợp đồng
   * Backend: PUT /contracts/types/:id
   */
  update: (id: number, data: Partial<ContractType>) => {
    return axiosClient.put(`/contracts/types/${id}`, data);
  },

  /**
   * Xóa loại hợp đồng
   * Backend: DELETE /contracts/types/:id
   */
  delete: (id: number) => {
    return axiosClient.delete(`/contracts/types/${id}`);
  },

  /**
   * Lấy danh sách loại hợp đồng active (cho dropdown)
   * Backend: GET /contracts/types/active
   */
  getActive: () => {
    return axiosClient.get(`/contracts/types/active`);
  },
};

// ==============================
// API CALLS - CONTRACT AMENDMENTS
// ==============================
export const contractAmendmentApi = {
  /**
   * Lấy danh sách phụ lục hợp đồng
   * Backend: GET /contracts/amendments
   */
  getAll: (page: number = 1, pageSize: number = 10, filter?: any) => {
    const params = new URLSearchParams();
    params.append("page", page.toString());
    params.append("pageSize", pageSize.toString());

    if (filter) {
      Object.entries(filter).forEach(([key, value]) => {
        if (value !== undefined && value !== "" && value !== null) {
          params.append(key, value.toString());
        }
      });
    }

    return axiosClient.get(`/contracts/amendments?${params.toString()}`);
  },

  /**
   * Lấy phụ lục theo ID
   * Backend: GET /contracts/amendments/:id
   */
  getById: (id: number) => {
    return axiosClient.get(`/contracts/amendments/${id}`);
  },

  /**
   * Lấy phụ lục theo hợp đồng ID
   * Backend: GET /contracts/amendments/contract/:contractId
   */
  getByContractId: (contractId: number) => {
    return axiosClient.get(`/contracts/amendments/contract/${contractId}`);
  },

  /**
   * Tạo phụ lục mới
   * Backend: POST /contracts/amendments
   */
  create: (data: ContractAmendmentPayload) => {
    return axiosClient.post(`/contracts/amendments`, data);
  },

  /**
   * Cập nhật phụ lục
   * Backend: PUT /contracts/amendments/:id
   */
  update: (id: number, data: Partial<ContractAmendmentPayload>) => {
    return axiosClient.put(`/contracts/amendments/${id}`, data);
  },

  /**
   * Xóa phụ lục
   * Backend: DELETE /contracts/amendments/:id
   */
  delete: (id: number) => {
    return axiosClient.delete(`/contracts/amendments/${id}`);
  },

  /**
   * Phê duyệt phụ lục
   * Backend: PATCH /contracts/amendments/:id/approve
   */
  approve: (id: number, approvedBy: number, comments?: string) => {
    return axiosClient.patch(`/contracts/amendments/${id}/approve`, {
      approvedBy,
      comments,
    });
  },
};

export default employeeContractApi;

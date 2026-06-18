// src/services/employeeSalaryGradeApi.ts
import axiosClient from "./axiosClient";

export const employeeSalaryGradeApi = {
  // ===============================
  // GÁN BẬC LƯƠNG & QUẢN LÝ
  // ===============================

  // Gán bậc lương mới cho nhân viên (tự động hủy bậc cũ)
  assignGrade: (data: {
    employee_id: number;
    salary_grade_id: number;
    reason?: string;
    approved_by?: number;
  }) => axiosClient.post("employee-salary-grades/assign", data),

  // Lấy bậc lương hiện tại của nhân viên
  getCurrentGrade: (employee_id: number) =>
    axiosClient.get(`employee-salary-grades/current/${employee_id}`),

  // Lấy lịch sử gán bậc lương (có phân trang)
  getHistory: (employee_id: number, page: number = 1, limit: number = 10) =>
    axiosClient.get(
      `employee-salary-grades/history/${employee_id}?page=${page}&limit=${limit}`,
    ),

  // Tìm kiếm toàn bộ lịch sử gán bậc lương
  search: (
    query?: string,
    employee_id?: number,
    salary_grade_id?: number,
    page: number = 1,
    limit: number = 10,
  ) => {
    const params: any = { page, limit };
    if (query) params.q = query;
    if (employee_id) params.employee_id = employee_id;
    if (salary_grade_id) params.salary_grade_id = salary_grade_id;

    return axiosClient.get("employee-salary-grades/search", { params });
  },

  // Lấy danh sách nhân viên đang dùng 1 bậc lương
  getEmployeesByGrade: (salary_grade_id: number, onlyCurrent: boolean = true) =>
    axiosClient.get(
      `employee-salary-grades/by-grade/${salary_grade_id}?current=${onlyCurrent}`,
    ),

  // Kết thúc bậc lương (nghỉ việc, chuyển bậc...)
  terminateGrade: (
    assignment_id: number,
    data: { end_date?: string; reason?: string },
  ) =>
    axiosClient.patch(
      `employee-salary-grades/terminate/${assignment_id}`,
      data,
    ),

  // Thống kê: bao nhiêu người đang dùng từng bậc lương
  getGradeUsageStats: () =>
    axiosClient.get("employee-salary-grades/stats/usage"),
};

// ===============================
// HELPER FUNCTIONS (TÙY CHỌN)
// ===============================

/**
 * Helper: Gán bậc lương + thông báo
 */
export const handleAssignGrade = async (
  data: Parameters<typeof employeeSalaryGradeApi.assignGrade>[0],
) => {
  try {
    const response = await employeeSalaryGradeApi.assignGrade(data);
    return {
      success: true,
      data: response.data,
      message: "Gán bậc lương thành công!",
    };
  } catch (error: any) {
    console.error("Lỗi gán bậc lương:", error);
    return {
      success: false,
      message:
        error.response?.data?.message ||
        "Gán bậc lương thất bại. Vui lòng thử lại.",
    };
  }
};

/**
 * Helper: Kết thúc bậc lương + thông báo
 */
export const handleTerminateGrade = async (
  assignment_id: number,
  end_date?: string,
  reason?: string,
) => {
  try {
    const response = await employeeSalaryGradeApi.terminateGrade(
      assignment_id,
      {
        end_date,
        reason,
      },
    );
    return {
      success: true,
      data: response.data,
      message: "Kết thúc bậc lương thành công!",
    };
  } catch (error: any) {
    console.error("Lỗi kết thúc bậc lương:", error);
    return {
      success: false,
      message: error.response?.data?.message || "Không thể kết thúc bậc lương.",
    };
  }
};

export default employeeSalaryGradeApi;

import axiosClient from "./axiosClient";

export interface AttendanceSummary {
  id: number;
  employee_id: number;
  total_working_days: number;
  total_present_days: number;
  total_absent_days: number;
  total_late_days: number;
  total_early_days: number;
  total_leave_days: number;
  total_overtime_hours: number;
  total_actual_hours: number;
  summary_month: string; // dạng "YYYY-MM"
  created_at?: string;
  updated_at?: string;
  // Thông tin employee từ association
  summaryEmployee?: {
    id: number;
    fullName: string;
    employeeCode: string;
    departmentId: number;
  };
}

export interface MonthlyAttendanceData {
  month: string;
  year: number;
  present: number;
  late: number;
  early: number;
  absent_days: number;
  leave_days: number;
  overtime_hours: number;
  actual_hours: number;
  working_days: number;
  attendance_rate: number;
}

export interface AttendanceSummaryPayload {
  employee_id: number;
  summary_month: string;
  total_working_days?: number;
  total_present_days?: number;
  total_absent_days?: number;
  total_late_days?: number;
  total_early_days?: number;
  total_leave_days?: number;
  total_overtime_hours?: number;
  total_actual_hours?: number;
}

// 🟢 SỬA: Loại bỏ page và pageSize từ filter DTO
export interface AttendanceSummaryFilterDTO {
  summaryMonth?: string;
  employeeName?: string;
  departmentName?: string;
  // ❌ LOẠI BỎ page và pageSize
}

export interface PaginatedResponse<T> {
  data: T[];
  totalItems: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface YearlySummaryResponse {
  success: boolean;
  data: {
    monthly_data: MonthlyAttendanceData[];
    summary: {
      present_days: number;
      absent_days: number;
      late_days: number;
      early_days: number;
      overtime_hours: number;
      attendance_rate: number;
      average_hours_per_day: number;
    };
  };
  message?: string;
}

export interface AttendanceOverview {
  period: string;
  totalEmployees: number;
  totalPresent: number;
  totalAbsent: number;
  totalLate: number;
  averageAttendanceRate: number;
  totalWorkingHours: number;
  totalOvertime: number;
}

export interface DepartmentStats {
  department: string;
  totalEmployees: number;
  presentRate: number;
  absentRate: number;
  lateRate: number;
  averageHours: number;
  totalOvertime: number;
}

// ==============================
// 🟩 API CALLS - ĐÃ SỬA LỖI TRÙNG PARAMS
// ==============================
export const attendanceSummaryApi = {
  /**
   * Lọc + phân trang tổng hợp chấm công
   * Backend: GET /attendance-summaries/filter?page=1&pageSize=10&summaryMonth=2025-10
   */
  getAllFilter: (
    page: number = 1,
    pageSize: number = 10,
    filter?: AttendanceSummaryFilterDTO, // 🟢 Giờ filter không có page/pageSize
  ) => {
    const params = new URLSearchParams();
    params.append("page", page.toString());
    params.append("pageSize", pageSize.toString());

    if (filter) {
      Object.entries(filter).forEach(([key, value]) => {
        if (value !== undefined && value !== "" && value !== null) {
          // 🟢 SỬA: Loại bỏ page và pageSize từ filter để tránh trùng
          if (key !== "page" && key !== "pageSize") {
            const backendKey =
              key === "employeeName"
                ? "employeeName"
                : key === "summaryMonth"
                  ? "summaryMonth"
                  : key;
            params.append(backendKey, value.toString());
          }
        }
      });
    }

    console.log(
      "🔍 Final API URL:",
      `/attendance-summaries/filter?${params.toString()}`,
    );

    return axiosClient.get<PaginatedResponse<AttendanceSummary>>(
      `/attendance-summaries/filter?${params.toString()}`,
    );
  },

  /**
   * Lấy tổng hợp chấm công theo ID
   * Backend: GET /attendance-summaries/:id
   */
  getById: (id: number) => {
    return axiosClient.get<AttendanceSummary>(`/attendance-summaries/${id}`);
  },

  /**
   * Lấy tổng hợp chấm công theo Employee ID và tháng
   * Backend: GET /attendance-summaries/employee/:employeeId/month/:month
   */
  getByEmployeeAndMonth: (employeeId: number, month: string) => {
    return axiosClient.get<AttendanceSummary>(
      `/attendance-summaries/employee/${employeeId}/month/${month}`,
    );
  },

  /**
   * Lấy overview thống kê theo tháng
   * Backend: GET /attendance-summaries/overview/:month
   */
  getOverview: (month: string) => {
    return axiosClient.get<AttendanceOverview>(
      `/attendance-summaries/overview/${month}`,
    );
  },

  /**
   * Lấy thống kê theo phòng ban
   * Backend: GET /attendance-summaries/department-stats/:month
   */
  getDepartmentStats: (month: string) => {
    return axiosClient.get<DepartmentStats[]>(
      `/attendance-summaries/department-stats/${month}`,
    );
  },

  /**
   * Lấy yearly summary cho employee
   * Backend: GET /attendance-summaries/employee/:employeeId/year/:year
   */
  getYearlySummary: (employeeId: number, year: string) => {
    return axiosClient.get<YearlySummaryResponse>(
      `/attendance-summaries/employee/${employeeId}/year/${year}`,
    );
  },

  /**
   * Tạo bản ghi tổng hợp chấm công mới
   * Backend: POST /attendance-summaries
   */
  create: (data: AttendanceSummaryPayload) => {
    return axiosClient.post<AttendanceSummary>(`/attendance-summaries`, data);
  },

  /**
   * Cập nhật bản ghi tổng hợp chấm công
   * Backend: PUT /attendance-summaries/:id
   */
  update: (id: number, data: Partial<AttendanceSummaryPayload>) => {
    return axiosClient.put<AttendanceSummary>(
      `/attendance-summaries/${id}`,
      data,
    );
  },

  /**
   * Xóa bản ghi tổng hợp chấm công
   * Backend: DELETE /attendance-summaries/:id
   */
  delete: (id: number) => {
    return axiosClient.delete(`/attendance-summaries/${id}`);
  },

  /**
   * Test endpoint
   * Backend: GET /attendance-summaries/test
   */
  test: () => {
    return axiosClient.get(`/attendance-summaries/test`);
  },
};

// ==============================
// 🟦 HELPER FUNCTIONS CHO ATTENDANCE SUMMARY PAGE
// ==============================

/**
 * Helper để lấy thống kê cả năm từ API yearly summary mới
 */
export const getYearlySummaryFromMonthlyData = async (
  employeeId: number,
  year: number,
): Promise<YearlySummaryResponse> => {
  try {
    console.log(
      `🎯 Requesting yearly summary for employee ${employeeId}, year ${year}`,
    );

    // SỬA: Sử dụng API yearly summary mới thay vì gọi từng tháng
    const response = await attendanceSummaryApi.getYearlySummary(
      employeeId,
      year.toString(),
    );

    if (response.data && response.data.success) {
      console.log(` Got yearly summary data:`, response.data);
      return response.data;
    } else {
      console.warn(`⚠️ No yearly summary data returned`);
      // Trả về dữ liệu mặc định nếu không có data
      return getDefaultYearlySummary(year);
    }
  } catch (error: any) {
    console.error(`💥 Error getting yearly summary:`, error);

    // Nếu API yearly summary chưa có, fallback về phương pháp cũ
    if (error.response?.status === 404) {
      console.log(
        `🔄 Yearly summary API not available, falling back to monthly calls`,
      );
      return await getYearlySummaryFromMonthlyCalls(employeeId, year);
    }

    return {
      success: false,
      data: {
        monthly_data: [],
        summary: {
          present_days: 0,
          absent_days: 0,
          late_days: 0,
          early_days: 0,
          overtime_hours: 0,
          attendance_rate: 0,
          average_hours_per_day: 0,
        },
      },
      message: error.response?.data?.message || "Lỗi khi lấy thống kê năm",
    };
  }
};

/**
 * Fallback: Lấy dữ liệu năm bằng cách gọi từng tháng (cho API cũ)
 */
const getYearlySummaryFromMonthlyCalls = async (
  employeeId: number,
  year: number,
): Promise<YearlySummaryResponse> => {
  try {
    const monthlyData: MonthlyAttendanceData[] = [];
    const months = [
      "Tháng 1",
      "Tháng 2",
      "Tháng 3",
      "Tháng 4",
      "Tháng 5",
      "Tháng 6",
      "Tháng 7",
      "Tháng 8",
      "Tháng 9",
      "Tháng 10",
      "Tháng 11",
      "Tháng 12",
    ];

    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth() + 1;

    for (let month = 1; month <= 12; month++) {
      // Bỏ qua tháng tương lai
      if (year === currentYear && month > currentMonth) {
        monthlyData.push({
          month: months[month - 1],
          year,
          present: 0,
          late: 0,
          early: 0,
          absent_days: 0,
          leave_days: 0,
          overtime_hours: 0,
          actual_hours: 0,
          working_days: 0,
          attendance_rate: 0,
        });
        continue;
      }

      const monthStr = `${year}-${month.toString().padStart(2, "0")}`;

      try {
        const response = await attendanceSummaryApi.getByEmployeeAndMonth(
          employeeId,
          monthStr,
        );

        if (response.data) {
          const summary = response.data;
          const monthly: MonthlyAttendanceData = {
            month: months[month - 1],
            year,
            present: summary.total_present_days || 0,
            late: summary.total_late_days || 0,
            early: summary.total_early_days || 0,
            absent_days: summary.total_absent_days || 0,
            leave_days: summary.total_leave_days || 0,
            overtime_hours: summary.total_overtime_hours || 0,
            actual_hours: summary.total_actual_hours || 0,
            working_days: summary.total_working_days || 0,
            attendance_rate:
              summary.total_working_days > 0
                ? Number(
                    (
                      (summary.total_present_days /
                        summary.total_working_days) *
                      100
                    ).toFixed(1),
                  )
                : 0,
          };
          monthlyData.push(monthly);
        }
      } catch (error) {
        console.warn(`No data for ${monthStr}`);
        monthlyData.push({
          month: months[month - 1],
          year,
          present: 0,
          late: 0,
          early: 0,
          absent_days: 0,
          leave_days: 0,
          overtime_hours: 0,
          actual_hours: 0,
          working_days: 0,
          attendance_rate: 0,
        });
      }
    }

    // Tính tổng quan năm
    const summary = monthlyData.reduce(
      (acc, month) => ({
        present_days: acc.present_days + month.present,
        absent_days: acc.absent_days + month.absent_days,
        late_days: acc.late_days + month.late,
        early_days: acc.early_days + month.early,
        overtime_hours: acc.overtime_hours + month.overtime_hours,
        total_working_days: acc.total_working_days + month.working_days,
        total_actual_hours: acc.total_actual_hours + month.actual_hours,
      }),
      {
        present_days: 0,
        absent_days: 0,
        late_days: 0,
        early_days: 0,
        overtime_hours: 0,
        total_working_days: 0,
        total_actual_hours: 0,
      },
    );

    const attendance_rate =
      summary.total_working_days > 0
        ? Number(
            ((summary.present_days / summary.total_working_days) * 100).toFixed(
              1,
            ),
          )
        : 0;

    const average_hours_per_day =
      summary.present_days > 0
        ? Number((summary.total_actual_hours / summary.present_days).toFixed(1))
        : 0;

    return {
      success: true,
      data: {
        monthly_data: monthlyData,
        summary: {
          present_days: summary.present_days,
          absent_days: summary.absent_days,
          late_days: summary.late_days,
          early_days: summary.early_days,
          overtime_hours: Number(summary.overtime_hours.toFixed(1)),
          attendance_rate: attendance_rate,
          average_hours_per_day: average_hours_per_day,
        },
      },
    };
  } catch (error: any) {
    console.error("Error in monthly fallback:", error);
    return getDefaultYearlySummary(year);
  }
};

/**
 * Dữ liệu mặc định khi không có data
 */
const getDefaultYearlySummary = (year: number): YearlySummaryResponse => {
  const months = [
    "Tháng 1",
    "Tháng 2",
    "Tháng 3",
    "Tháng 4",
    "Tháng 5",
    "Tháng 6",
    "Tháng 7",
    "Tháng 8",
    "Tháng 9",
    "Tháng 10",
    "Tháng 11",
    "Tháng 12",
  ];

  const monthlyData = months.map((month) => ({
    month,
    year,
    present: 0,
    late: 0,
    early: 0,
    absent_days: 0,
    leave_days: 0,
    overtime_hours: 0,
    actual_hours: 0,
    working_days: 0,
    attendance_rate: 0,
  }));

  return {
    success: true,
    data: {
      monthly_data: monthlyData,
      summary: {
        present_days: 0,
        absent_days: 0,
        late_days: 0,
        early_days: 0,
        overtime_hours: 0,
        attendance_rate: 0,
        average_hours_per_day: 0,
      },
    },
  };
};

/**
 * Helper để xuất báo cáo
 */
export const exportAttendanceReport = async (
  employeeId: number,
  year: number,
): Promise<Blob> => {
  try {
    // TODO: Gọi API export thực tế khi có
    const reportData = {
      employeeId,
      year,
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], {
      type: "application/json",
    });

    return blob;
  } catch (error: any) {
    console.error("Lỗi khi xuất báo cáo:", error);
    throw new Error(error.message || "Lỗi khi xuất báo cáo");
  }
};

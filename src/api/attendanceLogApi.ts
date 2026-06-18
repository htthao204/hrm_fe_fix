// src/api/attendanceLogApi.ts
import axiosClient from "./axiosClient";

export interface AttendanceLog {
  id: number;
  employeeId: number;
  employeeName?: string;
  logTime: string;
  action: "CHECKIN" | "CHECKOUT";
  source?: "DEVICE" | "FACE_RECOGNITION" | "MANUAL" | "MOBILE";
  status?: "SUCCESS" | "FAILED" | "LATE" | "EARLY";
  location?: string | null;
  deviceId?: string | null;
  notes?: string | null;
  created_at?: string;
}

export interface AttendanceLogPayload {
  employeeId: number;
  logTime: string;
  action: "CHECKIN" | "CHECKOUT";
  source?: "DEVICE" | "FACE_RECOGNITION" | "MANUAL" | "MOBILE";
  status?: "SUCCESS" | "FAILED" | "LATE" | "EARLY";
  location?: string;
  deviceId?: string;
  notes?: string;
}

export interface AttendanceLogFilter {
  employeeName?: string;
  action?: "CHECKIN" | "CHECKOUT";
  status?: "SUCCESS" | "FAILED" | "LATE" | "EARLY";
  source?: "DEVICE" | "FACE_RECOGNITION" | "MANUAL" | "MOBILE";
  startDate?: string;
  endDate?: string;
}

export interface TodayAttendance {
  id: string;
  date: string;
  checkIn: string;
  checkOut: string;
  status: "present" | "late" | "early" | "absent";
  location: string;
}

export interface CheckInOutData {
  employeeId: string;
  logTime: string;
  location: string;
  source?: "MOBILE";
}

/* ==============================
 * API CALLS - ATTENDANCE LOGS
 * ============================== */

export const attendanceLogApi = {
  /* ==================== ADMIN FUNCTIONS ==================== */

  /**
   * 🟦 Lấy danh sách chấm công có phân trang + filter
   * Backend: GET /attendance-logs/all/page?page=1&pageSize=10
   */
  getAllPaging: (
    page: number = 1,
    pageSize: number = 10,
    filter?: AttendanceLogFilter,
  ) => {
    const params = new URLSearchParams();
    params.append("page", page.toString());
    params.append("pageSize", pageSize.toString());

    if (filter) {
      Object.entries(filter).forEach(([key, value]) => {
        if (value !== undefined && value !== "")
          params.append(key, value.toString());
      });
    }

    return axiosClient.get(`/attendance-logs/filter?${params.toString()}`);
  },

  /**
   * 🟩 Tạo bản ghi chấm công mới
   * Backend: POST /attendance-logs
   */
  create: (data: AttendanceLogPayload) => {
    return axiosClient.post(`/attendance-logs`, data);
  },

  /**
   * 🟨 Cập nhật bản ghi chấm công theo ID
   * Backend: PUT /attendance-logs/:id
   */
  update: (id: number, data: Partial<AttendanceLogPayload>) => {
    return axiosClient.put(`/attendance-logs/${id}`, data);
  },

  /**
   * 🟥 Xóa bản ghi chấm công theo ID
   * Backend: DELETE /attendance-logs/:id
   */
  delete: (id: number) => {
    return axiosClient.delete(`/attendance-logs/${id}`);
  },

  /**
   * 🟪 Xuất Excel danh sách chấm công (lọc theo điều kiện)
   * Backend: GET /attendance-logs/export/excel
   */
  exportExcel: (filter?: AttendanceLogFilter) => {
    const params = new URLSearchParams();
    if (filter) {
      Object.entries(filter).forEach(([key, value]) => {
        if (value !== undefined && value !== "")
          params.append(key, value.toString());
      });
    }

    return axiosClient.get(`/attendance-logs/export/excel`, {
      params,
      responseType: "blob",
    });
  },

  /* ==================== EMPLOYEE FUNCTIONS ==================== */

  /**
   * 👤 Lấy thông tin chấm công hôm nay của nhân viên
   * Backend: GET /attendance/today/:employeeId
   */
  getTodayAttendance: (employeeId: string) => {
    return axiosClient.get(`/attendance/today/${employeeId}`);
  },

  /**
   * 👤 Check-in
   * Backend: POST /attendance/checkin
   */
  checkIn: (data: CheckInOutData) => {
    return axiosClient.post(`/attendance/checkin`, {
      employeeId: data.employeeId,
      logTime: data.logTime,
      action: "CHECKIN" as const,
      source: data.source || "MOBILE",
      location: data.location,
      status: "SUCCESS",
    });
  },

  /**
   * 👤 Check-out
   * Backend: POST /attendance/checkout
   */
  checkOut: (data: CheckInOutData) => {
    return axiosClient.post(`/attendance/checkout`, {
      employeeId: data.employeeId,
      logTime: data.logTime,
      action: "CHECKOUT" as const,
      source: data.source || "MOBILE",
      location: data.location,
      status: "SUCCESS",
    });
  },

  /**
   * 👤 Lấy lịch sử chấm công của nhân viên theo tháng/năm
   * Backend: GET /attendance/history/:employeeId?month=1&year=2024
   */
  getEmployeeAttendanceHistory: (
    employeeId: string,
    month: number,
    year: number,
  ) => {
    return axiosClient.get(
      `/attendance/history/${employeeId}?month=${month}&year=${year}`,
    );
  },

  /* ==================== LOCATION FUNCTIONS ==================== */

  /**
   * 📍 Lấy vị trí hiện tại (helper function)
   */
  getCurrentLocation: (): Promise<string> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Trình duyệt không hỗ trợ GPS"));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          resolve(`${latitude}, ${longitude}`);
        },
        (error) => {
          reject(new Error("Không thể lấy vị trí hiện tại"));
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        },
      );
    });
  },
};

export default attendanceLogApi;

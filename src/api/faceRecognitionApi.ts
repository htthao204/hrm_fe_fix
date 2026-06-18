// src/services/faceRecognitionApi.ts

// ==============================
// IMPORT EMPLOYEE API
// ==============================
import { employeeApi, type Employee } from "./employeeApi";

export interface EmployeeListResponse {
  success: boolean;
  data: Employee[];
  total: number;
  page: number;
  page_size: number;
}

export interface RecognitionResult {
  success: boolean;
  message: string;
  data?: {
    employee_id: string;
    employee_code: string;
    name: string;
    confidence: number;
    action: string;
    attendance_status: string;
    message: string;
    timestamp: string;
    success: boolean;
  };
  error?: string;
}
export interface RealTimeRecognitionResponse {
  success: boolean;
  verified?: boolean;
  employee_id?: string;
  employee_code?: string;
  name?: string;
  confidence?: number;
  similarity?: number;
  face_count?: number;
  action?: "CHECKIN" | "CHECKOUT";
  message?: string;
  timestamp?: string;
  error?: string;

  // ANTI-SPOOFING FIELDS
  spoof_detected?: boolean;
  spoof_check?: {
    status: string;
    confidence: number;
    method: string;
  };

  debug_image?: string;
  cooldown_remaining?: number;
  last_action?: string;
  last_time?: string;
}
export interface RecognitionApiResponse {
  success: boolean;
  message: string;
  data?: {
    employee_id: string;
    employee_code: string;
    name: string;
    confidence: number;
    action: string;
    attendance_status: string;
    message: string;
    timestamp: string;
    success: boolean;
  };
  error?: string;
}
export const handleRealTimeRecognitionFromFile = async (
  employeeId: string,
  imageBlob: Blob
): Promise<RealTimeRecognitionResponse> => {
  try {
    // Convert Blob thành base64
    const imageBase64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(imageBlob);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });

    console.log("🔄 Gọi REAL-TIME recognition với anti-spoofing...");

    const response = await apiRequest("/recognize/realtime", {
      method: "POST",
      body: JSON.stringify({
        employee_id: employeeId,
        image: imageBase64,
      }),
    });

    console.log("📨 Real-time recognition response:", response);
    return response;
  } catch (error: any) {
    console.error("💥 Lỗi real-time recognition:", error);
    throw new Error(error.message || "Lỗi nhận diện real-time");
  }
};
export interface MultiRecognitionResult {
  success: boolean;
  recognized_count: number;
  unknown_count: number;
  recognized_faces: Array<{
    employee_id: string;
    employee_code: string;
    name: string;
    confidence: number;
    action: string;
    attendance_status: string;
    attendance_message: string;
    timestamp: string;
  }>;
  timestamp: string;
  error?: string;
  attendance_summary?: {
    total_attendance: number;
    message: string;
  };
}

export interface DatasetInfo {
  employee_id: string;
  employee_code: string;
  full_name: string;
  image_count: number;
  last_updated: string;
  has_dataset: boolean;
}

export interface CloudinaryUsage {
  usage: {
    usage: number;
    limit: number;
    percent_used: number;
  };
  plan: string;
}

export interface CaptureFacePayload {
  face_id: string;
  auto_delete_old?: boolean;
  max_images?: number;
  quality?: number;
}

export interface CaptureFaceResponse {
  success: boolean;
  message: string;
  auto_trained?: boolean;
  data?: {
    employee_id: string;
    images_captured: number;
  };
}

export interface TrainModelResponse {
  success: boolean;
  message: string;
}

export interface DeleteDatasetResponse {
  success: boolean;
  message: string;
  deleted_count: number;
  errors?: string[];
}

export interface HealthCheckResponse {
  success: boolean;
  service: string;
  status: string;
  database: string;
  cascade_file: string;
  timestamp: string;
  error?: string;
}

export interface AttendanceRecord {
  id: string;
  employee_id: string;
  employee_code: string;
  name: string;
  timestamp: string;
  date: string;
  time: string;
  confidence: number;
  status: "present" | "absent" | "late" | "early_leave";
  location?: string;
  device_id?: string;
  image_url?: string;
}

export interface AttendanceHistoryResponse {
  success: boolean;
  data: {
    records: AttendanceRecord[];
    total_count: number;
    page: number;
    page_size: number;
    total_pages: number;
    summary: {
      total_days: number;
      present_days: number;
      absent_days: number;
      late_days: number;
      average_confidence: number;
    };
  };
  timestamp: string;
}

export interface AttendanceFilter {
  employee_id?: string;
  employee_code?: string;
  start_date?: string;
  end_date?: string;
  date?: string;
  page?: number;
  page_size?: number;
  status?: string;
}

// ==============================
// NEW INTERFACES FOR FE-CONTROLLED CAMERA
// ==============================
export interface UploadFaceImageResponse {
  success: boolean;
  message: string;
  image_url?: string;
}

export interface TrainEmployeeResponse {
  success: boolean;
  message: string;
}

export interface FEControlledCaptureResponse {
  success: boolean;
  message: string;
  images_uploaded: number;
  training_success?: boolean;
}

export interface CheckDatasetResponse {
  success: boolean;
  message: string;
  deleted_count?: number;
}

// ==============================
// CONFIG - SỬA ENDPOINTS
// ==============================
const API_BASE_URL = "http://localhost:8080/api";

// ==============================
// UTILITY FUNCTIONS
// ==============================
const handleResponse = async (response: Response) => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.message || `HTTP error! status: ${response.status}`
    );
  }
  return response.json();
};

const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;

  const defaultOptions: RequestInit = {
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
  };

  const config = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers,
    },
  };

  try {
    const response = await fetch(url, config);
    return await handleResponse(response);
  } catch (error: any) {
    console.error(`API Request failed for ${endpoint}:`, error);
    throw error;
  }
};

// ==============================
// API CALLS - SỬA ENDPOINTS CHO ĐÚNG
// ==============================
export const faceRecognitionApi = {
  // ===== EMPLOYEE MANAGEMENT =====

  /**
   * Lấy danh sách nhân viên từ employee API
   */
  getEmployees: async (params?: {
    page?: number;
    page_size?: number;
    search?: string;
    department?: string;
  }): Promise<EmployeeListResponse> => {
    try {
      const response = await employeeApi.getAll(
        params?.page || 1,
        params?.page_size || 10,
        {
          search: params?.search,
          departmentId: params?.department
            ? parseInt(params.department)
            : undefined,
        }
      );

      // Transform data từ employee API sang format phù hợp
      const employees: Employee[] = response.data.data || response.data;
      const total = response.data.total || response.data.length;

      return {
        success: true,
        data: employees,
        total: total,
        page: params?.page || 1,
        page_size: params?.page_size || 10,
      };
    } catch (error: any) {
      console.error("Error fetching employees:", error);
      throw new Error(
        error.response?.data?.message || "Lỗi khi lấy danh sách nhân viên"
      );
    }
  },

  /**
   * Lấy thông tin chi tiết nhân viên
   */
  getEmployeeDetail: async (employeeId: string): Promise<Employee> => {
    try {
      const response = await employeeApi.getById(parseInt(employeeId));
      return response.data;
    } catch (error: any) {
      console.error("Error fetching employee detail:", error);
      throw new Error(
        error.response?.data?.message || "Lỗi khi lấy thông tin nhân viên"
      );
    }
  },

  // ===== FACE RECOGNITION OPERATIONS =====

  /**
   * Bắt đầu nhận diện khuôn mặt và điểm danh
   */
  startRecognition: () =>
    apiRequest(`/python/attendance/start`, {
      method: "POST",
    }),

  /**
   * Chụp dataset khuôn mặt (BE-controlled camera)
   */
  captureFace: (data: CaptureFacePayload) =>
    apiRequest(`/python/attendance/capture_face`, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  /**
   * Train model nhận diện
   */
  trainModel: () =>
    apiRequest(`/train`, {
      method: "POST",
    }),

  // ===== NEW FE-CONTROLLED CAMERA APIS =====

  /**
   * Upload ảnh khuôn mặt từ FE
   */
  uploadFaceImage: (formData: FormData) =>
    fetch(`${API_BASE_URL}/python/attendance/upload_face_image`, {
      method: "POST",
      body: formData,
      credentials: "include",
    }).then(handleResponse),

  /**
   * Train model cho nhân viên cụ thể
   */
  trainEmployee: (faceId: string) =>
    apiRequest(`/python/attendance/train_employee`, {
      method: "POST",
      body: JSON.stringify({ face_id: faceId }),
    }),

  // ===== DATASET MANAGEMENT =====

  /**
   * Lấy thông tin dataset của nhân viên
   */
  getDatasetInfo: (employeeId: string) =>
    apiRequest(`/python/attendance/dataset_info/${employeeId}`),

  /**
   * Xóa dataset của nhân viên
   */
  deleteDataset: (employeeId: string) =>
    apiRequest(`/python/attendance/dataset/${employeeId}`, {
      method: "DELETE",
    }),

  // ===== CLOUDINARY MANAGEMENT =====

  /**
   * Lấy thông tin sử dụng Cloudinary
   */
  getCloudinaryUsage: () => apiRequest(`/cloudinary/usage`),

  // ===== ADVANCED CAPTURE OPERATIONS =====

  /**
   * Chụp ảnh với các tùy chọn nâng cao
   */
  captureWithOptions: (data: CaptureFacePayload) =>
    apiRequest(`/capture/advanced`, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // ===== SYSTEM HEALTH =====

  /**
   * Health check hệ thống
   */
  healthCheck: () => apiRequest(`/health`),

  // ===== IMAGE RECOGNITION =====

  /**
   * Nhận diện từ ảnh upload
   */
  recognizeFromImage: (formData: FormData) =>
    fetch(`${API_BASE_URL}/python/attendance/recognize_from_image`, {
      method: "POST",
      body: formData,
      credentials: "include",
    }).then(handleResponse),

  // ===== EMPLOYEE DATASET STATUS =====

  /**
   * Lấy trạng thái dataset của tất cả nhân viên
   */
  getAllEmployeeDatasetStatus: () => apiRequest(`/datasets/status`),

  /**
   * Lấy thống kê nhận diện
   */
  getRecognitionStats: () => apiRequest(`/stats/recognition`),

  // ===== ATTENDANCE HISTORY =====

  /**
   * Lấy lịch sử điểm danh với bộ lọc
   */
  getAttendanceHistory: (filters: AttendanceFilter = {}) =>
    apiRequest(`/python/attendance/history`, {
      method: "POST",
      body: JSON.stringify(filters),
    }),

  /**
   * Lấy lịch sử điểm danh của một nhân viên cụ thể
   */
  getEmployeeAttendance: (
    employeeId: string,
    filters: Omit<AttendanceFilter, "employee_id"> = {}
  ) =>
    apiRequest(`/python/attendance/history/${employeeId}`, {
      method: "POST",
      body: JSON.stringify(filters),
    }),

  /**
   * Lấy thống kê điểm danh theo tháng
   */
  getAttendanceSummary: (employeeId: string, year: number, month: number) =>
    apiRequest(
      `/python/attendance/summary?employee_id=${employeeId}&year=${year}&month=${month}`
    ),

  /**
   * Lấy bảng chấm công hàng tháng
   */
  getMonthlyAttendance: (employeeId: string, year: number, month: number) =>
    apiRequest(
      `/python/attendance/monthly?employee_id=${employeeId}&year=${year}&month=${month}`
    ),

  /**
   * Xuất báo cáo điểm danh
   */
  exportAttendanceReport: (filters: AttendanceFilter = {}) =>
    apiRequest(`/python/attendance/export`, {
      method: "POST",
      body: JSON.stringify(filters),
    }),

  /**
   * Lấy lịch sử điểm danh gần đây
   */
  getRecentAttendance: (limit: number = 10) =>
    apiRequest(`/python/attendance/recent?limit=${limit}`),

  // ===== ADDITIONAL ENDPOINTS =====

  /**
   * Dừng nhận diện
   */
  stopRecognition: () =>
    apiRequest(`/python/attendance/stop`, {
      method: "POST",
    }),

  /**
   * Lấy trạng thái nhận diện hiện tại
   */
  getRecognitionStatus: () => apiRequest(`/python/attendance/status`),

  /**
   * Kiểm tra khuôn mặt (test)
   */
  testFaceDetection: () => apiRequest(`/test/detection`),
};

// ==============================
// HELPER FUNCTIONS - SỬA LẠI CHO ĐÚNG
// ==============================

/**
 * Helper function để lấy danh sách nhân viên
 */
export const handleGetEmployees = async (params?: {
  page?: number;
  page_size?: number;
  search?: string;
  department?: string;
}): Promise<EmployeeListResponse> => {
  try {
    const response = await faceRecognitionApi.getEmployees(params);
    return response;
  } catch (error: any) {
    console.error("Lỗi khi lấy danh sách nhân viên:", error);
    throw new Error(error.message || "Lỗi khi lấy danh sách nhân viên");
  }
};

/**
 * Helper function để lấy thông tin chi tiết nhân viên
 */
export const handleGetEmployeeDetail = async (
  employeeId: string
): Promise<Employee> => {
  try {
    const employee = await faceRecognitionApi.getEmployeeDetail(employeeId);
    return employee;
  } catch (error: any) {
    console.error("Lỗi khi lấy thông tin nhân viên:", error);
    throw new Error(error.message || "Lỗi khi lấy thông tin nhân viên");
  }
};

/**
 * Helper function để bắt đầu nhận diện
 */
export const handleStartRecognition = async (): Promise<RecognitionResult> => {
  try {
    const response = await faceRecognitionApi.startRecognition();

    if (response.success) {
      return response.data || response;
    } else {
      throw new Error(
        response.message || response.error || "Lỗi khi nhận diện khuôn mặt"
      );
    }
  } catch (error: any) {
    console.error("Lỗi khi nhận diện khuôn mặt:", error);

    if (error.message?.includes("Failed to fetch")) {
      throw new Error(
        "Không thể kết nối đến server. Kiểm tra kết nối mạng và gateway."
      );
    }

    throw new Error(error.message || "Lỗi khi nhận diện khuôn mặt");
  }
};

/**
 * Helper function để nhận diện từ ảnh
 */
export const handleFaceRecognitionFromImage = async (
  formData: FormData
): Promise<RecognitionResult> => {
  try {
    const response = await faceRecognitionApi.recognizeFromImage(formData);

    if (response.success) {
      return response.data || response;
    } else {
      throw new Error(
        response.message ||
          response.error ||
          "Lỗi khi nhận diện khuôn mặt từ ảnh"
      );
    }
  } catch (error: any) {
    console.error("Lỗi khi nhận diện từ ảnh:", error);
    throw error;
  }
};

/**
 * Helper function để chụp ảnh khuôn mặt (BE-controlled)
 */
export const handleCaptureFace = async (
  employeeId: string,
  options: Partial<Omit<CaptureFacePayload, "face_id">> = {}
): Promise<CaptureFaceResponse> => {
  try {
    const payload: CaptureFacePayload = {
      face_id: employeeId,
      auto_delete_old: true,
      max_images: 30,
      ...options,
    };

    console.log("📸 Starting face capture for employee:", employeeId, payload);

    const response = await faceRecognitionApi.captureFace(payload);

    if (response.success) {
      console.log(" Face capture successful:", response);

      // Thêm logic để xác định auto_trained từ message
      const auto_trained =
        response.message.includes("training thành công") ||
        response.message.includes("train model thành công");

      return {
        ...response,
        auto_trained,
      };
    } else {
      throw new Error(response.message || "Lỗi khi chụp ảnh khuôn mặt");
    }
  } catch (error: any) {
    console.error("💥 Error in handleCaptureFace:", error);
    throw new Error(error.message || "Lỗi khi chụp ảnh khuôn mặt");
  }
};

/**
 * Helper function để train model
 */
export const handleTrainModel = async (): Promise<TrainModelResponse> => {
  try {
    const response = await faceRecognitionApi.trainModel();

    if (response.success) {
      return response;
    } else {
      throw new Error(response.message || "Lỗi khi train model");
    }
  } catch (error: any) {
    console.error("Lỗi khi train model:", error);
    throw new Error(error.message || "Lỗi khi train model");
  }
};

// ==============================
// NEW HELPER FUNCTIONS - FE-CONTROLLED CAMERA
// ==============================

/**
 * Helper function để upload ảnh khuôn mặt từ FE
 */
export const handleUploadFaceImage = async (
  employeeId: string,
  imageBlob: Blob,
  imageNumber: number
): Promise<UploadFaceImageResponse> => {
  try {
    const formData = new FormData();
    formData.append("face_id", employeeId);
    formData.append("image", imageBlob, `face_${imageNumber}.jpg`);
    formData.append("image_number", imageNumber.toString());

    console.log(
      `📤 Uploading face image ${imageNumber} for employee: ${employeeId}`
    );

    const response = await faceRecognitionApi.uploadFaceImage(formData);

    if (response.success) {
      console.log(` Image ${imageNumber} uploaded successfully`);
      return response;
    } else {
      throw new Error(response.message || `Lỗi khi upload ảnh ${imageNumber}`);
    }
  } catch (error: any) {
    console.error(`💥 Error uploading image ${imageNumber}:`, error);
    throw new Error(error.message || `Lỗi khi upload ảnh ${imageNumber}`);
  }
};

/**
 * Helper function để train model cho nhân viên cụ thể
 */
export const handleTrainEmployee = async (
  employeeId: string
): Promise<TrainEmployeeResponse> => {
  try {
    console.log(`🎯 Training model for employee: ${employeeId}`);

    const response = await faceRecognitionApi.trainEmployee(employeeId);

    if (response.success) {
      console.log(` Model trained successfully for employee: ${employeeId}`);
      return response;
    } else {
      throw new Error(response.message || "Lỗi khi training model");
    }
  } catch (error: any) {
    console.error(`💥 Error training model for employee ${employeeId}:`, error);
    throw new Error(error.message || "Lỗi khi training model");
  }
};

/**
 * Helper function để kiểm tra và xóa dataset cũ
 */
export const handleCheckAndDeleteDataset = async (
  employeeId: string,
  autoDeleteOld: boolean = true
): Promise<CheckDatasetResponse> => {
  try {
    console.log(`🔍 Checking dataset for employee: ${employeeId}`);

    // Lấy thông tin dataset hiện tại
    const datasetInfo = await handleGetDatasetInfo(employeeId);

    if (datasetInfo.image_count > 0) {
      if (!autoDeleteOld) {
        return {
          success: false,
          message: `Nhân viên đã có ${datasetInfo.image_count} ảnh. Set autoDeleteOld=true để ghi đè.`,
        };
      }

      console.log(
        `🗑️ Deleting existing dataset (${datasetInfo.image_count} images)...`
      );

      // Xóa dataset
      const deleteResult = await faceRecognitionApi.deleteDataset(employeeId);

      return {
        success: true,
        message: `Đã xóa ${datasetInfo.image_count} ảnh cũ`,
        deleted_count: datasetInfo.image_count,
      };
    }

    return {
      success: true,
      message: "Nhân viên chưa có dataset, có thể capture mới",
    };
  } catch (error: any) {
    console.error("💥 Error checking/deleting dataset:", error);
    throw new Error(error.message || "Lỗi khi kiểm tra/xóa dataset");
  }
};

// ==============================
// EXISTING HELPER FUNCTIONS (giữ nguyên)
// ==============================

/**
 * Helper function để lấy thông tin dataset
 */
export const handleGetDatasetInfo = async (
  employeeId: string
): Promise<DatasetInfo> => {
  try {
    console.log(`🔍 Fetching dataset info for employee: ${employeeId}`);

    const response = await faceRecognitionApi.getDatasetInfo(employeeId);

    if (response.success) {
      const datasetInfo = response.data || response;
      console.log("🎉 Dataset info retrieved:", datasetInfo);
      return datasetInfo;
    } else {
      console.log("❌ API returned success: false");
      throw new Error(response.message || "Lỗi khi lấy thông tin dataset");
    }
  } catch (error: any) {
    console.error("💥 Error in handleGetDatasetInfo:", error);

    if (
      error.message?.includes("404") ||
      error.message?.includes("Không tìm thấy nhân viên") ||
      error.message?.includes("Not found")
    ) {
      console.log(
        `👤 Employee ${employeeId} not found, returning empty dataset`
      );
      return {
        employee_id: employeeId,
        employee_code: "",
        full_name: "",
        image_count: 0,
        last_updated: "",
        has_dataset: false,
      };
    }

    throw new Error(error.message || "Lỗi khi lấy thông tin dataset");
  }
};

/**
 * Helper function để xóa dataset
 */
export const handleDeleteDataset = async (
  employeeId: string
): Promise<DeleteDatasetResponse> => {
  try {
    const response = await faceRecognitionApi.deleteDataset(employeeId);

    if (response.success) {
      return response;
    } else {
      throw new Error(response.message || "Lỗi khi xóa dataset");
    }
  } catch (error: any) {
    console.error("Lỗi khi xóa dataset:", error);
    throw new Error(error.message || "Lỗi khi xóa dataset");
  }
};

/**
 * Helper function để lấy thông tin Cloudinary usage
 */
export const handleGetCloudinaryUsage = async (): Promise<CloudinaryUsage> => {
  try {
    const response = await faceRecognitionApi.getCloudinaryUsage();

    if (response.success) {
      return response.data || response;
    } else {
      throw new Error(response.message || "Lỗi khi lấy thông tin Cloudinary");
    }
  } catch (error: any) {
    console.error("Lỗi khi lấy thông tin Cloudinary:", error);
    throw new Error(error.message || "Lỗi khi lấy thông tin Cloudinary");
  }
};

/**
 * Helper function để health check hệ thống
 */
export const handleHealthCheck = async (): Promise<HealthCheckResponse> => {
  try {
    const response = await faceRecognitionApi.healthCheck();
    return response;
  } catch (error: any) {
    console.error("Lỗi khi health check:", error);
    throw new Error(error.message || "Lỗi khi health check hệ thống");
  }
};

/**
 * Helper function để chụp ảnh với tùy chọn nâng cao
 */
export const handleCaptureWithOptions = async (
  employeeId: string,
  options: {
    max_images?: number;
    auto_delete_old?: boolean;
    quality?: number;
  } = {}
): Promise<CaptureFaceResponse> => {
  try {
    const payload: CaptureFacePayload = {
      face_id: employeeId,
      max_images: 30,
      auto_delete_old: true,
      quality: 80,
      ...options,
    };

    const response = await faceRecognitionApi.captureWithOptions(payload);

    if (response.success) {
      return response;
    } else {
      throw new Error(response.message || "Lỗi khi chụp ảnh với tùy chọn");
    }
  } catch (error: any) {
    console.error("Lỗi khi chụp ảnh với tùy chọn:", error);
    throw new Error(error.message || "Lỗi khi chụp ảnh khuôn mặt");
  }
};

/**
 * Helper function để kiểm tra trạng thái đăng ký khuôn mặt
 */
export const handleCheckFaceRegistrationStatus = async (
  employeeId: string
): Promise<{
  isRegistered: boolean;
  registeredAt?: string;
  imageCount?: number;
  lastUpdated?: string;
  message?: string;
}> => {
  try {
    const datasetInfo = await handleGetDatasetInfo(employeeId);

    return {
      isRegistered: datasetInfo.has_dataset && datasetInfo.image_count > 0,
      registeredAt: datasetInfo.last_updated,
      imageCount: datasetInfo.image_count,
      lastUpdated: datasetInfo.last_updated,
    };
  } catch (error: any) {
    console.error("Lỗi khi kiểm tra trạng thái đăng ký:", error);

    return {
      isRegistered: false,
      imageCount: 0,
      message: error.message || "Lỗi khi kiểm tra trạng thái đăng ký",
    };
  }
};

/**
 * Helper function để lấy trạng thái dataset của tất cả nhân viên
 */
export const handleGetAllEmployeeDatasetStatus = async (): Promise<{
  success: boolean;
  data: Array<{
    employee_id: string;
    employee_code: string;
    full_name: string;
    department: string;
    image_count: number;
    last_updated: string;
    has_dataset: boolean;
    status: string;
  }>;
  total_employees: number;
  with_dataset: number;
  without_dataset: number;
}> => {
  try {
    const response = await faceRecognitionApi.getAllEmployeeDatasetStatus();

    if (response.success) {
      return response.data || response;
    } else {
      throw new Error(response.message || "Lỗi khi lấy trạng thái dataset");
    }
  } catch (error: any) {
    console.error("Lỗi khi lấy trạng thái dataset:", error);
    throw new Error(error.message || "Lỗi khi lấy trạng thái dataset");
  }
};

/**
 * Helper function để lấy thống kê nhận diện
 */
export const handleGetRecognitionStats = async (): Promise<{
  success: boolean;
  data: {
    total_employees: number;
    employees_with_dataset: number;
    employees_without_dataset: number;
    dataset_coverage: string;
    total_dataset_images: number;
    avg_images_per_employee: number;
    recognitions_today: number;
  };
}> => {
  try {
    const response = await faceRecognitionApi.getRecognitionStats();

    if (response.success) {
      return response.data || response;
    } else {
      throw new Error(response.message || "Lỗi khi lấy thống kê nhận diện");
    }
  } catch (error: any) {
    console.error("Lỗi khi lấy thống kê nhận diện:", error);
    throw new Error(error.message || "Lỗi khi lấy thống kê nhận diện");
  }
};

// ==============================
// ATTENDANCE HISTORY FUNCTIONS
// ==============================

/**
 * Helper function để lấy lịch sử điểm danh
 */
export const handleGetAttendanceHistory = async (
  filters: AttendanceFilter = {}
): Promise<AttendanceHistoryResponse> => {
  try {
    const response = await faceRecognitionApi.getAttendanceHistory(filters);

    if (response.success) {
      return response;
    } else {
      throw new Error(response.message || "Lỗi khi lấy lịch sử điểm danh");
    }
  } catch (error: any) {
    console.error("Lỗi khi lấy lịch sử điểm danh:", error);
    throw new Error(error.message || "Lỗi khi lấy lịch sử điểm danh");
  }
};

/**
 * Helper function để lấy lịch sử điểm danh của nhân viên cụ thể
 */
export const handleGetEmployeeAttendance = async (
  employeeId: string,
  options: {
    start_date?: string;
    end_date?: string;
    date?: string;
    page?: number;
    page_size?: number;
  } = {}
): Promise<AttendanceHistoryResponse> => {
  try {
    const response = await faceRecognitionApi.getEmployeeAttendance(
      employeeId,
      options
    );

    if (response.success) {
      return response.data || response;
    } else {
      throw new Error(
        response.message || "Lỗi khi lấy lịch sử điểm danh của nhân viên"
      );
    }
  } catch (error: any) {
    console.error("Lỗi khi lấy lịch sử điểm danh của nhân viên:", error);
    throw new Error(
      error.message || "Lỗi khi lấy lịch sử điểm danh của nhân viên"
    );
  }
};

/**
 * Helper function để lấy thống kê điểm danh theo tháng
 */
export const handleGetAttendanceSummary = async (
  employeeId: string,
  year: number,
  month: number
): Promise<{
  success: boolean;
  data: {
    employee_id: string;
    employee_code: string;
    name: string;
    year: number;
    month: number;
    total_working_days: number;
    present_days: number;
    absent_days: number;
    late_days: number;
    attendance_rate: number;
    average_confidence: number;
    daily_records: Array<{
      date: string;
      status: string;
      check_in?: string;
      check_out?: string;
      confidence?: number;
    }>;
  };
}> => {
  try {
    const response = await faceRecognitionApi.getAttendanceSummary(
      employeeId,
      year,
      month
    );

    if (response.success) {
      return response.data || response;
    } else {
      throw new Error(response.message || "Lỗi khi lấy thống kê điểm danh");
    }
  } catch (error: any) {
    console.error("Lỗi khi lấy thống kê điểm danh:", error);
    throw new Error(error.message || "Lỗi khi lấy thống kê điểm danh");
  }
};

/**
 * Helper function để lấy bảng chấm công hàng tháng
 */
export const handleGetMonthlyAttendance = async (
  employeeId: string,
  year: number,
  month: number
): Promise<{
  success: boolean;
  data: {
    employee_id: string;
    employee_code: string;
    name: string;
    year: number;
    month: number;
    calendar: Array<{
      date: string;
      day_of_week: string;
      is_weekend: boolean;
      is_holiday: boolean;
      check_in?: string;
      check_out?: string;
      status: "present" | "absent" | "holiday" | "weekend";
      confidence?: number;
    }>;
    summary: {
      total_days: number;
      working_days: number;
      present_days: number;
      absent_days: number;
      holidays: number;
      weekends: number;
      attendance_rate: number;
    };
  };
}> => {
  try {
    const response = await faceRecognitionApi.getMonthlyAttendance(
      employeeId,
      year,
      month
    );

    if (response.success) {
      return response;
    } else {
      throw new Error(response.message || "Lỗi khi lấy bảng chấm công");
    }
  } catch (error: any) {
    console.error("Lỗi khi lấy bảng chấm công:", error);
    throw new Error(error.message || "Lỗi khi lấy bảng chấm công");
  }
};

/**
 * Helper function để lấy lịch sử điểm danh gần đây
 */
export const handleGetRecentAttendance = async (
  limit: number = 10
): Promise<AttendanceHistoryResponse> => {
  try {
    const response = await faceRecognitionApi.getRecentAttendance(limit);

    if (response.success) {
      return response.data || response;
    } else {
      throw new Error(
        response.message || "Lỗi khi lấy lịch sử điểm danh gần đây"
      );
    }
  } catch (error: any) {
    console.error("Lỗi khi lấy lịch sử điểm danh gần đây:", error);
    throw new Error(error.message || "Lỗi khi lấy lịch sử điểm danh gần đây");
  }
};

/**
 * Helper function để xuất báo cáo điểm danh
 */
export const handleExportAttendanceReport = async (
  filters: AttendanceFilter = {}
): Promise<Blob> => {
  try {
    const response = await fetch(`${API_BASE_URL}/python/attendance/export`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(filters),
      credentials: "include",
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.blob();
  } catch (error: any) {
    console.error("Lỗi khi xuất báo cáo điểm danh:", error);
    throw new Error(error.message || "Lỗi khi xuất báo cáo điểm danh");
  }
};

/**
 * Helper function để dừng nhận diện
 */
export const handleStopRecognition = async (): Promise<{
  success: boolean;
  message: string;
}> => {
  try {
    const response = await faceRecognitionApi.stopRecognition();
    return response;
  } catch (error: any) {
    console.error("Lỗi khi dừng nhận diện:", error);
    throw new Error(error.message || "Lỗi khi dừng nhận diện");
  }
};

/**
 * Helper function để lấy trạng thái nhận diện
 */
export const handleGetRecognitionStatus = async (): Promise<{
  success: boolean;
  is_running: boolean;
  status: string;
  started_at?: string;
}> => {
  try {
    const response = await faceRecognitionApi.getRecognitionStatus();
    return response.data || response;
  } catch (error: any) {
    console.error("Lỗi khi lấy trạng thái nhận diện:", error);
    throw new Error(error.message || "Lỗi khi lấy trạng thái nhận diện");
  }
};

// Debug function để test kết nối
export const testPythonConnection = async () => {
  try {
    console.log("🧪 Testing Python service connection...");

    const healthResponse = await faceRecognitionApi.healthCheck();
    console.log(" Health check:", healthResponse);

    return { success: true, health: healthResponse };
  } catch (error: any) {
    console.error("❌ Python connection test failed:", error);
    return {
      success: false,
      error: error.message,
      details:
        "Kiểm tra: 1) Flask app có chạy? 2) CORS configured? 3) Port 8080?",
    };
  }
};

export default faceRecognitionApi;

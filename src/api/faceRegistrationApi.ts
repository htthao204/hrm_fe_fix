// src/api/faceRegistrationApi.ts

import { apiClient } from "./apiClient";

export interface FaceRegistrationResponse {
  success: boolean;
  message?: string;
  error?: string;
  [key: string]: any;
}

export interface FaceRegistrationStatus {
  isRegistered: boolean;
  is_registered?: boolean;
  is_active?: boolean;
  registeredAt?: string;
  registered_at?: string;
  totalRecords?: number;
  total_records?: number;
  lastUpdated?: string;
  last_updated?: string;
  message?: string;
  success?: boolean;
}

export interface DatasetInfo {
  has_dataset: boolean;
  image_count: number;
  detected_faces?: number;
  failed_detection?: number;
  last_updated?: string;
  employee_id: string;
}

/**
 * Kiểm tra trạng thái đăng ký khuôn mặt của nhân viên
 */
/**
 * Kiểm tra trạng thái đăng ký khuôn mặt của nhân viên - SỬA LẠI
 */
export const handleCheckFaceRegistrationStatus = async (
  employeeId: string
): Promise<FaceRegistrationStatus> => {
  try {
    const response = await apiClient.get(`/status/${employeeId}`);
    const data = response.data;

    console.log("🔍 API Response raw:", data); // Debug

    //  SỬA LẠI THEO ĐÚNG API RESPONSE
    return {
      isRegistered: data.is_registered || false,
      is_registered: data.is_registered,
      is_active: data.is_active,
      registeredAt: data.registered_at,
      totalRecords: data.total_records,
      lastUpdated: data.last_updated,
      message: data.message,
      success: data.success,
    };
  } catch (error: any) {
    console.error("Error checking face registration status:", error);
    throw new Error(
      error.response?.data?.error || error.message || "Network error"
    );
  }
};

/**
 * Lấy thông tin dataset khuôn mặt của nhân viên
 */
export const handleGetDatasetInfo = async (
  employeeId: string
): Promise<DatasetInfo> => {
  try {
    const response = await apiClient.get(`/dataset/${employeeId}`);
    const data = response.data;

    return {
      has_dataset: data.has_dataset || false,
      image_count: data.image_count || 0,
      detected_faces: data.detected_faces || 0,
      failed_detection: data.failed_detection || 0,
      last_updated: data.last_updated,
      employee_id: employeeId,
    };
  } catch (error: any) {
    console.error("Error getting dataset info:", error);
    throw new Error(
      error.response?.data?.error || error.message || "Network error"
    );
  }
};
/**
 * Đăng ký khuôn mặt từ file ảnh
 */
export const handleRegisterFaceFromFile = async (
  employeeId: string,
  imageFile: File
): Promise<FaceRegistrationResponse> => {
  try {
    const formData = new FormData();
    formData.append("employee_id", employeeId);
    formData.append("image", imageFile);

    const response = await apiClient.post("/register", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    return response.data;
  } catch (error: any) {
    console.error("Error registering face from file:", error);
    throw new Error(
      error.response?.data?.error || error.message || "Network error"
    );
  }
};

/**
 * Đăng ký nhiều ảnh cùng lúc
 */
export const handleRegisterMultipleFaces = async (
  employeeId: string,
  imageFiles: File[]
): Promise<FaceRegistrationResponse> => {
  try {
    const formData = new FormData();
    formData.append("employee_id", employeeId);
    imageFiles.forEach((file) => formData.append("images", file));

    // Gọi endpoint /register chung
    const response = await apiClient.post("/register", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    return response.data;
  } catch (error: any) {
    console.error("Error registering multiple faces:", error);
    throw new Error(
      error.response?.data?.error || error.message || "Network error"
    );
  }
};

/**
 * Batch đăng ký khuôn mặt từ dataset
 */
export const handleBatchRegisterFace = async (
  employeeId: string
): Promise<FaceRegistrationResponse> => {
  try {
    const response = await apiClient.post(`/register/batch/${employeeId}`);
    return response.data;
  } catch (error: any) {
    console.error("Error batch registering face:", error);
    throw new Error(
      error.response?.data?.error || error.message || "Network error"
    );
  }
};

/**
 * Verify khuôn mặt (không điểm danh)
 */
export const handleVerifyFace = async (
  employeeId: string,
  imageUrl: string
): Promise<FaceRegistrationResponse> => {
  try {
    const response = await apiClient.post("/verify", {
      employee_id: employeeId,
      image_url: imageUrl,
    });
    return response.data;
  } catch (error: any) {
    console.error("Error verifying face:", error);
    throw new Error(
      error.response?.data?.error || error.message || "Network error"
    );
  }
};

/**
 * Health check API
 */
export const handleFaceRecognitionHealthCheck = async (): Promise<{
  success: boolean;
  message: string;
  status: string;
}> => {
  try {
    const response = await apiClient.get("/health");
    return response.data;
  } catch (error: any) {
    console.error("Error checking face recognition health:", error);
    throw new Error(
      error.response?.data?.error || error.message || "Network error"
    );
  }
};

const faceRegistrationApi = {
  handleCheckFaceRegistrationStatus,
  handleGetDatasetInfo,
  handleRegisterFaceFromFile,
  handleRegisterMultipleFaces,
  handleBatchRegisterFace,
  handleVerifyFace,
  handleFaceRecognitionHealthCheck,
};

export default faceRegistrationApi;

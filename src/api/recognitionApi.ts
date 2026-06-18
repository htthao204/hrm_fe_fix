// src/api/faceRecognitionApi.ts

import { apiClient } from "./apiClient";

// CẬP NHẬT INTERFACE ĐỂ THÊM COOLDOWN
export interface RecognitionResponse {
  success: boolean;
  employee_id?: string;
  employee_code?: string;
  name?: string;
  confidence?: number;
  distance?: number;
  face_count?: number;
  action?: string;
  attendance_status?: string;
  message?: string;
  timestamp?: string;
  error?: string;
  cooldown_remaining?: number; // THÊM TRƯỜNG NÀY
  last_action?: string; // THÊM TRƯỜNG NÀY
  last_time?: string; // THÊM TRƯỜNG NÀY
}

/**
 * Nhận diện khuôn mặt từ file ảnh (từ camera)
 */
export const handleRecognizeFromFile = async (
  employeeId: string,
  imageFile: File
): Promise<RecognitionResponse> => {
  try {
    const formData = new FormData();
    formData.append("employee_id", employeeId);
    formData.append("image", imageFile);

    console.log("🔄 Gửi request nhận diện...", {
      employeeId,
      fileSize: imageFile.size,
      fileName: imageFile.name,
    });

    const response = await apiClient.post("/recognize", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      timeout: 30000, // 30 seconds timeout
    });

    console.log("✅ Response từ API nhận diện:", response.data);
    return response.data;
  } catch (error: any) {
    console.error("❌ Error recognizing from file:", error);

    // LOG CHI TIẾT ĐỂ DEBUG
    console.log("📨 API Response error details:", {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message,
    });

    // NẾU CÓ RESPONSE TỪ SERVER, TRẢ VỀ NGUYÊN DATA
    if (error.response?.data) {
      console.log("🔍 Trả về error response từ server:", error.response.data);
      return error.response.data;
    }

    // NẾU LÀ LỖI NETWORK HOẶC KHÔNG CÓ RESPONSE
    console.log("🌐 Lỗi network hoặc không có response từ server");
    return {
      success: false,
      error: "network_error",
      message: error.message || "Lỗi kết nối đến server",
    };
  }
};

/**
 * Nhận diện khuôn mặt từ URL ảnh
 */
export const handleRecognizeFromUrl = async (
  employeeId: string,
  imageUrl: string
): Promise<RecognitionResponse> => {
  try {
    const response = await apiClient.post("/recognize", {
      employee_id: employeeId,
      image_url: imageUrl,
    });

    return response.data;
  } catch (error: any) {
    console.error("Error recognizing from URL:", error);

    // XỬ LÝ TƯƠNG TỰ NHƯ TRÊN
    if (error.response?.data) {
      return error.response.data;
    }

    return {
      success: false,
      error: error.message || "Recognition failed",
      message: error.message || "Lỗi khi nhận diện khuôn mặt",
    };
  }
};

// THÊM HÀM ĐỂ DEBUG API RESPONSE
export const debugApiResponse = (response: any) => {
  console.group("🔍 DEBUG API RESPONSE");
  console.log("Success:", response.success);
  console.log("Error:", response.error);
  console.log("Message:", response.message);
  console.log("Cooldown remaining:", response.cooldown_remaining);
  console.log("Last action:", response.last_action);
  console.log("Last time:", response.last_time);
  console.groupEnd();
  return response;
};

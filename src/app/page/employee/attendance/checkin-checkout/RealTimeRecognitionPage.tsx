// pages/RealTimeRecognitionPage.tsx
import React, { useState, useEffect } from "react";
import { Container, Typography, Box, Alert, Paper } from "@mui/material";
import { Face, CheckCircle, Schedule } from "@mui/icons-material";
import RealTimeCamera from "./components/RealTimeCamera";
import { useAuth } from "../../../../contexts/AuthContext";

// Cập nhật interface để phù hợp với kết quả từ RealTimeCamera
interface RecognitionResult {
  success: boolean;
  verified: boolean;
  employee_id: string;
  face_count: number;
  similarity: number;
  detection_score: number;
  timestamp: string;
  realtime: boolean;
  debug_image?: string;
  message?: string;
  error?: string;
  attendance_result?: {
    success: boolean;
    employee_name?: string;
    check_in_time?: string;
    message?: string;
  };
}

const RealTimeRecognitionPage: React.FC = () => {
  const { employee } = useAuth();
  const [lastResult, setLastResult] = useState<RecognitionResult | null>(null);
  const [error, setError] = useState<string>("");
  const [employeeDebugInfo, setEmployeeDebugInfo] = useState<string>("");

  // DEBUG: Kiểm tra employee data
  useEffect(() => {
    console.log("🔍 DEBUG employee data:", employee);
    console.log("🔍 DEBUG employee ID:", employee?.id);
    console.log("🔍 DEBUG employee ID type:", typeof employee?.id);

    if (employee) {
      setEmployeeDebugInfo(`
        Employee Data: ${JSON.stringify(employee, null, 2)}
        Employee ID: ${employee.id}
        Employee ID Type: ${typeof employee.id}
        Employee ID toString(): ${employee.id?.toString()}
      `);
    } else {
      setEmployeeDebugInfo("❌ Employee data is NULL or UNDEFINED");
      setError("Không tìm thấy thông tin nhân viên. Vui lòng đăng nhập lại.");
    }
  }, [employee]);

  const handleRecognitionResult = (result: RecognitionResult) => {
    console.log("Kết quả nhận diện:", result);
    setLastResult(result);
    setError("");
  };

  const handleRecognitionError = (errorMsg: string | Error) => {
    const errorMessage =
      typeof errorMsg === "string" ? errorMsg : errorMsg.message;
    console.error("Lỗi nhận diện:", errorMessage);
    setError(errorMessage);
  };

  // Format similarity thành phần trăm
  const formatSimilarity = (similarity: number) => {
    return `${(similarity * 100).toFixed(1)}%`;
  };

  // Format detection score thành phần trăm
  const formatDetectionScore = (score: number) => {
    return `${(score * 100).toFixed(1)}%`;
  };

  // Kiểm tra employeeId trước khi render
  const employeeId = employee?.id?.toString() || "";

  // Nếu không có employeeId, hiển thị lỗi chi tiết
  if (!employeeId) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error" sx={{ mb: 3 }}>
          ❌ Lỗi: Không tìm thấy thông tin nhân viên. Vui lòng đăng nhập lại.
        </Alert>

        <Paper sx={{ p: 3, bgcolor: "grey.50" }}>
          <Typography variant="h6" gutterBottom>
            🔍 Thông tin Debug
          </Typography>
          <Box
            sx={{
              fontFamily: "monospace",
              fontSize: "12px",
              whiteSpace: "pre-wrap",
            }}
          >
            {employeeDebugInfo}
          </Box>
        </Paper>

        <Paper sx={{ p: 3, mt: 3, bgcolor: "warning.light" }}>
          <Typography variant="h6" gutterBottom>
            🛠️ Hướng dẫn khắc phục
          </Typography>
          <Box component="ul" sx={{ pl: 2 }}>
            <li>
              <Typography variant="body2">
                <strong>Bước 1:</strong> Kiểm tra xem bạn đã đăng nhập chưa
              </Typography>
            </li>
            <li>
              <Typography variant="body2">
                <strong>Bước 2:</strong> Thử refresh trang (F5)
              </Typography>
            </li>
            <li>
              <Typography variant="body2">
                <strong>Bước 3:</strong> Đăng xuất và đăng nhập lại
              </Typography>
            </li>
            <li>
              <Typography variant="body2">
                <strong>Bước 4:</strong> Kiểm tra console để xem chi tiết lỗi
              </Typography>
            </li>
          </Box>
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4, overflow: "auto" }}>
      {/* Header với thông tin nhân viên */}
      <Box sx={{ mb: 3, p: 2, bgcolor: "info.light", borderRadius: 2 }}>
        <Typography
          variant="h6"
          sx={{ display: "flex", alignItems: "center", gap: 1 }}
        >
          👤 Nhân viên:{" "}
          <strong>{employee?.full_name || "Chưa xác định"}</strong>
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Mã nhân viên: <strong>{employeeId}</strong>
        </Typography>
      </Box>

      <Typography
        variant="h4"
        gutterBottom
        sx={{ display: "flex", alignItems: "center", gap: 2 }}
      >
        <Face /> Nhận Diện Khuôn Mặt Real-time
      </Typography>

      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Hệ thống tự động nhận diện khuôn mặt liên tục và điểm danh khi phát hiện
        nhân viên
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Real-time Camera */}
      <RealTimeCamera
        employeeId={employeeId}
        onRecognitionResult={handleRecognitionResult}
        onError={handleRecognitionError}
      />

      {/* Kết quả nhận diện thành công */}
      {lastResult && lastResult.success && lastResult.verified && (
        <Paper
          sx={{
            p: 3,
            mt: 3,
            bgcolor: "success.light",
            color: "white",
            border: "2px solid",
            borderColor: "success.main",
            borderRadius: 2,
          }}
        >
          <Typography
            variant="h6"
            gutterBottom
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
          >
            <CheckCircle /> Nhận Diện Thành Công!
          </Typography>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
              gap: 3,
              mb: 2,
            }}
          >
            <div>
              <strong>Mã nhân viên:</strong> {lastResult.employee_id}
            </div>
            <div>
              <strong>Độ tương đồng:</strong>{" "}
              {formatSimilarity(lastResult.similarity)}
            </div>
            <div>
              <strong>Độ tin cậy phát hiện:</strong>{" "}
              {formatDetectionScore(lastResult.detection_score)}
            </div>
            <div>
              <strong>Số khuôn mặt:</strong> {lastResult.face_count}
            </div>
            <div>
              <strong>Thời gian:</strong>{" "}
              {lastResult.timestamp
                ? new Date(lastResult.timestamp).toLocaleString("vi-VN")
                : "N/A"}
            </div>
          </Box>

          {lastResult.attendance_result && (
            <Alert
              severity="success"
              sx={{
                mt: 2,
                bgcolor: "success.dark",
                color: "white",
                "& .MuiAlert-icon": { color: "white" },
              }}
              icon={<Schedule />}
            >
              {lastResult.attendance_result.message || "Điểm danh thành công!"}
              {lastResult.attendance_result.employee_name && (
                <div>
                  <strong>Nhân viên:</strong>{" "}
                  {lastResult.attendance_result.employee_name}
                </div>
              )}
              {lastResult.attendance_result.check_in_time && (
                <div>
                  <strong>Thời gian:</strong>{" "}
                  {new Date(
                    lastResult.attendance_result.check_in_time
                  ).toLocaleString("vi-VN")}
                </div>
              )}
            </Alert>
          )}

          {lastResult.message && !lastResult.attendance_result && (
            <Alert severity="info" sx={{ mt: 2 }}>
              {lastResult.message}
            </Alert>
          )}
        </Paper>
      )}

      {/* Kết quả nhận diện thất bại */}
      {lastResult && (!lastResult.success || !lastResult.verified) && (
        <Paper
          sx={{
            p: 3,
            mt: 3,
            bgcolor: "warning.light",
            color: "white",
            border: "2px solid",
            borderColor: "warning.main",
            borderRadius: 2,
          }}
        >
          <Typography
            variant="h6"
            gutterBottom
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
          >
            <Face /> Không Nhận Diện Được
          </Typography>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
              gap: 3,
              mb: 2,
            }}
          >
            <div>
              <strong>Mã nhân viên:</strong> {lastResult.employee_id}
            </div>
            <div>
              <strong>Độ tương đồng:</strong>{" "}
              {lastResult.similarity
                ? formatSimilarity(lastResult.similarity)
                : "N/A"}
            </div>
            <div>
              <strong>Độ tin cậy phát hiện:</strong>{" "}
              {lastResult.detection_score
                ? formatDetectionScore(lastResult.detection_score)
                : "N/A"}
            </div>
            <div>
              <strong>Số khuôn mặt:</strong> {lastResult.face_count || 0}
            </div>
            <div>
              <strong>Thời gian:</strong>{" "}
              {lastResult.timestamp
                ? new Date(lastResult.timestamp).toLocaleString("vi-VN")
                : "N/A"}
            </div>
          </Box>

          {lastResult.error && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              {lastResult.error}
            </Alert>
          )}

          {lastResult.message && (
            <Alert severity="info" sx={{ mt: 2 }}>
              {lastResult.message}
            </Alert>
          )}
        </Paper>
      )}

      {/* Debug Information (chỉ hiển thị trong development) */}
      {process.env.NODE_ENV === "development" && (
        <Paper sx={{ p: 3, mt: 3, bgcolor: "grey.100" }}>
          <Typography variant="h6" gutterBottom>
            🐛 Debug Information
          </Typography>
          <Box
            sx={{
              fontFamily: "monospace",
              fontSize: "10px",
              whiteSpace: "pre-wrap",
            }}
          >
            Employee ID: {employeeId}
            {"\n"}
            Employee Data: {JSON.stringify(employee, null, 2)}
            {"\n"}
            Last Result: {JSON.stringify(lastResult, null, 2)}
          </Box>
        </Paper>
      )}

      {/* Hướng dẫn sử dụng */}
      <Paper sx={{ p: 3, mt: 3, bgcolor: "grey.50" }}>
        <Typography variant="h6" gutterBottom>
          📋 Hướng Dẫn Sử Dụng
        </Typography>
        <Box component="ul" sx={{ pl: 2 }}>
          <li>
            <Typography variant="body2">
              <strong>Bước 1:</strong> Hệ thống tự động khởi động camera và bắt
              đầu nhận diện
            </Typography>
          </li>
          <li>
            <Typography variant="body2">
              <strong>Bước 2:</strong> Đứng trước camera với khuôn mặt rõ ràng,
              ánh sáng đầy đủ
            </Typography>
          </li>
          <li>
            <Typography variant="body2">
              <strong>Bước 3:</strong> Hệ thống tự động gửi ảnh và nhận diện
              liên tục
            </Typography>
          </li>
          <li>
            <Typography variant="body2">
              <strong>Bước 4:</strong> Khi nhận diện thành công, hệ thống sẽ tự
              động điểm danh và tiếp tục nhận diện
            </Typography>
          </li>
          <li>
            <Typography variant="body2">
              <strong>Bước 5:</strong> Nhấn "Dừng Nhận Diện" để kết thúc phiên
              làm việc
            </Typography>
          </li>
        </Box>
      </Paper>
    </Container>
  );
};

export default RealTimeRecognitionPage;

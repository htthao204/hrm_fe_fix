// src/pages/employee/CheckInCheckOutPage.tsx
import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Box,
  Grid,
  Alert,
  Typography,
  IconButton,
  Tooltip,
  Chip,
  CircularProgress,
} from "@mui/material";
import { Refresh, AccessTime, CheckCircle, Warning } from "@mui/icons-material";
import { useAuth } from "../../../../contexts/AuthContext";
import CheckInCheckOutToolbar from "./components/CheckInCheckOutToolbar";
import RecognitionActionsCard from "./components/RecognitionActionsCard";
import AttendanceHistoryTable from "./components/AttendanceHistoryTable";
import RecognitionResultCard from "./components/RecognitionResultCard";
import CameraDialog from "./components/CameraDialog";
import "./CheckInCheckOutPage.css";
import { handleGetAttendanceHistory } from "../../../../../api/faceRecognitionApi";
import { handleRecognizeFromFile } from "../../../../../api/recognitionApi";
import { handleCheckFaceRegistrationStatus } from "../../../../../api/faceRegistrationApi";

// INTERFACES
interface AttendanceRecord {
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
  action: "CHECKIN" | "CHECKOUT";
  source: string;
  notes?: string;
  created_at: string;
}

interface RecognitionResult {
  success: boolean;
  employee_id?: string;
  employee_code?: string;
  name?: string;
  confidence?: number;
  distance?: number;
  face_count?: number;
  action?: "CHECKIN" | "CHECKOUT";
  attendance_status?: string;
  message?: string;
  timestamp?: string;
  error?: string;
  cooldown_remaining?: number;
  last_action?: string;
  last_time?: string;
}

interface RegistrationStatus {
  isRegistered: boolean;
  registeredAt?: string;
  imageCount?: number;
  lastUpdated?: string;
  message?: string;
}

interface AttendanceStatus {
  lastAction?: "CHECKIN" | "CHECKOUT";
  nextAction: "CHECKIN" | "CHECKOUT";
  lastTime?: string;
  canCheckIn: boolean;
  cooldownRemaining?: number;
  todayCount?: number;
  remainingToday?: number;
}

// CONSTANTS
const ATTENDANCE_LIMITS = {
  MAX_PER_DAY: 5,
  MIN_COOLDOWN_MINUTES: 1,
  MAX_SWITCHES_PER_DAY: 3,
};

const CheckInCheckOutPage: React.FC = () => {
  const { user, employee } = useAuth();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error" | "warning" | "info";
    text: string;
  } | null>(null);
  const [serverCooldown, setServerCooldown] = useState<number>(0);
  const cooldownTimerRef = useRef<NodeJS.Timeout | null>(null);

  // State management
  const [recognitionResult, setRecognitionResult] =
    useState<RecognitionResult | null>(null);
  const [registrationStatus, setRegistrationStatus] =
    useState<RegistrationStatus>({
      isRegistered: false,
      imageCount: 0,
    });
  const [registrationCheckLoading, setRegistrationCheckLoading] =
    useState(true);
  const [attendanceHistory, setAttendanceHistory] = useState<
    AttendanceRecord[]
  >([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [attendanceStatus, setAttendanceStatus] = useState<AttendanceStatus>({
    nextAction: "CHECKIN",
    canCheckIn: true,
    todayCount: 0,
    remainingToday: ATTENDANCE_LIMITS.MAX_PER_DAY,
  });

  // Camera refs
  const [cameraOpen, setCameraOpen] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // COOLDOWN MANAGEMENT
  const handleServerCooldown = useCallback((cooldownSeconds: number) => {
    setServerCooldown(cooldownSeconds);

    // Clear existing timer
    if (cooldownTimerRef.current) {
      clearInterval(cooldownTimerRef.current);
    }

    // Start new countdown
    const timer = setInterval(() => {
      setServerCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    cooldownTimerRef.current = timer;
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (cooldownTimerRef.current) {
        clearInterval(cooldownTimerRef.current);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // Calculate attendance limits
  const calculateAttendanceLimits = useCallback((): AttendanceStatus => {
    const today = new Date().toISOString().split("T")[0];
    const todayRecords = attendanceHistory.filter(
      (record) => record.date === today
    );
    const todayCount = todayRecords.length;
    const remainingToday = Math.max(
      0,
      ATTENDANCE_LIMITS.MAX_PER_DAY - todayCount
    );

    if (todayCount >= ATTENDANCE_LIMITS.MAX_PER_DAY) {
      const lastRecord = todayRecords[0];
      return {
        lastAction: lastRecord?.action as "CHECKIN" | "CHECKOUT" | undefined,
        nextAction: lastRecord?.action === "CHECKIN" ? "CHECKOUT" : "CHECKIN",
        lastTime: lastRecord?.time,
        canCheckIn: false,
        todayCount,
        remainingToday: 0,
      };
    }

    const lastRecord = todayRecords[0];
    if (!lastRecord?.action) {
      return {
        nextAction: "CHECKIN",
        canCheckIn: true,
        todayCount,
        remainingToday,
      };
    }

    const lastAction = lastRecord.action;
    const nextAction = lastAction === "CHECKIN" ? "CHECKOUT" : "CHECKIN";
    const now = new Date();
    const lastTime = new Date(lastRecord.timestamp);
    const diffMinutes = (now.getTime() - lastTime.getTime()) / (1000 * 60);
    const canCheckIn = diffMinutes >= ATTENDANCE_LIMITS.MIN_COOLDOWN_MINUTES;
    const cooldownRemaining = canCheckIn
      ? 0
      : Math.ceil(ATTENDANCE_LIMITS.MIN_COOLDOWN_MINUTES - diffMinutes);

    return {
      lastAction,
      nextAction,
      lastTime: lastRecord.time,
      canCheckIn,
      cooldownRemaining,
      todayCount,
      remainingToday,
    };
  }, [attendanceHistory]);

  // Update attendance status when history changes
  useEffect(() => {
    const status = calculateAttendanceLimits();
    setAttendanceStatus(status);
  }, [attendanceHistory, calculateAttendanceLimits]);

  // Initial data load
  useEffect(() => {
    if (employee?.id) {
      checkFaceRegistrationStatus(employee.id);
      loadTodayAttendance();
    }
  }, [employee]);

  const checkFaceRegistrationStatus = async (employeeId: string) => {
    setRegistrationCheckLoading(true);
    try {
      const status = await handleCheckFaceRegistrationStatus(employeeId);
      setRegistrationStatus(status);
    } catch (error: any) {
      console.error("Error checking face registration:", error);
      setRegistrationStatus({
        isRegistered: false,
        imageCount: 0,
        message: error.message || "Lỗi khi kiểm tra trạng thái đăng ký",
      });
    } finally {
      setRegistrationCheckLoading(false);
    }
  };

  const loadTodayAttendance = async () => {
    if (!employee?.id) return;

    setHistoryLoading(true);
    try {
      const today = new Date().toLocaleDateString("en-CA");
      const response = await handleGetAttendanceHistory({
        date: today,
        employee_id: employee.id.toString(),
        page_size: 50,
      });

      if (response.success) {
        setAttendanceHistory(response.data?.records || []);
      } else {
        setMessage({
          type: "error",
          text: response.message || "Lỗi khi tải lịch sử điểm danh",
        });
      }
    } catch (error: any) {
      console.error("Lỗi khi tải lịch sử điểm danh:", error);
      setMessage({
        type: "error",
        text: error.message || "Không thể tải lịch sử điểm danh",
      });
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleRefresh = () => {
    if (employee?.id) {
      loadTodayAttendance();
      checkFaceRegistrationStatus(employee.id);
    }
  };

  // CAMERA FUNCTIONS
  const openCamera = async () => {
    try {
      setCameraOpen(true);
      setIsCapturing(true);

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" },
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await new Promise((resolve) => {
          if (videoRef.current) {
            videoRef.current.onloadedmetadata = () => resolve(true);
          }
        });
      }
    } catch (error) {
      console.error("Lỗi khi mở camera:", error);
      setMessage({
        type: "error",
        text: "Không thể truy cập camera. Vui lòng kiểm tra quyền truy cập camera.",
      });
      setCameraOpen(false);
      setIsCapturing(false);
    }
  };

  const closeCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
    setIsCapturing(false);
  };

  // MAIN RECOGNITION FUNCTION
  const captureAndRecognize = async () => {
    if (!videoRef.current || !canvasRef.current || !employee?.id) {
      setMessage({
        type: "error",
        text: "Camera chưa sẵn sàng. Vui lòng thử lại.",
      });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("Không thể khởi tạo context canvas");
      }

      // Capture image from camera
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      // Convert canvas to File
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (blob) =>
            blob
              ? resolve(blob)
              : reject(new Error("Không thể chụp ảnh từ camera")),
          "image/jpeg",
          0.8
        );
      });

      const imageFile = new File([blob], `attendance_${Date.now()}.jpg`, {
        type: "image/jpeg",
      });

      console.log("🔄 Gửi ảnh lên server để nhận diện...");

      // Call recognition API
      const result = await handleRecognizeFromFile(employee.id, imageFile);

      console.log("📨 Kết quả nhận diện:", result);

      closeCamera();

      // Handle API response
      if (result.success) {
        const successMessage = `${result.message || "Điểm danh thành công!"} ${
          result.confidence
            ? `(Độ tin cậy: ${(result.confidence * 100).toFixed(1)}%)`
            : ""
        }`;

        setMessage({ type: "success", text: successMessage });
        setRecognitionResult(result);
        setServerCooldown(0);

        // Reload history after 2 seconds
        setTimeout(loadTodayAttendance, 2000);
      } else {
        handleRecognitionError(result);
      }
    } catch (error: any) {
      handleCaptureError(error);
    } finally {
      setLoading(false);
    }
  };

  // ERROR HANDLING FUNCTIONS
  const handleRecognitionError = (result: RecognitionResult) => {
    console.log("🔍 Chi tiết lỗi từ API:", result);

    // Handle cooldown error
    if (
      (result.error === "cooldown" || result.message?.includes("chờ")) &&
      result.cooldown_remaining
    ) {
      const cooldownSeconds = Math.ceil(result.cooldown_remaining);
      handleServerCooldown(cooldownSeconds);

      const minutes = Math.floor(cooldownSeconds / 60);
      const seconds = cooldownSeconds % 60;
      const timeString =
        minutes > 0 ? `${minutes} phút ${seconds} giây` : `${seconds} giây`;
      const errorMessage =
        result.message || `Vui lòng chờ ${timeString} trước khi điểm danh lại`;

      setMessage({ type: "warning", text: `⏰ ${errorMessage}` });
      console.log(`⏰ Đã set cooldown: ${cooldownSeconds}s`);
    } else {
      // Handle other errors
      let errorMessage =
        result.error || result.message || "Lỗi khi nhận diện khuôn mặt";

      if (
        errorMessage.includes("daily_limit") ||
        errorMessage.includes("giới hạn")
      ) {
        errorMessage = `🚫 ${errorMessage}`;
      } else if (
        errorMessage.includes("chưa đủ thời gian") ||
        errorMessage.includes("từ chối")
      ) {
        errorMessage = `⚠️ ${errorMessage}`;
      } else if (errorMessage.includes("network_error")) {
        errorMessage = "📡 Lỗi kết nối mạng";
      } else {
        errorMessage = `❌ ${errorMessage}`;
      }

      setMessage({ type: "warning", text: errorMessage });
    }

    setRecognitionResult(result);
  };

  const handleCaptureError = (error: any) => {
    console.error("Lỗi khi chụp ảnh:", error);

    let errorMessage = "❌ Lỗi khi xử lý ảnh từ camera";

    if (error.message?.includes("Không thể chụp ảnh")) {
      errorMessage = "📷 Không thể chụp ảnh từ camera";
    } else if (error.message?.includes("context")) {
      errorMessage = "🖼️ Lỗi khởi tạo canvas";
    } else {
      errorMessage = error.message || errorMessage;
    }

    setMessage({ type: "error", text: errorMessage });
    closeCamera();
  };

  // VALIDATION FUNCTIONS
  const checkFELimits = (): { canProceed: boolean; message?: string } => {
    // Check server cooldown first
    if (serverCooldown > 0) {
      const minutes = Math.floor(serverCooldown / 60);
      const seconds = serverCooldown % 60;
      const timeString =
        minutes > 0 ? `${minutes} phút ${seconds} giây` : `${seconds} giây`;

      return {
        canProceed: false,
        message: `⏰ Vui lòng chờ ${timeString} trước khi điểm danh lại (theo hệ thống)`,
      };
    }

    // Check daily limit
    if (
      attendanceStatus.todayCount &&
      attendanceStatus.todayCount >= ATTENDANCE_LIMITS.MAX_PER_DAY
    ) {
      return {
        canProceed: false,
        message: `🚫 Bạn đã điểm danh ${attendanceStatus.todayCount} lần hôm nay. Giới hạn: ${ATTENDANCE_LIMITS.MAX_PER_DAY} lần/ngày.`,
      };
    }

    // Check FE cooldown
    if (!attendanceStatus.canCheckIn && attendanceStatus.cooldownRemaining) {
      return {
        canProceed: false,
        message: `⏰ Vui lòng chờ ${attendanceStatus.cooldownRemaining} giây trước khi điểm danh tiếp`,
      };
    }

    return { canProceed: true };
  };

  const handleFaceRecognition = async () => {
    if (!employee?.id) {
      setMessage({ type: "error", text: "Không tìm thấy thông tin nhân viên" });
      return;
    }

    if (!registrationStatus.isRegistered) {
      setMessage({
        type: "error",
        text:
          registrationStatus.message ||
          "Bạn chưa đăng ký khuôn mặt. Vui lòng đăng ký trước khi sử dụng tính năng nhận diện.",
      });
      return;
    }

    const limitCheck = checkFELimits();
    if (!limitCheck.canProceed) {
      setMessage({
        type: "warning",
        text: limitCheck.message || "Không thể điểm danh lúc này",
      });
      return;
    }

    await openCamera();
  };

  const handleCloseMessage = () => setMessage(null);

  // COMPONENTS
  const AttendanceStatusDisplay = () => (
    <Box
      sx={{
        mb: 3,
        p: 2,
        bgcolor: "background.default",
        borderRadius: 2,
        border: 1,
        borderColor: "divider",
      }}
    >
      <Typography
        variant="h6"
        gutterBottom
        sx={{ display: "flex", alignItems: "center", gap: 1 }}
      >
        <AccessTime /> Trạng thái điểm danh
      </Typography>

      <Box
        sx={{ display: "flex", gap: 2, flexWrap: "wrap", alignItems: "center" }}
      >
        <Chip
          icon={
            attendanceStatus.canCheckIn && serverCooldown === 0 ? (
              <CheckCircle />
            ) : (
              <Warning />
            )
          }
          label={
            attendanceStatus.nextAction === "CHECKIN"
              ? "Chưa check-in hôm nay"
              : "Đã check-in"
          }
          color={
            attendanceStatus.nextAction === "CHECKIN" ? "warning" : "success"
          }
          variant="outlined"
        />

        {attendanceStatus.lastTime && (
          <Chip
            label={`Lần cuối: ${attendanceStatus.lastTime}`}
            variant="outlined"
          />
        )}

        <Chip
          label={`Hôm nay: ${attendanceStatus.todayCount || 0}/${
            ATTENDANCE_LIMITS.MAX_PER_DAY
          }`}
          color={attendanceStatus.remainingToday === 0 ? "error" : "primary"}
          variant="outlined"
        />

        {serverCooldown > 0 && (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <CircularProgress size={20} color="warning" />
            <Typography variant="body2" color="warning.main">
              Chờ hệ thống: {Math.floor(serverCooldown / 60)}:
              {String(serverCooldown % 60).padStart(2, "0")}
            </Typography>
          </Box>
        )}

        {!attendanceStatus.canCheckIn &&
          attendanceStatus.cooldownRemaining &&
          serverCooldown === 0 && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <CircularProgress size={20} />
              <Typography variant="body2" color="warning.main">
                Có thể điểm danh sau: {attendanceStatus.cooldownRemaining}s
              </Typography>
            </Box>
          )}

        {attendanceStatus.canCheckIn &&
          serverCooldown === 0 &&
          attendanceStatus.remainingToday &&
          attendanceStatus.remainingToday > 0 && (
            <Typography variant="body2" color="success.main">
              Có thể điểm danh ngay (còn {attendanceStatus.remainingToday} lần)
            </Typography>
          )}

        {attendanceStatus.remainingToday === 0 && (
          <Typography variant="body2" color="error.main">
            🚫 Đã đạt giới hạn điểm danh hôm nay
          </Typography>
        )}
      </Box>
    </Box>
  );

  return (
    <Box className="checkin-checkout-page">
      <CheckInCheckOutToolbar>
        <Box className="flex-between" sx={{ width: "100%" }}>
          <Box>
            <Typography variant="h5" gutterBottom className="page-header">
              Điểm danh bằng nhận diện khuôn mặt
            </Typography>
            <Typography
              variant="body1"
              color="textSecondary"
              className="page-subtitle"
            >
              Sử dụng camera để nhận diện khuôn mặt và điểm danh tự động - Nhanh
              chóng & Bảo mật
            </Typography>
          </Box>
          <Tooltip title="Làm mới dữ liệu">
            <IconButton
              onClick={handleRefresh}
              color="primary"
              disabled={historyLoading || registrationCheckLoading || loading}
            >
              <Refresh />
            </IconButton>
          </Tooltip>
        </Box>
      </CheckInCheckOutToolbar>

      {message && (
        <Alert
          severity={message.type}
          className={`alert-message ${message.type}`}
          onClose={handleCloseMessage}
          sx={{ mb: 2 }}
        >
          <Typography variant="body1" sx={{ fontWeight: "medium" }}>
            {message.text}
          </Typography>
        </Alert>
      )}

      <Grid container spacing={3} sx={{ width: "100%" }}>
        <Grid item xs={12} md={8} sx={{ flex: 1 }}>
          <AttendanceStatusDisplay />
          <RecognitionActionsCard
            loading={loading}
            registrationStatus={registrationStatus}
            registrationCheckLoading={registrationCheckLoading}
            onFaceRecognition={handleFaceRecognition}
            attendanceStatus={attendanceStatus}
            serverCooldown={serverCooldown}
          />
          <AttendanceHistoryTable
            historyLoading={historyLoading}
            attendanceHistory={attendanceHistory}
            currentDate={new Date().toLocaleDateString("vi-VN")}
          />
        </Grid>
      </Grid>

      <CameraDialog
        open={cameraOpen}
        isCapturing={isCapturing}
        loading={loading}
        onClose={closeCamera}
        onCapture={captureAndRecognize}
        videoRef={videoRef}
        canvasRef={canvasRef}
        attendanceStatus={attendanceStatus}
        serverCooldown={serverCooldown}
      />

      <RecognitionResultCard recognitionResult={recognitionResult} />
    </Box>
  );
};

export default CheckInCheckOutPage;

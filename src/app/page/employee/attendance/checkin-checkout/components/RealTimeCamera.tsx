// src/components/RealTimeCamera.tsx
import React, { useRef, useEffect, useState, useCallback } from "react";
import {
  realTimeSocketService,
  type RecognitionResult,
} from "../../../../../../api/socket/realtime";
import "./RealTimeCamera.css";

interface RealTimeCameraProps {
  employeeId: string;
  onRecognitionResult?: (result: any) => void;
  onError?: (error: any) => void;
}

export const RealTimeCamera: React.FC<RealTimeCameraProps> = ({
  employeeId,
  onRecognitionResult,
  onError,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [isRecognizing, setIsRecognizing] = useState<boolean>(false);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string>("");
  const [status, setStatus] = useState<string>("Đang khởi động...");
  const [hasSuccessfullyCheckedIn, setHasSuccessfullyCheckedIn] =
    useState<boolean>(false);

  // THÊM STATE MỚI: Lưu thông tin nhân viên và kết quả điểm danh
  const [employeeName, setEmployeeName] = useState<string>("");
  const [recognitionResult, setRecognitionResult] =
    useState<RecognitionResult | null>(null);
  const [lastSimilarity, setLastSimilarity] = useState<number>(0);

  const frameIntervalRef = useRef<NodeJS.Timeout>();
  const recognitionTimeoutRef = useRef<NodeJS.Timeout>();
  const successMessageTimeoutRef = useRef<NodeJS.Timeout>();
  const isMountedRef = useRef<boolean>(true);

  // VALIDATE employeeId
  const validatedEmployeeId = useCallback(() => {
    if (!employeeId) {
      console.error("❌ EmployeeId is empty:", employeeId);
      onError?.(
        "Lỗi: Không tìm thấy thông tin nhân viên. Vui lòng đăng nhập lại."
      );
      return null;
    }
    return employeeId.toString().trim();
  }, [employeeId, onError]);

  // Cleanup references
  const cleanupRefs = useCallback(() => {
    if (frameIntervalRef.current) {
      clearInterval(frameIntervalRef.current);
      frameIntervalRef.current = undefined;
    }
    if (recognitionTimeoutRef.current) {
      clearTimeout(recognitionTimeoutRef.current);
      recognitionTimeoutRef.current = undefined;
    }
    if (successMessageTimeoutRef.current) {
      clearTimeout(successMessageTimeoutRef.current);
      successMessageTimeoutRef.current = undefined;
    }
  }, []);

  // Dừng nhận diện
  const stopRecognition = useCallback(() => {
    if (!isMountedRef.current) return;

    console.log("🛑 Dừng nhận diện...");
    setIsRecognizing(false);
    setStatus("⏹ Đã dừng");

    // Clear all timeouts và intervals
    cleanupRefs();

    // Dừng stream camera
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        track.stop();
      });
      streamRef.current = null;
    }

    // Ngắt kết nối WebSocket
    if (realTimeSocketService.getConnectionStatus()) {
      realTimeSocketService.stopRecognition();
      realTimeSocketService.disconnect();
    }
    setIsConnected(false);

    // KHÔNG reset trạng thái điểm danh thành công để hiển thị kết quả
  }, [cleanupRefs]);

  // Khởi động camera
  const initializeCamera = useCallback(async (): Promise<boolean> => {
    try {
      if (!isMountedRef.current) return false;

      setStatus("📷 Đang khởi động camera...");
      console.log("📷 Đang khởi động camera...");

      // Dừng stream cũ nếu có
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: "user",
        },
        audio: false,
      });

      if (!isMountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return false;
      }

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;

        // Đợi video ready
        await new Promise<void>((resolve, reject) => {
          if (!videoRef.current) {
            reject(new Error("Video element not found"));
            return;
          }

          const onLoaded = () => {
            videoRef.current?.removeEventListener("loadedmetadata", onLoaded);
            resolve();
          };

          const onError = () => {
            videoRef.current?.removeEventListener("error", onError);
            reject(new Error("Video loading error"));
          };

          videoRef.current.addEventListener("loadedmetadata", onLoaded);
          videoRef.current.addEventListener("error", onError);

          // Timeout sau 5 giây
          setTimeout(() => {
            videoRef.current?.removeEventListener("loadedmetadata", onLoaded);
            videoRef.current?.removeEventListener("error", onError);
            reject(new Error("Camera loading timeout"));
          }, 5000);
        });
      }

      setStatus("✅ Camera khởi động thành công");
      console.log("✅ Camera khởi động thành công");
      return true;
    } catch (error) {
      console.error("❌ Lỗi khởi động camera:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Không thể truy cập camera";
      setCameraError(
        `${errorMessage}. Vui lòng kiểm tra quyền truy cập và thử lại.`
      );
      setStatus("❌ Lỗi camera");
      return false;
    }
  }, []);

  // Capture và gửi frame
  const captureAndSendFrame = useCallback(() => {
    // QUAN TRỌNG: KHÔNG gửi frame nếu đã điểm danh thành công
    if (hasSuccessfullyCheckedIn) {
      console.log("🛑 Đã điểm danh thành công, không gửi frame nữa");
      return;
    }

    const currentEmployeeId = validatedEmployeeId();
    if (!currentEmployeeId) {
      console.error("❌ Cannot send frame: employeeId is invalid");
      return;
    }

    if (
      !videoRef.current ||
      !canvasRef.current ||
      !isConnected ||
      !isRecognizing
    ) {
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    if (!ctx || video.videoWidth === 0 || video.videoHeight === 0) {
      return;
    }

    // Set canvas size
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Vẽ frame
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Chuyển thành base64 với chất lượng thấp để giảm kích thước
    try {
      const frameData = canvas.toDataURL("image/jpeg", 0.6);

      // Gửi frame qua WebSocket - ĐẢM BẢO employeeId KHÔNG RỖNG
      realTimeSocketService.sendFrame(currentEmployeeId, frameData);
    } catch (error) {
      console.error("❌ Lỗi gửi frame:", error);
    }
  }, [
    validatedEmployeeId,
    isConnected,
    isRecognizing,
    hasSuccessfullyCheckedIn,
  ]);

  // Bắt đầu gửi frame định kỳ
  const startSendingFrames = useCallback(() => {
    if (!isMountedRef.current) return;

    // Clear existing intervals
    cleanupRefs();

    console.log("🚀 Bắt đầu gửi frame real-time...");
    setStatus("👁 Đang nhận diện...");

    // Gửi frame mỗi 800ms (1.25 FPS) để giảm tải server
    frameIntervalRef.current = setInterval(() => {
      if (isRecognizing && isConnected && isMountedRef.current) {
        captureAndSendFrame();
      }
    }, 800);

    // Timeout nhận diện sau 5 phút
    recognitionTimeoutRef.current = setTimeout(() => {
      if (isRecognizing && isMountedRef.current) {
        console.log("⏰ Timeout nhận diện sau 5 phút");
        setStatus("⏰ Phiên nhận diện đã hết hạn");
        stopRecognition();
        onError?.("Timeout: Không nhận diện được sau 5 phút");
      }
    }, 5 * 60 * 1000);
  }, [
    isRecognizing,
    isConnected,
    captureAndSendFrame,
    cleanupRefs,
    onError,
    stopRecognition,
  ]);

  // Xử lý kết quả nhận diện - ĐÃ SỬA: HIỂN THỊ ĐẦY ĐỦ THÔNG TIN
  const handleRecognitionResult = useCallback(
    (result: RecognitionResult) => {
      if (!isMountedRef.current) return;

      console.log("🎯 Kết quả nhận diện:", result);

      // LƯU KẾT QUẢ NHẬN DIỆN ĐỂ HIỂN THỊ
      setRecognitionResult(result);

      if (result.similarity) {
        setLastSimilarity(result.similarity);
      }

      if (result.success) {
        const confidencePercent = result.similarity
          ? `${(result.similarity * 100).toFixed(1)}%`
          : "N/A";

        // CẬP NHẬT TÊN NHÂN VIÊN NẾU CÓ
        if (result.employee_name) {
          setEmployeeName(result.employee_name);
        }

        // Kiểm tra xem có điểm danh thành công không
        const hasCheckedIn = result.attendance_result?.success === true;

        if (hasCheckedIn) {
          // ĐÃ ĐIỂM DANH THÀNH CÔNG
          setHasSuccessfullyCheckedIn(true);
          const action =
            result.attendance_result?.action === "CHECKIN"
              ? "CHECK-IN"
              : "CHECK-OUT";
          setStatus(`✅ Đã điểm danh ${action} thành công!`);
          console.log(`✅ ĐÃ ĐIỂM DANH THÀNH CÔNG: ${result.employeeId}`);

          // DỪNG GỬI FRAME SAU 3 GIÂY
          setTimeout(() => {
            if (isMountedRef.current) {
              console.log(
                "🛑 Tự động dừng nhận diện sau khi điểm danh thành công"
              );
              stopRecognition();
              setStatus(`✅ Đã hoàn thành điểm danh ${action}`);
            }
          }, 3000);
        } else {
          // Nhận diện thành công nhưng chưa/chưa thể điểm danh
          const employeeDisplayName =
            result.employee_name || `NV${result.employeeId}`;
          setStatus(
            `✅ Nhận diện: ${employeeDisplayName} - Độ chính xác: ${confidencePercent}`
          );
          console.log(
            `✅ Nhận diện thành công: ${employeeDisplayName} (${confidencePercent})`
          );
        }

        // Gọi callback thành công
        onRecognitionResult?.(result);

        // Clear existing success message timeout
        if (successMessageTimeoutRef.current) {
          clearTimeout(successMessageTimeoutRef.current);
        }

        // Chỉ tiếp tục nếu CHƯA điểm danh thành công
        if (!hasCheckedIn) {
          successMessageTimeoutRef.current = setTimeout(() => {
            if (
              isRecognizing &&
              isMountedRef.current &&
              !hasSuccessfullyCheckedIn
            ) {
              setStatus("👁 Đang tiếp tục nhận diện...");
            }
          }, 3000);
        }
      } else {
        setStatus("❌ Không nhận diện được - vui lòng điều chỉnh vị trí");
        console.log("❌ Nhận diện thất bại:", result.message);
      }
    },
    [
      onRecognitionResult,
      isRecognizing,
      hasSuccessfullyCheckedIn,
      stopRecognition,
    ]
  );

  // Xử lý lỗi nhận diện
  const handleRecognitionError = useCallback(
    (error: any) => {
      if (!isMountedRef.current) return;

      console.error("💥 Lỗi nhận diện:", error);
      const errorMessage =
        error?.message || error?.toString() || "Lỗi nhận diện không xác định";
      setStatus("❌ Lỗi nhận diện");
      onError?.(errorMessage);
    },
    [onError]
  );

  // Khởi động toàn bộ hệ thống
  const initializeSystem = useCallback(async () => {
    if (!isMountedRef.current) return;

    try {
      setStatus("🚀 Đang khởi động hệ thống...");

      // KIỂM TRA employeeId TRƯỚC KHI BẮT ĐẦU
      const currentEmployeeId = validatedEmployeeId();
      if (!currentEmployeeId) {
        throw new Error(
          "Không tìm thấy thông tin nhân viên. Vui lòng đăng nhập lại."
        );
      }

      // Reset trạng thái điểm danh thành công (nhưng giữ thông tin cũ)
      setHasSuccessfullyCheckedIn(false);
      setEmployeeName("");
      setRecognitionResult(null);
      setLastSimilarity(0);

      // Bước 1: Kết nối WebSocket
      setStatus("🔗 Đang kết nối WebSocket...");
      console.log("🔗 Đang kết nối WebSocket...");

      const connected = await realTimeSocketService.connect();
      if (!connected) {
        throw new Error("Không thể kết nối đến server nhận diện");
      }

      if (!isMountedRef.current) {
        realTimeSocketService.disconnect();
        return;
      }

      setIsConnected(true);
      setStatus("✅ Đã kết nối WebSocket");

      // Bước 2: Khởi động camera
      const cameraStarted = await initializeCamera();
      if (!cameraStarted) {
        throw new Error("Không thể khởi động camera");
      }

      if (!isMountedRef.current) return;

      // Bước 3: Bắt đầu session nhận diện
      setStatus("🎬 Bắt đầu nhận diện...");
      console.log(
        `🎬 Bắt đầu session nhận diện cho employee: ${currentEmployeeId}`
      );

      // Đợi một chút để đảm bảo kết nối ổn định
      await new Promise((resolve) => setTimeout(resolve, 500));

      if (!realTimeSocketService.getConnectionStatus()) {
        throw new Error("WebSocket connection lost");
      }

      realTimeSocketService.startRecognition(currentEmployeeId);
      setIsRecognizing(true);

      // Bước 4: Bắt đầu gửi frame
      startSendingFrames();
    } catch (error) {
      if (!isMountedRef.current) return;

      console.error("❌ Lỗi khởi động hệ thống:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Lỗi khởi động không xác định";
      setStatus("❌ Lỗi khởi động");
      onError?.(errorMessage);
      stopRecognition();
    }
  }, [
    validatedEmployeeId,
    initializeCamera,
    startSendingFrames,
    onError,
    stopRecognition,
  ]);

  // Khởi động tự động khi component mount
  useEffect(() => {
    isMountedRef.current = true;

    // Kiểm tra employeeId trước khi khởi động
    const currentEmployeeId = validatedEmployeeId();
    if (!currentEmployeeId) {
      setStatus("❌ Lỗi: Không tìm thấy thông tin nhân viên");
      return;
    }

    // Khởi động sau một khoảng delay nhỏ để tránh race condition
    const startupTimer = setTimeout(() => {
      initializeSystem();
    }, 100);

    return () => {
      isMountedRef.current = false;
      clearTimeout(startupTimer);
      stopRecognition();
    };
  }, [initializeSystem, stopRecognition, validatedEmployeeId]);

  // Lắng nghe WebSocket events
  useEffect(() => {
    if (!isMountedRef.current) return;

    // Lắng nghe kết quả nhận diện
    realTimeSocketService.onRecognitionResult(handleRecognitionResult);
    realTimeSocketService.onRecognitionError(handleRecognitionError);

    // Lắng nghe kết nối/ngắt kết nối
    const handleConnect = () => {
      if (isMountedRef.current) {
        setIsConnected(true);
        setStatus("✅ Đã kết nối WebSocket");
      }
    };

    const handleDisconnect = () => {
      if (isMountedRef.current) {
        setIsConnected(false);
        setStatus("🔴 Mất kết nối WebSocket");
      }
    };

    realTimeSocketService.on("connect", handleConnect);
    realTimeSocketService.on("disconnect", handleDisconnect);

    return () => {
      realTimeSocketService.off("recognition_result", handleRecognitionResult);
      realTimeSocketService.off("recognition_error", handleRecognitionError);
      realTimeSocketService.off("connect", handleConnect);
      realTimeSocketService.off("disconnect", handleDisconnect);
    };
  }, [handleRecognitionResult, handleRecognitionError]);

  // Manual start/stop handlers
  const handleStartRecognition = useCallback(() => {
    if (!isRecognizing) {
      initializeSystem();
    }
  }, [isRecognizing, initializeSystem]);

  const handleStopRecognition = useCallback(() => {
    if (isRecognizing) {
      stopRecognition();
    }
  }, [isRecognizing, stopRecognition]);

  // Hàm hiển thị thông tin chi tiết kết quả
  const renderRecognitionDetails = () => {
    if (!recognitionResult) return null;

    return (
      <div
        className="recognition-details"
        style={{
          marginTop: "16px",
          padding: "16px",
          backgroundColor: "#f0fff4",
          border: "2px solid #38a169",
          borderRadius: "8px",
          fontSize: "14px",
        }}
      >
        <h4
          style={{ margin: "0 0 12px 0", color: "#2d3748", fontSize: "16px" }}
        >
          📊 Kết Quả Nhận Diện
        </h4>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "8px",
          }}
        >
          <div>
            <strong>Nhân viên:</strong>{" "}
            {employeeName || `NV${recognitionResult.employee_id}`}
          </div>
          <div>
            <strong>Độ chính xác:</strong>{" "}
            {lastSimilarity ? `${(lastSimilarity * 100).toFixed(1)}%` : "N/A"}
          </div>

          {recognitionResult.attendance_result && (
            <>
              <div>
                <strong>Hành động:</strong>
                <span
                  style={{
                    color:
                      recognitionResult.attendance_result.action === "CHECKIN"
                        ? "#3182ce"
                        : "#e53e3e",
                    fontWeight: "bold",
                    marginLeft: "4px",
                  }}
                >
                  {recognitionResult.attendance_result.action === "CHECKIN"
                    ? "CHECK-IN"
                    : "CHECK-OUT"}
                </span>
              </div>
              <div>
                <strong>Thời gian:</strong>{" "}
                {new Date().toLocaleTimeString("vi-VN")}
              </div>
            </>
          )}

          {recognitionResult.spoof_check && (
            <div style={{ gridColumn: "1 / -1" }}>
              <strong>Anti-Spoofing:</strong>
              <span
                style={{
                  color: recognitionResult.spoof_check.is_real
                    ? "#38a169"
                    : "#e53e3e",
                  marginLeft: "4px",
                }}
              >
                {recognitionResult.spoof_check.is_real
                  ? "✅ Thật"
                  : "❌ Giả mạo"}
              </span>
              {recognitionResult.spoof_check.confidence && (
                <span style={{ marginLeft: "8px", color: "#718096" }}>
                  (Độ tin cậy:{" "}
                  {(recognitionResult.spoof_check.confidence * 100).toFixed(1)}
                  %)
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="real-time-camera">
      <div className="camera-container">
        {/* Header với thông tin nhân viên */}
        <div
          className="employee-header"
          style={{
            padding: "16px",
            backgroundColor: "#4299e1",
            color: "white",
            borderRadius: "8px 8px 0 0",
            textAlign: "center",
            marginBottom: "16px",
          }}
        >
          <h3 style={{ margin: 0, fontSize: "18px" }}>
            {employeeName
              ? `👤 ${employeeName}`
              : `👤 Nhân viên #${employeeId}`}
          </h3>
          <p style={{ margin: "4px 0 0 0", opacity: 0.9, fontSize: "14px" }}>
            Hệ thống nhận diện khuôn mặt real-time
          </p>
        </div>

        {/* Video stream */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="camera-video"
          style={{
            width: "100%",
            maxWidth: "640px",
            height: "auto",
            border: "2px solid #e2e8f0",
            borderRadius: "8px",
          }}
        />

        {/* Canvas ẩn để capture frame */}
        <canvas ref={canvasRef} style={{ display: "none" }} />

        {/* HIỂN THỊ KẾT QUẢ CHI TIẾT */}
        {recognitionResult && renderRecognitionDetails()}

        {/* Trạng thái */}
        <div
          className="status-container"
          style={{
            marginTop: "16px",
            padding: "12px",
            backgroundColor: isRecognizing ? "#e6fffa" : "#f8fafc",
            border: `2px solid ${isRecognizing ? "#38b2ac" : "#e2e8f0"}`,
            borderRadius: "6px",
            textAlign: "center",
            fontSize: "14px",
            fontWeight: "500",
            color: isRecognizing ? "#234e52" : "#4a5568",
          }}
        >
          {status}
          {hasSuccessfullyCheckedIn && recognitionResult?.attendance_result && (
            <div
              style={{ fontSize: "12px", marginTop: "4px", color: "#059669" }}
            >
              ✅ Đã hoàn thành điểm danh{" "}
              {recognitionResult.attendance_result.action === "CHECKIN"
                ? "CHECK-IN"
                : "CHECK-OUT"}{" "}
              lúc {new Date().toLocaleTimeString("vi-VN")}
            </div>
          )}
        </div>

        {/* Thông báo lỗi */}
        {cameraError && (
          <div
            className="error-message"
            style={{
              marginTop: "12px",
              padding: "12px",
              backgroundColor: "#fed7d7",
              color: "#c53030",
              borderRadius: "6px",
              textAlign: "center",
              fontSize: "14px",
            }}
          >
            {cameraError}
          </div>
        )}

        {/* Nút điều khiển */}
        <div
          className="controls"
          style={{
            marginTop: "20px",
            display: "flex",
            gap: "12px",
            justifyContent: "center",
          }}
        >
          <button
            onClick={handleStartRecognition}
            disabled={isRecognizing || hasSuccessfullyCheckedIn}
            style={{
              padding: "10px 20px",
              backgroundColor:
                isRecognizing || hasSuccessfullyCheckedIn
                  ? "#cbd5e0"
                  : "#48bb78",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor:
                isRecognizing || hasSuccessfullyCheckedIn
                  ? "not-allowed"
                  : "pointer",
              fontSize: "14px",
              fontWeight: "500",
            }}
          >
            {hasSuccessfullyCheckedIn
              ? "✅ Đã điểm danh"
              : isRecognizing
              ? "🔄 Đang chạy..."
              : "🔄 Bắt đầu lại"}
          </button>

          <button
            onClick={handleStopRecognition}
            disabled={!isRecognizing}
            style={{
              padding: "10px 20px",
              backgroundColor: !isRecognizing ? "#cbd5e0" : "#e53e3e",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: !isRecognizing ? "not-allowed" : "pointer",
              fontSize: "14px",
              fontWeight: "500",
            }}
          >
            ⏹ Dừng nhận diện
          </button>
        </div>

        {/* Thông tin debug */}
        <div
          className="debug-info"
          style={{
            marginTop: "16px",
            padding: "12px",
            backgroundColor: "#edf2f7",
            borderRadius: "6px",
            fontSize: "12px",
            color: "#4a5568",
          }}
        >
          <div>Employee ID: {employeeId || "❌ Không có"}</div>
          <div>Nhân viên: {employeeName || "Chưa nhận diện"}</div>
          <div>
            WebSocket: {isConnected ? "✅ Đã kết nối" : "❌ Ngắt kết nối"}
          </div>
          <div>
            Trạng thái: {isRecognizing ? "🎬 Đang nhận diện" : "⏸ Đã dừng"}
          </div>
          <div>
            Điểm danh:{" "}
            {hasSuccessfullyCheckedIn
              ? "✅ Đã hoàn thành"
              : "⏳ Chưa điểm danh"}
          </div>
          <div>
            Độ chính xác:{" "}
            {lastSimilarity ? `${(lastSimilarity * 100).toFixed(1)}%` : "0%"}
          </div>
          <div>FPS: 1.25 (800ms/frame)</div>
        </div>
      </div>
    </div>
  );
};

export default RealTimeCamera;

// src/components/FaceCaptureCamera.tsx
import React, { useRef, useState, useCallback, useEffect } from "react";
import {
  Box,
  Button,
  Typography,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import {
  CameraAlt,
  CheckCircle,
  Videocam,
  VideocamOff,
  Error as ErrorIcon,
  PlayArrow,
  Stop,
  AutoMode,
} from "@mui/icons-material";

interface FaceCaptureCameraProps {
  open: boolean;
  onClose: () => void;
  onCaptureComplete: (result: any) => void;
  employeeId: string;
  totalImages?: number;
}

const FaceCaptureCamera: React.FC<FaceCaptureCameraProps> = ({
  open,
  onClose,
  onCaptureComplete,
  employeeId,
  totalImages = 5, // Mặc định 5 ảnh
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturing, setCapturing] = useState(false);
  const [capturedImages, setCapturedImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);

  // Bật camera
  const startCamera = async () => {
    try {
      setMessage(null);

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: "user",
        },
      });

      setStream(mediaStream);
      setCameraActive(true);

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }

      console.log(" Camera bật thành công");
    } catch (error) {
      console.error("Lỗi khi truy cập camera:", error);
      setMessage({
        type: "error",
        text: "Không thể truy cập camera. Vui lòng kiểm tra quyền truy cập.",
      });
    }
  };

  // Dừng camera
  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach((track) => {
        track.stop();
      });
      setStream(null);
      setCameraActive(false);

      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      console.log(" Camera đã tắt");
    }
  }, [stream]);

  // Chụp 1 ảnh
  const captureSingleImage = useCallback((): string | null => {
    if (!videoRef.current || !canvasRef.current || !cameraActive) {
      return null;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");

    if (!context) {
      return null;
    }

    try {
      // Set canvas size
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      // Vẽ ảnh (có mirror effect)
      context.save();
      context.scale(-1, 1);
      context.drawImage(video, -canvas.width, 0, canvas.width, canvas.height);
      context.restore();

      // Chuyển thành base64
      return canvas.toDataURL("image/jpeg", 0.9);
    } catch (error) {
      console.error("Lỗi khi chụp ảnh:", error);
      return null;
    }
  }, [cameraActive]);

  // Bắt đầu chụp tự động
  const startAutoCapture = async () => {
    if (!cameraActive) {
      setMessage({ type: "error", text: "Vui lòng bật camera trước khi chụp" });
      return;
    }

    setCapturing(true);
    setCapturedImages([]);
    setMessage(null);

    const newImages: string[] = [];

    try {
      for (let i = 0; i < totalImages; i++) {
        if (!capturing) break; // Cho phép dừng giữa chừng

        console.log(`📸 Chụp ảnh ${i + 1}/${totalImages}...`);

        // Chụp ảnh
        const imageData = captureSingleImage();

        if (imageData) {
          newImages.push(imageData);
          setCapturedImages([...newImages]);
          console.log(` Đã chụp ảnh ${i + 1}`);
        } else {
          console.log(`❌ Không chụp được ảnh ${i + 1}`);
        }

        // Đợi giữa các lần chụp (cho người dùng thay đổi tư thế)
        if (i < totalImages - 1) {
          await new Promise((resolve) => setTimeout(resolve, 1000));
        }
      }

      console.log(`🎉 Đã chụp xong ${newImages.length} ảnh`);

      if (newImages.length > 0) {
        // Gửi lên server
        await sendToServer(newImages);
      } else {
        setMessage({
          type: "error",
          text: "Không chụp được ảnh nào. Vui lòng thử lại.",
        });
      }
    } catch (error: any) {
      console.error("Lỗi trong quá trình chụp:", error);
      setMessage({
        type: "error",
        text: `Lỗi: ${error.message}`,
      });
    } finally {
      setCapturing(false);
    }
  };

  // Gửi ảnh lên server
  const sendToServer = async (images: string[]) => {
    setLoading(true);
    setMessage({ type: "info", text: "Đang gửi ảnh lên server..." });

    try {
      console.log("📤 Gửi ảnh lên server...");

      const result = await handleRegisterFace(parseInt(employeeId), images);

      console.log("📥 Server response:", result);

      if (result.success) {
        setMessage({
          type: "success",
          text:
            result.message ||
            `Đăng ký thành công với ${result.data?.image_count} ảnh!`,
        });

        onCaptureComplete({
          success: true,
          imagesCaptured: result.data?.image_count,
          message: result.message,
        });
      } else {
        throw new Error(result.message || "Đăng ký thất bại");
      }
    } catch (error: any) {
      console.error("Lỗi gửi ảnh:", error);
      setMessage({
        type: "error",
        text: error.message || "Lỗi kết nối đến server",
      });
    } finally {
      setLoading(false);
    }
  };

  // Test API với ảnh giả
  const testWithMockImages = async () => {
    setLoading(true);
    setMessage({ type: "info", text: "Đang test API với ảnh giả..." });

    try {
      const result = await handleTestCapture(parseInt(employeeId));

      if (result.success) {
        setMessage({
          type: "success",
          text: result.message || "Test API thành công!",
        });

        onCaptureComplete({
          success: true,
          test: true,
          message: result.message,
        });
      } else {
        throw new Error(result.message || "Test thất bại");
      }
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error.message || "Lỗi test API",
      });
    } finally {
      setLoading(false);
    }
  };

  // Dừng chụp
  const stopCapture = () => {
    setCapturing(false);
  };

  // Toggle camera
  const toggleCamera = () => {
    if (cameraActive) {
      stopCamera();
    } else {
      startCamera();
    }
  };

  // Reset khi đóng
  const handleClose = () => {
    stopCamera();
    stopCapture();
    setCapturedImages([]);
    setMessage(null);
    onClose();
  };

  // Auto start camera khi mở dialog
  useEffect(() => {
    if (open) {
      startCamera();
    } else {
      stopCamera();
    }
  }, [open]);

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box display="flex" alignItems="center" gap={1}>
          <CameraAlt />
          Đăng ký khuôn mặt - Nhân viên {employeeId}
        </Box>
      </DialogTitle>

      <DialogContent>
        {message && (
          <Alert severity={message.type} sx={{ mb: 2 }}>
            {message.text}
          </Alert>
        )}

        {/* Status */}
        <Box sx={{ display: "flex", gap: 1, justifyContent: "center", mb: 2 }}>
          <Chip
            label={cameraActive ? "📹 Camera On" : "❌ Camera Off"}
            color={cameraActive ? "success" : "default"}
            size="small"
          />
          <Chip
            label={`${capturedImages.length}/${totalImages} ảnh`}
            color="primary"
            size="small"
          />
          {capturing && (
            <Chip label="🔴 Đang chụp..." color="error" size="small" />
          )}
        </Box>

        {/* Video preview */}
        <Box sx={{ position: "relative", mb: 2, textAlign: "center" }}>
          {cameraActive ? (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              style={{
                width: "100%",
                maxWidth: "400px",
                border: capturing ? "3px solid red" : "2px solid #1976d2",
                borderRadius: "8px",
                background: "#000",
                transform: "scaleX(-1)", // Mirror effect
              }}
            />
          ) : (
            <Box
              sx={{
                width: "100%",
                maxWidth: "400px",
                height: "300px",
                border: "2px dashed #ccc",
                borderRadius: "8px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "#f5f5f5",
                margin: "0 auto",
              }}
            >
              <Typography color="textSecondary">Camera đã tắt</Typography>
            </Box>
          )}

          {/* Face guide frame */}
          {cameraActive && (
            <Box
              sx={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                width: "200px",
                height: "250px",
                border: "2px dashed rgba(255,255,255,0.7)",
                borderRadius: "8px",
                pointerEvents: "none",
              }}
            />
          )}
        </Box>

        <canvas ref={canvasRef} style={{ display: "none" }} />

        {/* Ảnh đã chụp */}
        {capturedImages.length > 0 && (
          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              Ảnh đã chụp:
            </Typography>
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
              {capturedImages.map((img, index) => (
                <img
                  key={index}
                  src={img}
                  alt={`Ảnh ${index + 1}`}
                  style={{
                    width: "60px",
                    height: "60px",
                    objectFit: "cover",
                    borderRadius: "4px",
                    border: "1px solid #ddd",
                  }}
                />
              ))}
            </Box>
          </Box>
        )}

        {/* Controls */}
        <Box
          sx={{
            display: "flex",
            gap: 1,
            justifyContent: "center",
            flexWrap: "wrap",
          }}
        >
          <Button
            variant={cameraActive ? "outlined" : "contained"}
            startIcon={cameraActive ? <VideocamOff /> : <Videocam />}
            onClick={toggleCamera}
            size="small"
          >
            {cameraActive ? "Tắt Camera" : "Bật Camera"}
          </Button>

          {!capturing ? (
            <Button
              variant="contained"
              startIcon={<AutoMode />}
              onClick={startAutoCapture}
              disabled={!cameraActive || loading}
              color="success"
              size="small"
            >
              Chụp {totalImages} Ảnh
            </Button>
          ) : (
            <Button
              variant="outlined"
              color="error"
              onClick={stopCapture}
              startIcon={<Stop />}
              size="small"
            >
              Dừng Chụp
            </Button>
          )}

          <Button
            variant="outlined"
            onClick={testWithMockImages}
            disabled={loading}
            size="small"
            color="secondary"
          >
            Test API
          </Button>
        </Box>

        {loading && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 1,
              mt: 2,
            }}
          >
            <CircularProgress size={20} />
            <Typography variant="body2">Đang xử lý...</Typography>
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} disabled={loading}>
          Đóng
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default FaceCaptureCamera;

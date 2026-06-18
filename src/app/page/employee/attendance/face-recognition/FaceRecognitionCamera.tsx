import React, { useRef, useEffect, useState, useCallback } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Typography,
  Alert,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import { Camera, Check, Replay } from "@mui/icons-material";

interface FaceRecognitionCameraProps {
  open: boolean;
  onCapture: (imageData: string, imageFile?: File) => void;
  onClose: () => void;
  mode: "verification" | "registration";
  loading?: boolean;
  employeeId?: string;
}

const FaceRecognitionCamera: React.FC<FaceRecognitionCameraProps> = ({
  open,
  onCapture,
  onClose,
  mode,
  loading = false,
  employeeId,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [capturedFile, setCapturedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Hàm chuyển base64 sang File
  const base64ToFile = useCallback((base64: string, filename: string): File => {
    const arr = base64.split(",");
    const mime = arr[0].match(/:(.*?);/)?.[1] || "image/jpeg";
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);

    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }

    return new File([u8arr], filename, { type: mime });
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setIsCameraOn(false);
  }, []);

  const startCamera = useCallback(async () => {
    try {
      setError(null);

      if (!videoRef.current) {
        console.warn("⏳ videoRef chưa sẵn — retry 1");
        await new Promise((res) => setTimeout(res, 200));
      }
      if (!videoRef.current) throw new Error("Video element chưa có");

      stopCamera();

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      });

      streamRef.current = stream;
      const video = videoRef.current;
      video.srcObject = stream;

      await video.play();
      setIsCameraOn(true);

      console.log("🎉 Camera đã bật");
    } catch (e: any) {
      console.error("❌ Lỗi camera:", e);
      setError(e.message || "Không mở được camera");
      stopCamera();
    }
  }, [stopCamera]);

  // Khởi động camera khi dialog mở
  useEffect(() => {
    if (open) {
      console.log("🎬 Mở dialog → khởi động camera");

      // Chờ 100ms để đảm bảo video ref mount
      const timer = setTimeout(() => startCamera(), 150);

      return () => clearTimeout(timer);
    } else {
      console.log("🧹 Đóng dialog → dừng camera");
      stopCamera();
      setCapturedImage(null);
      setCapturedFile(null);
      setError(null);
    }
  }, [open, startCamera, stopCamera]);

  // Khi videoRef mount → auto start camera nếu dialog đang mở
  useEffect(() => {
    if (open && videoRef.current && !isCameraOn) {
      console.log("🔁 videoRef mounted → bật camera");
      startCamera();
    }
  }, [open, isCameraOn, startCamera]);

  const captureImage = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.save();
    ctx.scale(-1, 1);
    ctx.drawImage(video, -canvas.width, 0, canvas.width, canvas.height);
    ctx.restore();

    const imageData = canvas.toDataURL("image/jpeg", 0.85);
    const imageFile = base64ToFile(imageData, `face_${Date.now()}.jpg`);

    setCapturedImage(imageData);
    setCapturedFile(imageFile);

    // Dừng camera sau khi chụp để tiết kiệm tài nguyên
    stopCamera();
  }, [stopCamera, base64ToFile]);

  const confirmCapture = () => {
    // Luôn chỉ trả về ảnh, không auto-upload
    if (capturedImage && capturedFile) {
      onCapture(capturedImage, capturedFile);
    }
  };

  const restartCamera = () => {
    setCapturedImage(null);
    setCapturedFile(null);
    startCamera();
  };

  const handleClose = () => {
    stopCamera();
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {mode === "registration" ? "Đăng ký khuôn mặt" : "Xác thực khuôn mặt"}
        {employeeId && mode === "registration" && (
          <Typography variant="body2" color="textSecondary">
            Mã nhân viên: {employeeId}
          </Typography>
        )}
      </DialogTitle>
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Paper sx={{ p: 2, textAlign: "center", minHeight: 400 }}>
          {!capturedImage ? (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              style={{
                width: "100%",
                maxWidth: 380,
                borderRadius: 8,
                background: "#000",
                transform: "scaleX(-1)",
              }}
            />
          ) : (
            <img
              src={capturedImage}
              alt="Captured face"
              style={{
                width: "100%",
                maxWidth: 380,
                borderRadius: 8,
              }}
            />
          )}

          <canvas ref={canvasRef} style={{ display: "none" }} />

          <Box sx={{ mt: 2 }}>
            {!capturedImage ? (
              <>
                <Typography
                  variant="body2"
                  color="textSecondary"
                  sx={{ mb: 2 }}
                >
                  Đảm bảo khuôn mặt nằm trong khung và ánh sáng đủ
                </Typography>
                <Button
                  variant="contained"
                  onClick={captureImage}
                  disabled={!isCameraOn || loading}
                  startIcon={<Camera />}
                  sx={{ mr: 1 }}
                >
                  Chụp ảnh
                </Button>
                <Button
                  variant="outlined"
                  onClick={restartCamera}
                  disabled={loading}
                  startIcon={<Replay />}
                >
                  Khởi động lại
                </Button>
              </>
            ) : (
              <>
                <Typography
                  variant="body2"
                  color="textSecondary"
                  sx={{ mb: 2 }}
                >
                  Kiểm tra ảnh đã chụp
                </Typography>
                <Button
                  variant="contained"
                  onClick={confirmCapture}
                  disabled={loading}
                  startIcon={
                    loading ? <CircularProgress size={20} /> : <Check />
                  }
                  sx={{ mr: 1 }}
                >
                  {loading ? "Đang xử lý..." : "Xác nhận ảnh"}
                </Button>
                <Button
                  variant="outlined"
                  onClick={restartCamera}
                  disabled={loading}
                  startIcon={<Replay />}
                >
                  Chụp lại
                </Button>
              </>
            )}
          </Box>

          {mode === "registration" && employeeId && (
            <Box sx={{ mt: 2, p: 2, bgcolor: "grey.50", borderRadius: 1 }}>
              <Typography variant="body2" color="textSecondary">
                <strong>Chế độ đăng ký:</strong> Ảnh sẽ được lưu tạm và upload
                cùng lúc sau khi chụp đủ 3 ảnh
              </Typography>
            </Box>
          )}
        </Paper>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} disabled={loading}>
          Đóng
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default FaceRecognitionCamera;

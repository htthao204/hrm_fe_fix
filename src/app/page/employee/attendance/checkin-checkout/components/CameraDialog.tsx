import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  Button,
  CircularProgress,
} from "@mui/material";
import { Camera } from "@mui/icons-material";

interface CameraDialogProps {
  open: boolean;
  isCapturing: boolean;
  loading: boolean;
  onClose: () => void;
  onCapture: () => void;
  videoRef: React.RefObject<HTMLVideoElement>;
  canvasRef: React.RefObject<HTMLCanvasElement>;
}

const CameraDialog: React.FC<CameraDialogProps> = ({
  open,
  isCapturing,
  loading,
  onClose,
  onCapture,
  videoRef,
  canvasRef,
}) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{ className: "camera-dialog" }}
    >
      <DialogTitle>
        <Box className="flex-align-center">
          <Camera sx={{ mr: 1, fontSize: 28 }} />
          <Typography variant="h5" fontWeight="bold">
            Nhận diện khuôn mặt
          </Typography>
        </Box>
      </DialogTitle>
      <DialogContent>
        <Box className="text-center">
          <Typography variant="body1" color="textSecondary" sx={{ mb: 3 }}>
            🎯 Đứng trước camera, đảm bảo khuôn mặt được chiếu sáng rõ và nhấn
            "Chụp ảnh" để điểm danh
          </Typography>

          <Box className="camera-container">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="camera-video"
              style={{ display: isCapturing ? "block" : "none" }}
            />

            {!isCapturing && (
              <Box className="camera-loading">
                <CircularProgress sx={{ color: "white", mb: 2 }} />
                <Typography variant="h6" sx={{ color: "white" }}>
                  Đang khởi động camera...
                </Typography>
              </Box>
            )}
          </Box>

          <canvas ref={canvasRef} style={{ display: "none" }} />
        </Box>
      </DialogContent>
      <DialogActions sx={{ p: 3, gap: 2 }}>
        <Button
          onClick={onClose}
          color="secondary"
          variant="outlined"
          size="large"
        >
          ✕ Đóng
        </Button>
        <Button
          onClick={onCapture}
          variant="contained"
          color="primary"
          startIcon={<Camera />}
          disabled={!isCapturing || loading}
          size="large"
        >
          {loading ? (
            <CircularProgress size={24} sx={{ color: "white" }} />
          ) : (
            "📸 Chụp ảnh & Điểm danh"
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CameraDialog;

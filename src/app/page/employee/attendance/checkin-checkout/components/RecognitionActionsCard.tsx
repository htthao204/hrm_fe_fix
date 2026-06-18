import React from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  CircularProgress,
} from "@mui/material";
import { PlaylistAddCheck, Face } from "@mui/icons-material";

interface RecognitionActionsCardProps {
  loading: boolean;
  registrationStatus: any;
  onFaceRecognition: () => void;
}

const RecognitionActionsCard: React.FC<RecognitionActionsCardProps> = ({
  loading,
  registrationStatus,
  onFaceRecognition,
}) => {
  return (
    <Card className="glass-card">
      <CardContent>
        <Box className="section-header">
          <Typography
            variant="h6"
            className="flex-align-center"
            sx={{ fontWeight: "bold" }}
          >
            <PlaylistAddCheck sx={{ mr: 1 }} />
            Điểm danh tự động
          </Typography>
        </Box>

        <Box className="text-center mt-3 mb-2">
          <Button
            variant="contained"
            color="primary"
            size="large"
            startIcon={<Face />}
            onClick={onFaceRecognition}
            disabled={loading || !registrationStatus.isRegistered}
            className="action-button"
            sx={{ py: 1.5, px: 4, fontSize: "1.1rem" }}
          >
            {loading ? (
              <CircularProgress size={24} sx={{ color: "white" }} />
            ) : (
              "Điểm danh bằng khuôn mặt"
            )}
          </Button>
        </Box>

        <Typography
          variant="body2"
          color="textSecondary"
          className="instruction-text"
          sx={{ textAlign: "center", mt: 1 }}
        >
          {registrationStatus.isRegistered
            ? "📸 Nhấn nút trên để mở camera và điểm danh bằng khuôn mặt. Đảm bảo khuôn mặt được chiếu sáng tốt."
            : registrationStatus.message ||
              "🔒 Vui lòng đăng ký khuôn mặt trước khi sử dụng tính năng nhận diện."}
        </Typography>

        {!registrationStatus.isRegistered &&
          !registrationStatus.registrationCheckLoading && (
            <Box className="text-center mt-2">
              <Button
                variant="outlined"
                color="warning"
                href="/face-registration"
                size="large"
              >
                📷 Đăng ký khuôn mặt ngay
              </Button>
            </Box>
          )}
      </CardContent>
    </Card>
  );
};

export default RecognitionActionsCard;

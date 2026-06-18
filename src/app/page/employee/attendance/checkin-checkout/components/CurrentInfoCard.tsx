import React from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  CircularProgress,
} from "@mui/material";
import {
  AccessTime,
  HowToReg,
  CheckCircle,
  Error as ErrorIcon,
} from "@mui/icons-material";

interface CurrentInfoCardProps {
  currentDate: string;
  currentTime: string;
  attendanceHistory: any[];
  registrationStatus: any;
  registrationCheckLoading: boolean;
}

const CurrentInfoCard: React.FC<CurrentInfoCardProps> = ({
  currentDate,
  currentTime,
  attendanceHistory,
  registrationStatus,
  registrationCheckLoading,
}) => {
  const getStatusText = () => {
    return attendanceHistory.length > 0 ? "Đã điểm danh" : "Chưa điểm danh";
  };

  const getStatusColor = () => {
    return attendanceHistory.length > 0 ? "success" : "default";
  };

  const InfoItem: React.FC<{
    icon: React.ReactNode;
    label: string;
    content: React.ReactNode;
  }> = ({ icon, label, content }) => (
    <Box className="info-item">
      <Box className="info-icon">
        {icon}
        <Typography
          variant="body2"
          color="textSecondary"
          className="info-label"
        >
          {label}
        </Typography>
      </Box>
      <Box className="info-content">{content}</Box>
    </Box>
  );

  return (
    <Card className="glass-card">
      <CardContent>
        <Box className="section-header">
          <Typography
            variant="h6"
            className="flex-align-center"
            sx={{ fontWeight: "bold" }}
          >
            <AccessTime sx={{ mr: 1 }} />
            Thông tin hiện tại
          </Typography>
        </Box>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5, mt: 2 }}>
          <InfoItem
            icon={<AccessTime color="primary" />}
            label="Ngày & Giờ"
            content={
              <Typography
                variant="body1"
                fontWeight="bold"
                className="info-value"
              >
                {currentDate} • {currentTime}
              </Typography>
            }
          />

          <InfoItem
            icon={<HowToReg color="info" />}
            label="Trạng thái điểm danh"
            content={
              <Chip
                label={getStatusText()}
                color={getStatusColor()}
                size="small"
                className="status-chip"
              />
            }
          />

          <InfoItem
            icon={
              registrationCheckLoading ? (
                <CircularProgress size={20} />
              ) : registrationStatus.isRegistered ? (
                <CheckCircle color="success" />
              ) : (
                <ErrorIcon color="warning" />
              )
            }
            label="Đăng ký khuôn mặt"
            content={
              <Box className="flex-align-center" sx={{ gap: 1 }}>
                <Chip
                  icon={
                    registrationStatus.isRegistered ? (
                      <CheckCircle />
                    ) : (
                      <ErrorIcon />
                    )
                  }
                  label={
                    registrationStatus.isRegistered
                      ? "Đã đăng ký"
                      : "Chưa đăng ký"
                  }
                  color={
                    registrationStatus.isRegistered ? "success" : "warning"
                  }
                  size="small"
                  className="status-chip"
                />
                {registrationStatus.imageCount &&
                  registrationStatus.imageCount > 0 && (
                    <Chip
                      label={`${registrationStatus.imageCount} ảnh`}
                      size="small"
                      variant="outlined"
                      color="info"
                    />
                  )}
              </Box>
            }
          />
        </Box>
      </CardContent>
    </Card>
  );
};

export default CurrentInfoCard;

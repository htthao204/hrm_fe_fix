// components/upcoming-events.tsx
import { Box, Card, CardContent, Typography, Button } from "@mui/material";
import { Event, Schedule } from "@mui/icons-material";

export default function UpcomingEventCard() {
  const handleViewEvents = () => {
    window.location.href = "/events";
  };

  const handleQuickAttendance = () => {
    window.location.href = "/real-time-recognition";
  };

  return (
    <Card
      sx={{
        borderRadius: 3,
        p: 2,
        height: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Typography
        variant="h6"
        sx={{
          fontWeight: 600,
          color: "primary.main",
          display: "flex",
          alignItems: "center",
          gap: 1,
          mb: 2,
          fontSize: "18px",
        }}
      >
        <Event /> Sự kiện sắp tới
      </Typography>

      {/* Content */}
      <CardContent
        sx={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}
      >
        {/* Event 1 */}
        <Box
          sx={{
            p: 2,
            border: "1px solid #e0e0e0",
            borderRadius: 2,
            backgroundColor: "#f8f9fa",
          }}
        >
          <Typography variant="subtitle1" sx={{ fontWeight: "bold", mb: 1 }}>
            🎯 Điểm danh đầu ca
          </Typography>
          <Typography
            variant="body2"
            sx={{
              color: "text.secondary",
              mb: 1,
              display: "flex",
              alignItems: "center",
              gap: 0.5,
            }}
          >
            <Schedule fontSize="small" />
            Hàng ngày • 08:00 - 08:30
          </Typography>
          <Button
            variant="contained"
            size="small"
            fullWidth
            onClick={handleQuickAttendance}
          >
            Điểm danh ngay
          </Button>
        </Box>

        {/* Event 2 */}
        <Box
          sx={{
            p: 2,
            border: "1px solid #e0e0e0",
            borderRadius: 2,
            backgroundColor: "#f8f9fa",
          }}
        >
          <Typography variant="subtitle1" sx={{ fontWeight: "bold", mb: 1 }}>
            📋 Họp tổng kết tuần
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary", mb: 1 }}>
            Thứ 6 • 14:00 • Phòng họp A
          </Typography>
          <Button variant="outlined" size="small" fullWidth>
            Xem chi tiết
          </Button>
        </Box>

        {/* Event 3 */}
        <Box
          sx={{
            p: 2,
            border: "1px solid #e0e0e0",
            borderRadius: 2,
            backgroundColor: "#f8f9fa",
          }}
        >
          <Typography variant="subtitle1" sx={{ fontWeight: "bold", mb: 1 }}>
            🎉 Sinh nhật nhân viên
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary", mb: 1 }}>
            Ngày mai • 3 nhân viên
          </Typography>
          <Button variant="outlined" size="small" fullWidth>
            Chúc mừng
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}

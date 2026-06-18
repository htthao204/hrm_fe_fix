import {
  Box,
  Typography,
  Avatar,
  AvatarGroup,
  IconButton,
  Card,
  Chip,
} from "@mui/material";
import {
  ArrowForwardIos,
  ArrowBackIosNew,
  CalendarMonth,
  Groups,
} from "@mui/icons-material";

// Dữ liệu mẫu - có thể import từ file data
const leaveScheduleData = [
  {
    date: "25/11/2024",
    isToday: true,
    employees: [
      { name: "NA", avatar: "NA", department: "Kế toán" },
      { name: "TB", avatar: "TB", department: "Kế toán" },
    ],
  },
  {
    date: "26/11/2024",
    isToday: false,
    employees: [{ name: "LC", avatar: "LC", department: "Kế toán" }],
  },
  {
    date: "27/11/2024",
    isToday: false,
    employees: [
      { name: "PD", avatar: "PD", department: "Kế toán" },
      { name: "HE", avatar: "HE", department: "Kế toán" },
    ],
  },
  {
    date: "28/11/2024",
    isToday: false,
    employees: [{ name: "NA", avatar: "NA", department: "Kế toán" }],
  },
  {
    date: "29/11/2024",
    isToday: false,
    employees: [],
  },
  {
    date: "30/11/2024",
    isToday: false,
    employees: [
      { name: "TB", avatar: "TB", department: "Kế toán" },
      { name: "LC", avatar: "LC", department: "Kế toán" },
    ],
  },
];

export default function LeaveSchedule() {
  const handlePrevious = () => {
    console.log("Previous week");
  };

  const handleNext = () => {
    console.log("Next week");
  };

  const getDayColor = (isToday: boolean, hasLeaves: boolean) => {
    if (isToday) return "primary.main";
    if (hasLeaves) return "error.main";
    return "text.secondary";
  };

  return (
    <Card
      sx={{
        borderRadius: 3,
        p: 2,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: "white",
        boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          pb: 2,
          borderBottom: "1px solid",
          borderColor: "divider",
          mb: 2,
        }}
      >
        <IconButton
          size="small"
          onClick={handlePrevious}
          sx={{
            color: "primary.main",
            "&:hover": { backgroundColor: "primary.light" },
          }}
        >
          <ArrowBackIosNew fontSize="small" />
        </IconButton>

        <Typography
          sx={{
            fontWeight: 600,
            fontSize: "18px",
            color: "primary.main",
            display: "flex",
            alignItems: "center",
            gap: 1,
          }}
        >
          <Groups fontSize="small" />
          Lịch nghỉ phép
        </Typography>

        <IconButton
          size="small"
          onClick={handleNext}
          sx={{
            color: "primary.main",
            "&:hover": { backgroundColor: "primary.light" },
          }}
        >
          <ArrowForwardIos fontSize="small" />
        </IconButton>
      </Box>

      {/* Sub Header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: 2,
        }}
      >
        <Typography variant="body2" color="text.secondary">
          Tuần này
        </Typography>
        <Chip
          label="Phòng Kế toán"
          size="small"
          color="primary"
          variant="outlined"
        />
      </Box>

      {/* Body - Lịch nghỉ phép */}
      <Box sx={{ flex: 1, display: "flex", flexDirection: "column", gap: 1.5 }}>
        {leaveScheduleData.map((day, index) => (
          <Box
            key={index}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              p: 1.5,
              borderRadius: 2,
              backgroundColor: "white", // Luôn là nền trắng
              border: day.isToday ? "2px solid" : "1px solid",
              borderColor: day.isToday ? "primary.main" : "divider",
              transition: "all 0.2s ease",
              "&:hover": {
                backgroundColor: "grey.50", // Chỉ đổi màu khi hover
                transform: "translateY(-1px)",
                boxShadow: 1,
              },
            }}
          >
            {/* Ngày và trạng thái */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                minWidth: 120,
              }}
            >
              <CalendarMonth
                fontSize="small"
                sx={{
                  color: getDayColor(day.isToday, day.employees.length > 0),
                }}
              />
              <Typography
                variant="body2"
                fontWeight={day.isToday ? "bold" : "normal"}
                color={getDayColor(day.isToday, day.employees.length > 0)}
              >
                {day.isToday ? `Hôm nay` : day.date}
              </Typography>
            </Box>

            {/* Danh sách nhân viên nghỉ phép */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              {day.employees.length > 0 ? (
                <>
                  <AvatarGroup
                    max={3}
                    sx={{
                      "& .MuiAvatar-root": {
                        width: 32,
                        height: 32,
                        fontSize: "0.8rem",
                        border: "2px solid white",
                      },
                    }}
                  >
                    {day.employees.map((emp, idx) => (
                      <Avatar
                        key={idx}
                        sx={{
                          bgcolor: "primary.main",
                          fontWeight: "bold",
                        }}
                      >
                        {emp.avatar}
                      </Avatar>
                    ))}
                  </AvatarGroup>
                  <Typography variant="body2" color="text.secondary">
                    ({day.employees.length} người)
                  </Typography>
                </>
              ) : (
                <Typography
                  variant="body2"
                  color="success.main"
                  sx={{ fontStyle: "italic" }}
                >
                  Không có người nghỉ
                </Typography>
              )}
            </Box>
          </Box>
        ))}
      </Box>

      {/* Footer - Thống kê */}
      <Box
        sx={{
          mt: 2,
          pt: 2,
          borderTop: "1px solid",
          borderColor: "divider",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Typography variant="body2" color="text.secondary">
          Tổng số người nghỉ tuần này:
        </Typography>
        <Chip
          label={leaveScheduleData.reduce(
            (total, day) => total + day.employees.length,
            0
          )}
          color="primary"
          size="small"
        />
      </Box>
    </Card>
  );
}

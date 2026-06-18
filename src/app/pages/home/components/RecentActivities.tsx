// components/recent-activities.tsx
import { Box, Typography, Avatar, Chip } from "@mui/material";
import {
  CheckCircle,
  Schedule,
  PersonAdd,
  ExitToApp,
  EventBusy,
} from "@mui/icons-material";

interface Activity {
  id: number;
  type: "checkin" | "checkout" | "leave" | "new_employee" | "absent";
  employee: string;
  time: string;
  department: string;
  avatar?: string;
}

export default function RecentActivities() {
  const activities: Activity[] = [
    {
      id: 1,
      type: "checkin",
      employee: "Nguyễn Văn A",
      time: "08:15",
      department: "Kỹ thuật",
      avatar: "NA",
    },
    {
      id: 2,
      type: "checkin",
      employee: "Trần Thị B",
      time: "08:20",
      department: "Kinh doanh",
      avatar: "TB",
    },
    {
      id: 3,
      type: "leave",
      employee: "Lê Văn C",
      time: "08:30",
      department: "Nhân sự",
      avatar: "LC",
    },
    {
      id: 4,
      type: "checkout",
      employee: "Phạm Thị D",
      time: "17:45",
      department: "Kế toán",
      avatar: "PD",
    },
    {
      id: 5,
      type: "new_employee",
      employee: "Hoàng Văn E",
      time: "09:00",
      department: "Kỹ thuật",
      avatar: "HE",
    },
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "checkin":
        return <CheckCircle color="success" />;
      case "checkout":
        return <ExitToApp color="info" />;
      case "leave":
        return <EventBusy color="warning" />;
      case "new_employee":
        return <PersonAdd color="primary" />;
      case "absent":
        return <Schedule color="error" />;
      default:
        return <CheckCircle />;
    }
  };

  const getActivityText = (activity: Activity) => {
    switch (activity.type) {
      case "checkin":
        return `đã điểm danh vào lúc ${activity.time}`;
      case "checkout":
        return `đã kết thúc ca lúc ${activity.time}`;
      case "leave":
        return `nghỉ phép ngày hôm nay`;
      case "new_employee":
        return `gia nhập công ty`;
      case "absent":
        return `vắng mặt không phép`;
      default:
        return "";
    }
  };

  return (
    <Box sx={{ p: 2 }}>
      <Typography
        variant="h6"
        sx={{
          mb: 2,
          color: "primary.main",
          fontWeight: "bold",
          fontSize: "18px",
        }}
      >
        📋 Hoạt động gần đây
      </Typography>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {activities.map((activity) => (
          <Box
            key={activity.id}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2,
              p: 2,
              border: "1px solid #e0e0e0",
              borderRadius: 2,
              backgroundColor: "#fafafa",
            }}
          >
            {getActivityIcon(activity.type)}

            <Avatar sx={{ width: 40, height: 40, bgcolor: "primary.main" }}>
              {activity.avatar}
            </Avatar>

            <Box sx={{ flex: 1 }}>
              <Typography variant="subtitle2" fontWeight="bold">
                {activity.employee}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {getActivityText(activity)}
              </Typography>
            </Box>

            <Chip label={activity.department} size="small" variant="outlined" />
          </Box>
        ))}
      </Box>
    </Box>
  );
}

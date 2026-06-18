import GridViewIcon from "@mui/icons-material/GridView";
import GroupsIcon from "@mui/icons-material/Groups";
import ApartmentIcon from "@mui/icons-material/Apartment";
import BeachAccessIcon from "@mui/icons-material/BeachAccess";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import SettingsIcon from "@mui/icons-material/Settings";
import AssignmentIcon from "@mui/icons-material/Assignment";
import SummarizeIcon from "@mui/icons-material/Summarize";
import EditCalendarIcon from "@mui/icons-material/EditCalendar";
import ScheduleIcon from "@mui/icons-material/Schedule";
import RuleIcon from "@mui/icons-material/Rule";
import EventIcon from "@mui/icons-material/Event";
import PlaylistAddCheckIcon from "@mui/icons-material/PlaylistAddCheck";
import TableChartIcon from "@mui/icons-material/TableChart";
import HistoryIcon from "@mui/icons-material/History";
import NotificationsIcon from "@mui/icons-material/Notifications";
import PersonIcon from "@mui/icons-material/Person";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import LockIcon from "@mui/icons-material/Lock";
import LogoutIcon from "@mui/icons-material/Logout";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import type { MenuItem } from "./types";

export const adminMenu: MenuItem[] = [
  { text: "Trang chủ", icon: <GridViewIcon />, route: "/" },
  {
    text: "Nhân viên",
    icon: <GroupsIcon />,
    route: "/employees",
    requiredRole: ["Admin"],
  },
  {
    text: "Phòng ban",
    icon: <ApartmentIcon />,
    route: "/departments",
    requiredRole: ["Admin"],
  },
  { text: "Nghỉ phép", icon: <BeachAccessIcon />, route: "/leave-requests" },
  {
    text: "Chấm công",
    icon: <AccessTimeIcon />,
    route: "/attendance",
    hasSubmenu: true,
    requiredRole: ["Admin"],
    submenu: [
      {
        text: "Quy định giờ làm việc",
        route: "/attendance/work-time-rules",
        icon: <ScheduleIcon sx={{ fontSize: 18 }} />,
      },
      {
        text: "Quy định làm thêm giờ",
        route: "/attendance/overtime-rules",
        icon: <AccessTimeIcon sx={{ fontSize: 18 }} />,
      },
      {
        text: "Ca làm việc",
        route: "/attendance/shifts",
        icon: <ScheduleIcon sx={{ fontSize: 18 }} />,
      },
      {
        text: "Quy định đi muộn về sớm",
        route: "/attendance/late-early-rules",
        icon: <WarningAmberIcon sx={{ fontSize: 18 }} />,
      },
      {
        text: "Danh sách ngày lễ",
        route: "/attendance/holidays",
        icon: <EventIcon sx={{ fontSize: 18 }} />,
      },
      {
        text: "Phân ca làm việc",
        route: "/attendance/shift-assignment",
        icon: <PlaylistAddCheckIcon sx={{ fontSize: 18 }} />,
      },
      {
        text: "Dữ liệu chấm công",
        route: "/attendance/data",
        icon: <AssignmentIcon sx={{ fontSize: 18 }} />,
      },
      {
        text: "Phê duyệt chấm công",
        route: "/attendance/approval",
        icon: <RuleIcon sx={{ fontSize: 18 }} />,
      },
      {
        text: "Bảng chấm công chi tiết",
        route: "/attendance/history",
        icon: <TableChartIcon sx={{ fontSize: 18 }} />,
      },
      {
        text: "Bảng chấm công tổng hợp",
        route: "/attendance/summary-report",
        icon: <SummarizeIcon sx={{ fontSize: 18 }} />,
      },
    ],
  },
  {
    text: "Hệ thống",
    icon: <SettingsIcon />,
    route: "/system/general",
    // hasSubmenu: true,
    // requiredRole: ["Admin"],
    // submenu: [
    //   { text: "Cài đặt chung", route: "/system/general" },
    //   { text: "Phân quyền", route: "/system/permissions" },
    //   { text: "Backup & Restore", route: "/system/backup" },
    //   { text: "Nhật ký hệ thống", route: "/system/logs" },
    // ],
  },
];

export const employeeMenu: MenuItem[] = [
  {
    text: "Trang chủ",
    icon: <GridViewIcon />,
    route: "/employee/dashboard",
    hasSubmenu: true,
    submenu: [
      {
        text: "Tổng quan",
        route: "/employee/dashboard",
        icon: <GridViewIcon sx={{ fontSize: 18 }} />,
      },
      {
        text: "Chấm công hôm nay",
        route: "/employee/today-attendance",
        icon: <AccessTimeIcon sx={{ fontSize: 18 }} />,
      },
      {
        text: "Thông báo",
        route: "/employee/notifications",
        icon: <NotificationsIcon sx={{ fontSize: 18 }} />,
      },
    ],
  },
  {
    text: "Chấm công",
    icon: <AccessTimeIcon />,
    route: "/employee/attendance",
    hasSubmenu: true,
    submenu: [
      {
        text: "Check-in/Check-out",
        route: "/employee/checkin-checkout",
        icon: <PlaylistAddCheckIcon sx={{ fontSize: 18 }} />,
      },
      {
        text: "Lịch sử điểm danh",
        route: "/employee/attendance-history",
        icon: <HistoryIcon sx={{ fontSize: 18 }} />,
      },
      {
        text: "Báo quên chấm công",
        route: "/employee/missing-attendance",
        icon: <WarningAmberIcon sx={{ fontSize: 18 }} />,
      },
      {
        text: "Thống kê công",
        route: "/employee/attendance-summary",
        icon: <SummarizeIcon sx={{ fontSize: 18 }} />,
      },
    ],
  },
  {
    text: "Nghỉ phép",
    icon: <BeachAccessIcon />,
    route: "/employee/my-leave-requests",
    hasSubmenu: true,
    submenu: [
      {
        text: "Đăng ký nghỉ phép",
        route: "/employee/request-leave",
        icon: <EditCalendarIcon sx={{ fontSize: 18 }} />,
      },
      {
        text: "Đơn đã gửi",
        route: "/employee/my-leave-requests",
        icon: <AssignmentIcon sx={{ fontSize: 18 }} />,
      },
      {
        text: "Ngày phép còn lại",
        route: "/employee/leave-balance",
        icon: <BeachAccessIcon sx={{ fontSize: 18 }} />,
      },
    ],
  },
  {
    text: "Báo cáo",
    icon: <SummarizeIcon />,
    route: "/employee/reports",
    hasSubmenu: true,
    submenu: [
      {
        text: "Bảng công tháng",
        route: "/employee/monthly-timesheet",
        icon: <TableChartIcon sx={{ fontSize: 18 }} />,
      },
      // {
      //   text: "Lương tạm tính",
      //   route: "/employee/salary-estimate",
      //   icon: <AttachMoneyIcon sx={{ fontSize: 18 }} />,
      // },
      {
        text: "Giờ làm thêm",
        route: "/employee/overtime-summary",
        icon: <AccessTimeIcon sx={{ fontSize: 18 }} />,
      },
    ],
  },
  {
    text: "Cá nhân",
    icon: <PersonIcon />,
    route: "/employee/profile",
    hasSubmenu: true,
    submenu: [
      {
        text: "Thông tin cá nhân",
        route: "/employee/my-profile",
        icon: <PersonIcon sx={{ fontSize: 18 }} />,
      },
      {
        text: "Cập nhật ảnh",
        route: "/employee/update-avatar",
        icon: <PhotoCameraIcon sx={{ fontSize: 18 }} />,
      },
      {
        text: "Đổi mật khẩu",
        route: "/employee/change-password",
        icon: <LockIcon sx={{ fontSize: 18 }} />,
      },
      {
        text: "Đăng xuất",
        route: "/logout",
        icon: <LogoutIcon sx={{ fontSize: 18 }} />,
      },
    ],
  },
];

import DashboardPage from "../../page/employee/dashboard/DashboardPage";
import NotificationsPage from "../../page/employee/dashboard/notifications/NotificationsPage";
import TodayAttendancePage from "../../page/employee/dashboard/today-attendance/TodayAttendancePage";

export const DashboardRoutes = [
  {
    path: "/employee/dashboard",
    element: <DashboardPage />,
  },
  //   {
  //     path: "/employee/request-leave",
  //     element: <AttendanceHistoryPage />,
  //   },
  {
    path: "/employee/today-attendance",
    element: <TodayAttendancePage />,
  },
  {
    path: "/employee/notifications",
    element: <NotificationsPage />,
  },
];

import LeaveBalancePage from "../../page/employee/request-leave/leave-balance/LeaveBalancePage";
import MyLeaveRequestsPage from "../../page/employee/request-leave/my-leave-requests/MyLeaveRequestsPage";
import RequestLeavePage from "../../page/employee/request-leave/RequestLeavePage";

export const EmployeeRequestRoutes = [
  {
    path: "/employee/request-leave",
    element: <RequestLeavePage />,
  },
  //   {
  //     path: "/employee/request-leave",
  //     element: <AttendanceHistoryPage />,
  //   },
  {
    path: "/employee/my-leave-requests",
    element: <MyLeaveRequestsPage />,
  },
  {
    path: "/employee/leave-balance",
    element: <LeaveBalancePage />,
  },
];

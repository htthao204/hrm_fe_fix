import {
  BrowserRouter as Router,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import Layout from "../layouts/layout";
import LoginPage from "../page/login/LoginPage";
import { AttendanceRouters } from "./attendance-router";
import { DepartmentRouters } from "./department-router";
import { EmployeeRouters } from "./employee-router";
import { HolidayRouters } from "./holiday-route";
import { HomeRouters } from "./home-router";
import { LeaveRequestRouters } from "./leaveRequest-router";
import { PayrollRouters } from "./payroll-router";
import ProtectedRoute from "./protected-route";
import { SystemRouters } from "./system-router";
import { UserRouters } from "./user-router";
import { EmployeeAttendanceRoutes } from "./employee/attendance-router";
import { EmployeeRequestRoutes } from "./employee/leave-request-router";
import { ReportRoutes } from "./employee/report-router";
import { DashboardRoutes } from "./employee/dashboard-router";
import { PersonalInforRoutes } from "./employee/personal-infor-router";

const allRoutes = [
  ...HomeRouters,
  ...UserRouters,
  ...EmployeeRouters,
  ...AttendanceRouters,
  ...DepartmentRouters,
  ...LeaveRequestRouters,
  ...PersonalInforRoutes,
  ...EmployeeAttendanceRoutes,
  ...ReportRoutes,
  ...PayrollRouters,
  ...DashboardRoutes,
  ...EmployeeRequestRoutes,
  ...HolidayRouters,
  ...SystemRouters,
];

export default function AppRouter() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        {allRoutes.map((route) => (
          <Route
            key={route.path}
            path={route.path}
            element={
              <ProtectedRoute>
                <Layout>{route.element}</Layout>
              </ProtectedRoute>
            }
          />
        ))}

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout>{HomeRouters[0].element}</Layout>
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

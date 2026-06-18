import ApprovalPage from "../page/attendance/approval/ApprovalPage";
import AttendanceConfiguration from "../page/attendance/configuration/AttendanceConfiguration";
import AttendanceReports from "../page/attendance/report/AttendanceReports";
import AttendanceShiftData from "../page/attendance/shiftdata/AttendanceShiftData";
import AttendanceAlertPage from "../pages/attendance/alert-attendance/AttendanceAlertPage";

import AttendanceHistoryPage from "../pages/attendance/attendance-history/AttendanceHistoryPage";
import HolidayListPage from "../pages/attendance/holiday/HolidayListPage";
import LateEarlyPage from "../pages/attendance/late-early-rules/LateEarlyPage";
import OvertimeRulesPage from "../pages/attendance/overtime-rule/OvertimeRulesPage";
import AttendanceDataPage from "../pages/attendance/shift-assignment/AttendanceDataPage";
import ShiftAssignmentPage from "../pages/attendance/shift-assignment/ShiftAssignmentPage";
import ShiftPage from "../pages/attendance/shiftTime/ShiftPage";
import AttendanceSummaryPage from "../pages/attendance/summary/AttendanceSummaryPage";
import TimeAdjustmentPage from "../pages/attendance/timeadjustment/TimeAdjustment";
import WorkTimeRulesPage from "../pages/attendance/worktime-rule/WorkTimeRulesPage";

export const AttendanceRouters = [
  { path: "/attendance/shifts", element: <ShiftPage /> },
  { path: "/attendance/work-time-rules", element: <WorkTimeRulesPage /> },
  { path: "/attendance/overtime-rules", element: <OvertimeRulesPage /> },
  { path: "/attendance/holidays", element: <HolidayListPage /> },

  { path: "/attendance/late-early-rules", element: <LateEarlyPage /> },
  { path: "/attendance/adjustment-requests", element: <TimeAdjustmentPage /> },
  { path: "/attendance/alerts", element: <AttendanceAlertPage /> },
  { path: "/attendance/shift-assignment", element: <ShiftAssignmentPage /> },
  { path: "/attendance/history", element: <AttendanceHistoryPage /> },

  { path: "/attendance/summary-report", element: <AttendanceSummaryPage /> },

  { path: "/attendance/data", element: <AttendanceDataPage /> },
  { path: "/attendance/configuration", element: <AttendanceConfiguration /> },
  { path: "/attendance/approval", element: <ApprovalPage /> },
  { path: "/attendance/reports", element: <AttendanceReports /> },
];

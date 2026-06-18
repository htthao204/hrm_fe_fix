import MonthlyTimesheetPage from "../../page/employee/report/monthly-timesheet/MonthlyTimesheetPage";
import OvertimeSummaryPage from "../../page/employee/report/overtime-summary/OvertimeSummaryPage";
import SalaryEstimatePage from "../../page/employee/report/salary-estimate/SalaryEstimatePage";

export const ReportRoutes = [
  {
    path: "/employee/monthly-timesheet",
    element: <MonthlyTimesheetPage />,
  },

  {
    path: "/employee/salary-estimate",
    element: <SalaryEstimatePage />,
  },
  {
    path: "/employee/overtime-summary",
    element: <OvertimeSummaryPage />,
  },
];

import { Approval } from "@mui/icons-material";
import PayrollConfigurationPage from "../page/payroll/configuration/PayrollConfigurationPage";
import SalaryRuleConfiguration from "../pages/payroll/configuration/SalaryRuleConfiguration";
import PayrollPage from "../pages/payroll/Payroll";
import PayslipDetail from "../pages/payroll/payslip/Payslip";
import SalaryTable from "../pages/payroll/salary-table/SalaryTable";
import PayrollApprovalPage from "../page/payroll/approval/PayrollApprovalPage";
import PayrollProcessingPage from "../page/payroll/processing/PayrollProcessingPage";
import PayrollReportsPage from "../page/payroll/reports/PayrollReportsPage";

export const PayrollRouters = [
  {
    path: "/payrolls",
    element: <SalaryTable />,
  },
  {
    path: "/payrolls/configurations",
    element: <SalaryRuleConfiguration />,
  },
  {
    path: "/payrolls/configuration",
    element: <PayrollConfigurationPage />,
  },
  {
    path: "/payrolls/approval",
    element: <PayrollApprovalPage />,
  },
  {
    path: "/payrolls/data",
    element: <PayrollProcessingPage />,
  },
  {
    path: "/payrolls/reports",
    element: <PayrollReportsPage />,
  },
];

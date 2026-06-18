// src/routes/EmployeeAttendanceRoutes.tsx
import React from "react";
import AttendanceHistoryPage from "../../page/employee/attendance/history/AttendanceHistoryPage";
import MissingAttendancePage from "../../page/employee/attendance/missing/MissingAttendancePage";
import AttendanceSummaryPage from "../../page/employee/attendance/summary/AttendanceSummaryPage";
import CheckInCheckOutPage from "../../page/employee/attendance/checkin-checkout/CheckInCheckOutPage";
import FaceRecognitionCamera from "../../page/employee/attendance/face-recognition/FaceRecognitionCamera";
import FaceRegistrationPage from "../../page/employee/attendance/face-recognition/EmployeeFaceRegistrationPage";
import RealTimeRecognitionPage from "../../page/employee/attendance/checkin-checkout/RealTimeRecognitionPage";
import AdminFaceTrainingPage from "../../page/employee/attendance/training/AdminFaceTrainingPage";
import EmployeeFaceRegistrationPage from "../../page/employee/attendance/face-recognition/EmployeeFaceRegistrationPage";

export const EmployeeAttendanceRoutes = [
  {
    path: "/employee/checkin-checkout",
    element: <CheckInCheckOutPage />,
  },
  {
    path: "/employee/attendance-history",
    element: <AttendanceHistoryPage />,
  },
  {
    path: "/employee/missing-attendance",
    element: <MissingAttendancePage />,
  },
  {
    path: "/employee/attendance-summary",
    element: <AttendanceSummaryPage />,
  },
  {
    path: "/employee/face-recognition",
    element: <FaceRecognitionCamera />,
  },
  {
    path: "/face-training",
    element: <AdminFaceTrainingPage />,
  },
  {
    path: "/face-registration",
    element: <EmployeeFaceRegistrationPage />,
  },
  {
    path: "/real-time",
    element: <RealTimeRecognitionPage />,
  },
];

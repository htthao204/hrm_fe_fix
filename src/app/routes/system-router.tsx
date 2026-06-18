import BackupPage from "../page/system/BackupPage";
import GeneralSettingsPage from "../page/system/GeneralSettingsPage";
import PermissionsPage from "../page/system/PermissionsPage";
import SystemLogsPage from "../page/system/SystemLogsPage";

export const SystemRouters = [
  { path: "/system/general", element: <GeneralSettingsPage /> },
  { path: "/system/permissions", element: <PermissionsPage /> },
  { path: "/system/backup", element: <BackupPage /> },
  { path: "/system/logs", element: <SystemLogsPage /> },
];

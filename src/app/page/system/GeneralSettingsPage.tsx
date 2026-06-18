// src/pages/system/SystemSettingsPage.tsx
import React, { useState, useEffect } from "react";
import SystemToolbar from "./component/SystemToolbar";
import "./SystemPages.css";
import {
  Box,
  Alert,
  CircularProgress,
  TextField,
  Button,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Switch,
  FormControlLabel,
} from "@mui/material";
import { accountApi, type IAccountResponse } from "../../../api/accountApi";
import { roleApi, type Role } from "../../../api/roleApi";

// Interfaces
interface Backup {
  id: number;
  name: string;
  date: string;
  size: string;
  type: "auto" | "manual";
}

interface LogEntry {
  id: number;
  timestamp: string;
  level: "info" | "warning" | "error";
  module: string;
  message: string;
  user: string;
}

interface Permission {
  id: string;
  name: string;
}

const SystemSettingsPage: React.FC = () => {
  // State for active tab
  const [activeTab, setActiveTab] = useState<
    "general" | "accounts" | "roles" | "backup" | "logs"
  >("general");

  // Account Management State
  const [accounts, setAccounts] = useState<IAccountResponse[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState({
    accounts: false,
    roles: false,
  });
  const [error, setError] = useState<string | null>(null);

  // New Account Form
  const [newAccount, setNewAccount] = useState({
    username: "",
    password: "",
    roleId: 1,
    is_active: true,
  });

  // Role Management State
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [newRoleName, setNewRoleName] = useState("");
  const [availablePermissions] = useState<Permission[]>([
    { id: "users.read", name: "Xem người dùng" },
    { id: "users.write", name: "Quản lý người dùng" },
    { id: "system.settings", name: "Cài đặt hệ thống" },
    { id: "reports.view", name: "Xem báo cáo" },
    { id: "reports.export", name: "Xuất báo cáo" },
    { id: "profile.read", name: "Xem hồ sơ" },
    { id: "attendance.write", name: "Chấm công" },
  ]);

  // General Settings State
  const [settings, setSettings] = useState({
    companyName: "Công ty ABC",
    timezone: "Asia/Ho_Chi_Minh",
    language: "vi",
    dateFormat: "dd/MM/yyyy",
    autoLogout: 30,
    maxLoginAttempts: 5,
    enableNotifications: true,
    enableEmailAlerts: true,
  });

  // Backup State
  const [backups, setBackups] = useState<Backup[]>([
    {
      id: 1,
      name: "backup_20241118_full",
      date: "2024-11-18 10:00:00",
      size: "2.4 GB",
      type: "auto",
    },
    {
      id: 2,
      name: "backup_20241117_full",
      date: "2024-11-17 10:00:00",
      size: "2.3 GB",
      type: "auto",
    },
    {
      id: 3,
      name: "manual_backup_20241116",
      date: "2024-11-16 15:30:00",
      size: "2.4 GB",
      type: "manual",
    },
  ]);

  const [backupSettings, setBackupSettings] = useState({
    autoBackup: true,
    backupFrequency: "daily",
    backupTime: "02:00",
    keepBackups: 30,
    compressBackup: true,
  });

  // Logs State
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: 1,
      timestamp: "2024-11-18 10:30:15",
      level: "info",
      module: "Authentication",
      message: "User admin logged in successfully",
      user: "admin",
    },
    {
      id: 2,
      timestamp: "2024-11-18 10:25:30",
      level: "warning",
      module: "Database",
      message: "Slow query detected",
      user: "system",
    },
    {
      id: 3,
      timestamp: "2024-11-18 10:20:45",
      level: "error",
      module: "API",
      message: "Failed to connect to external service",
      user: "system",
    },
    {
      id: 4,
      timestamp: "2024-11-18 10:15:20",
      level: "info",
      module: "Backup",
      message: "Automatic backup completed successfully",
      user: "system",
    },
  ]);

  const [logFilters, setLogFilters] = useState({
    level: "all",
    module: "all",
    dateFrom: "",
    dateTo: "",
    search: "",
  });

  // Fetch accounts and roles
  useEffect(() => {
    if (activeTab === "accounts" || activeTab === "roles") {
      fetchAccounts();
      fetchRoles();
    }
  }, [activeTab]);

  useEffect(() => {
    if (roles.length > 0 && !selectedRole) {
      setSelectedRole(roles[0]);
    }
  }, [roles]);

  const fetchAccounts = async () => {
    try {
      setLoading((prev) => ({ ...prev, accounts: true }));
      setError(null);
      const response = await accountApi.getAll();
      if (response.data.success) {
        setAccounts(response.data.data || []);
      } else {
        setError(response.data.error || "Lỗi khi lấy danh sách accounts");
      }
    } catch (err: any) {
      setError(err.message || "Lỗi kết nối server");
      console.error("Lỗi khi fetch accounts:", err);
    } finally {
      setLoading((prev) => ({ ...prev, accounts: false }));
    }
  };

  const fetchRoles = async () => {
    try {
      setLoading((prev) => ({ ...prev, roles: true }));
      const response = await roleApi.getAll();
      if (response.data.success) {
        const roleData = response.data.data || [];
        setRoles(roleData);
      }
    } catch (err: any) {
      console.error("Lỗi khi fetch roles:", err);
    } finally {
      setLoading((prev) => ({ ...prev, roles: false }));
    }
  };

  // Handle update account role
  const handleUpdateAccountRole = async (
    accountId: number,
    newRoleId: number
  ) => {
    try {
      const response = await accountApi.updateRole(accountId, newRoleId);
      if (response.data.success) {
        // Update local state
        setAccounts((prev) =>
          prev.map((account) =>
            account.id === accountId
              ? {
                  ...account,
                  roleId: newRoleId,
                  role: response.data.data?.role,
                }
              : account
          )
        );
        alert("Cập nhật role thành công!");
      } else {
        alert(response.data.error || "Lỗi khi cập nhật role");
      }
    } catch (err: any) {
      alert(err.message || "Lỗi khi cập nhật role");
    }
  };

  // Handle update account status
  const handleUpdateAccountStatus = async (
    accountId: number,
    isActive: boolean
  ) => {
    try {
      const response = await accountApi.updateStatus(accountId, isActive);
      if (response.data.success) {
        setAccounts((prev) =>
          prev.map((account) =>
            account.id === accountId
              ? { ...account, is_active: isActive }
              : account
          )
        );
        alert("Cập nhật trạng thái thành công!");
      }
    } catch (err: any) {
      alert("Lỗi khi cập nhật trạng thái");
    }
  };

  // Handle delete account
  const handleDeleteAccount = async (accountId: number) => {
    if (!confirm("Bạn có chắc chắn muốn xóa tài khoản này?")) return;

    try {
      const response = await accountApi.delete(accountId);
      if (response.data.success) {
        setAccounts((prev) =>
          prev.filter((account) => account.id !== accountId)
        );
        alert("Xóa tài khoản thành công!");
      }
    } catch (err: any) {
      alert("Lỗi khi xóa tài khoản");
    }
  };

  // Handle create new account
  const handleCreateAccount = async () => {
    if (!newAccount.username || !newAccount.password) {
      alert("Vui lòng nhập username và password");
      return;
    }

    try {
      const response = await accountApi.create(newAccount);
      if (response.data.success) {
        alert("Tạo tài khoản thành công!");
        setNewAccount({
          username: "",
          password: "",
          roleId: 1,
          is_active: true,
        });
        fetchAccounts(); // Refresh list
      } else {
        alert(response.data.error || "Lỗi khi tạo tài khoản");
      }
    } catch (err: any) {
      alert(err.message || "Lỗi khi tạo tài khoản");
    }
  };

  // Role Management Handlers
  const togglePermission = (permissionId: string) => {
    if (!selectedRole) return;

    // Note: This is a frontend-only simulation
    // In real implementation, you would call API to update role permissions
    const updatedRoles = roles.map((role) => {
      if (role.id === selectedRole.id) {
        const currentPermissions = role.permissions || [];
        const hasPermission = currentPermissions.some(
          (p) => p.id === parseInt(permissionId) || p.code === permissionId
        );

        return {
          ...role,
          permissions: hasPermission
            ? currentPermissions.filter(
                (p) =>
                  p.id !== parseInt(permissionId) && p.code !== permissionId
              )
            : [
                ...currentPermissions,
                {
                  id: parseInt(permissionId),
                  code: permissionId,
                  name: permissionId,
                },
              ],
        };
      }
      return role;
    });

    setRoles(updatedRoles);
    setSelectedRole(updatedRoles.find((r) => r.id === selectedRole.id) || null);
  };

  const addNewRole = async () => {
    if (!newRoleName.trim()) {
      alert("Vui lòng nhập tên role");
      return;
    }

    try {
      const response = await roleApi.create({
        name: newRoleName,
        description: "Vai trò mới",
      });

      if (response.data.success) {
        alert("Tạo role thành công!");
        setNewRoleName("");
        fetchRoles(); // Refresh list
      }
    } catch (err: any) {
      alert(err.message || "Lỗi khi tạo role");
    }
  };

  const deleteRole = async (roleId: number) => {
    if (!confirm("Bạn có chắc chắn muốn xóa role này?")) return;

    try {
      const response = await roleApi.delete(roleId);
      if (response.data.success) {
        alert("Xóa role thành công!");
        fetchRoles(); // Refresh list
      }
    } catch (err: any) {
      alert(err.message || "Lỗi khi xóa role");
    }
  };

  // General Settings Handlers
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setSettings((prev) => ({
      ...prev,
      [name]:
        type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleSaveSettings = () => {
    console.log("Saving settings:", settings);
    alert("Cài đặt đã được lưu thành công!");
  };

  const handleResetSettings = () => {
    setSettings({
      companyName: "Công ty ABC",
      timezone: "Asia/Ho_Chi_Minh",
      language: "vi",
      dateFormat: "dd/MM/yyyy",
      autoLogout: 30,
      maxLoginAttempts: 5,
      enableNotifications: true,
      enableEmailAlerts: true,
    });
  };

  // Backup Handlers
  const handleBackupNow = () => {
    alert("Đang tạo bản sao lưu...");
  };

  const handleRestore = (backupId: number) => {
    const backup = backups.find((b) => b.id === backupId);
    if (
      confirm(`Bạn có chắc muốn khôi phục từ bản sao lưu "${backup?.name}"?`)
    ) {
      alert("Đang khôi phục dữ liệu...");
    }
  };

  const handleDownload = (backupId: number) => {
    const backup = backups.find((b) => b.id === backupId);
    alert(`Đang tải xuống: ${backup?.name}`);
  };

  const handleDeleteBackup = (backupId: number) => {
    setBackups(backups.filter((backup) => backup.id !== backupId));
  };

  // Logs Handlers
  const filteredLogs = logs.filter((log) => {
    if (logFilters.level !== "all" && log.level !== logFilters.level)
      return false;
    if (logFilters.module !== "all" && log.module !== logFilters.module)
      return false;
    if (
      logFilters.search &&
      !log.message.toLowerCase().includes(logFilters.search.toLowerCase())
    )
      return false;
    return true;
  });

  const getLevelColor = (level: string) => {
    switch (level) {
      case "error":
        return "#dc3545";
      case "warning":
        return "#ffc107";
      case "info":
        return "#28a745";
      default:
        return "#6c757d";
    }
  };

  const clearLogs = () => {
    if (confirm("Bạn có chắc muốn xóa tất cả nhật ký?")) {
      setLogs([]);
    }
  };

  const exportLogs = () => {
    alert("Đang xuất nhật ký...");
  };

  // Render Components
  const renderGeneralSettings = () => (
    <div className="system-settings-container">
      <div className="system-settings-card">
        <h3>Thông tin công ty</h3>
        <div className="system-settings-group">
          <div className="system-form-group">
            <label>Tên công ty</label>
            <input
              type="text"
              name="companyName"
              value={settings.companyName}
              onChange={handleInputChange}
              className="system-form-input"
            />
          </div>
        </div>
      </div>

      <div className="system-settings-card">
        <h3>Cài đặt ngôn ngữ & thời gian</h3>
        <div className="system-settings-grid">
          <div className="system-form-group">
            <label>Múi giờ</label>
            <select
              name="timezone"
              value={settings.timezone}
              onChange={handleInputChange}
              className="system-form-input"
            >
              <option value="Asia/Ho_Chi_Minh">GMT+7 (Việt Nam)</option>
              <option value="UTC">UTC</option>
              <option value="America/New_York">EST (New York)</option>
            </select>
          </div>

          <div className="system-form-group">
            <label>Ngôn ngữ</label>
            <select
              name="language"
              value={settings.language}
              onChange={handleInputChange}
              className="system-form-input"
            >
              <option value="vi">Tiếng Việt</option>
              <option value="en">English</option>
            </select>
          </div>

          <div className="system-form-group">
            <label>Định dạng ngày</label>
            <select
              name="dateFormat"
              value={settings.dateFormat}
              onChange={handleInputChange}
              className="system-form-input"
            >
              <option value="dd/MM/yyyy">dd/MM/yyyy</option>
              <option value="MM/dd/yyyy">MM/dd/yyyy</option>
              <option value="yyyy-MM-dd">yyyy-MM-dd</option>
            </select>
          </div>
        </div>
      </div>

      <div className="system-settings-card">
        <h3>Bảo mật</h3>
        <div className="system-settings-grid">
          <div className="system-form-group">
            <label>Tự động đăng xuất (phút)</label>
            <input
              type="number"
              name="autoLogout"
              value={settings.autoLogout}
              onChange={handleInputChange}
              className="system-form-input"
              min="5"
              max="120"
            />
          </div>

          <div className="system-form-group">
            <label>Số lần đăng nhập thất bại tối đa</label>
            <input
              type="number"
              name="maxLoginAttempts"
              value={settings.maxLoginAttempts}
              onChange={handleInputChange}
              className="system-form-input"
              min="3"
              max="10"
            />
          </div>
        </div>
      </div>

      <div className="system-settings-card">
        <h3>Thông báo</h3>
        <div className="system-settings-group">
          <div className="system-checkbox-group">
            <label className="system-checkbox-label">
              <input
                type="checkbox"
                name="enableNotifications"
                checked={settings.enableNotifications}
                onChange={handleInputChange}
              />
              <span className="system-checkmark"></span>
              Bật thông báo hệ thống
            </label>
          </div>

          <div className="system-checkbox-group">
            <label className="system-checkbox-label">
              <input
                type="checkbox"
                name="enableEmailAlerts"
                checked={settings.enableEmailAlerts}
                onChange={handleInputChange}
              />
              <span className="system-checkmark"></span>
              Bật cảnh báo qua email
            </label>
          </div>
        </div>
      </div>

      <div className="system-action-buttons">
        <button
          className="system-btn system-btn-primary"
          onClick={handleSaveSettings}
        >
          Lưu cài đặt
        </button>
        <button
          className="system-btn system-btn-outline"
          onClick={handleResetSettings}
        >
          Đặt lại
        </button>
      </div>
    </div>
  );

  const renderAccountsManagement = () => (
    <div className="system-accounts-container">
      <div className="system-accounts-header">
        <h3>Quản lý Tài khoản</h3>
        <div className="system-accounts-summary">
          <span className="system-summary-item">
            <strong>{accounts.length}</strong> tài khoản
          </span>
          <span className="system-summary-item">
            <strong>{accounts.filter((a) => a.is_active).length}</strong> đang
            hoạt động
          </span>
          <span className="system-summary-item">
            <strong>{accounts.filter((a) => !a.is_active).length}</strong> bị
            khóa
          </span>
        </div>
      </div>

      {error && (
        <Alert severity="error" className="system-error-alert">
          {error}
        </Alert>
      )}

      {/* Create New Account Form */}
      <div className="system-create-account-card">
        <h4>Tạo tài khoản mới</h4>
        <div className="system-form-grid">
          <TextField
            label="Username"
            value={newAccount.username}
            onChange={(e) =>
              setNewAccount({ ...newAccount, username: e.target.value })
            }
            size="small"
            fullWidth
          />
          <TextField
            label="Password"
            type="password"
            value={newAccount.password}
            onChange={(e) =>
              setNewAccount({ ...newAccount, password: e.target.value })
            }
            size="small"
            fullWidth
          />
          <FormControl size="small" fullWidth>
            <InputLabel>Role</InputLabel>
            <Select
              value={newAccount.roleId}
              label="Role"
              onChange={(e) =>
                setNewAccount({
                  ...newAccount,
                  roleId: e.target.value as number,
                })
              }
            >
              {roles.map((role) => (
                <MenuItem key={role.id} value={role.id}>
                  {role.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControlLabel
            control={
              <Switch
                checked={newAccount.is_active}
                onChange={(e) =>
                  setNewAccount({ ...newAccount, is_active: e.target.checked })
                }
              />
            }
            label="Kích hoạt"
          />
          <Button
            variant="contained"
            color="primary"
            onClick={handleCreateAccount}
            disabled={loading.accounts}
          >
            Tạo tài khoản
          </Button>
        </div>
      </div>

      {loading.accounts ? (
        <div className="system-loading">
          <CircularProgress />
          <p>Đang tải danh sách tài khoản...</p>
        </div>
      ) : (
        <div className="system-accounts-table-container">
          <div className="system-accounts-table">
            <div className="system-table-header">
              <div style={{ width: "60px" }}>ID</div>
              <div style={{ width: "150px" }}>Username</div>
              <div style={{ width: "120px" }}>Vai trò hiện tại</div>
              <div style={{ width: "120px" }}>Trạng thái</div>
              <div style={{ width: "150px" }}>Đăng nhập cuối</div>
              <div style={{ width: "200px" }}>Thay đổi Vai trò</div>
              <div style={{ width: "100px" }}>Hành động</div>
            </div>

            {accounts.map((account) => (
              <div key={account.id} className="system-table-row">
                <div style={{ width: "60px" }} className="system-account-id">
                  #{account.id}
                </div>

                <div
                  style={{ width: "150px" }}
                  className="system-account-username"
                >
                  <strong>{account.username}</strong>
                </div>

                <div style={{ width: "120px" }} className="system-account-role">
                  <span
                    className={`system-role-badge system-role-${account.roleId}`}
                  >
                    {account.role?.name || `Role ${account.roleId}`}
                  </span>
                </div>

                <div
                  style={{ width: "120px" }}
                  className="system-account-status"
                >
                  <label className="system-switch">
                    <input
                      type="checkbox"
                      checked={account.is_active}
                      onChange={(e) =>
                        handleUpdateAccountStatus(account.id, e.target.checked)
                      }
                    />
                    <span className="system-slider"></span>
                    <span className="system-status-text">
                      {account.is_active ? "Hoạt động" : "Khóa"}
                    </span>
                  </label>
                </div>

                <div
                  style={{ width: "150px" }}
                  className="system-account-lastlogin"
                >
                  {account.last_login
                    ? new Date(account.last_login).toLocaleDateString("vi-VN")
                    : "Chưa đăng nhập"}
                </div>

                <div
                  style={{ width: "200px" }}
                  className="system-account-role-change"
                >
                  <div className="system-role-select-wrapper">
                    <select
                      value={account.roleId}
                      onChange={(e) =>
                        handleUpdateAccountRole(
                          account.id,
                          parseInt(e.target.value)
                        )
                      }
                      className="system-role-select"
                    >
                      {roles.map((role) => (
                        <option key={role.id} value={role.id}>
                          {role.name}
                        </option>
                      ))}
                    </select>
                    <button
                      className="system-btn system-btn-primary system-btn-small"
                      onClick={() =>
                        handleUpdateAccountRole(account.id, account.roleId)
                      }
                    >
                      Cập nhật
                    </button>
                  </div>
                </div>

                <div
                  style={{ width: "100px" }}
                  className="system-account-actions"
                >
                  <button
                    className="system-btn system-btn-danger system-btn-small"
                    onClick={() => handleDeleteAccount(account.id)}
                    title="Xóa tài khoản"
                  >
                    🗑️
                  </button>
                  <button
                    className="system-btn system-btn-outline system-btn-small"
                    onClick={() => {
                      // View details or edit other info
                      alert(
                        `Chi tiết tài khoản: ${account.username}\nRole: ${
                          account.role?.name
                        }\nTrạng thái: ${
                          account.is_active ? "Hoạt động" : "Khóa"
                        }`
                      );
                    }}
                    title="Xem chi tiết"
                  >
                    👁️
                  </button>
                </div>
              </div>
            ))}
          </div>

          {accounts.length === 0 && (
            <div className="system-empty-state">
              <p>📭 Không có tài khoản nào trong hệ thống</p>
            </div>
          )}
        </div>
      )}

      <div className="system-accounts-actions">
        <Button
          variant="outlined"
          onClick={fetchAccounts}
          disabled={loading.accounts}
          startIcon={<span>⟳</span>}
        >
          {loading.accounts ? "Đang tải..." : "Làm mới"}
        </Button>

        <Button
          variant="outlined"
          onClick={() => {
            // Export accounts functionality
            alert("Xuất danh sách tài khoản");
          }}
          startIcon={<span>📤</span>}
        >
          Xuất Excel
        </Button>
      </div>
    </div>
  );

  const renderRolesManagement = () => (
    <div className="system-permissions-container">
      <div className="system-roles-sidebar">
        <h3>Vai trò</h3>
        <div className="system-roles-list">
          {roles.map((role) => (
            <div
              key={role.id}
              className={`system-role-item ${
                selectedRole?.id === role.id ? "system-role-active" : ""
              }`}
              onClick={() => setSelectedRole(role)}
            >
              <div className="system-role-info">
                <div className="system-role-name">{role.name}</div>
                <div className="system-role-description">
                  {role.description}
                </div>
              </div>
              {role.name !== "Admin" && (
                <button
                  className="system-delete-role-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteRole(role.id);
                  }}
                >
                  🗑️
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="system-add-role-section">
          <TextField
            label="Tên vai trò mới"
            value={newRoleName}
            onChange={(e) => setNewRoleName(e.target.value)}
            size="small"
            fullWidth
            margin="dense"
          />
          <Button
            variant="contained"
            color="primary"
            onClick={addNewRole}
            disabled={loading.roles}
            fullWidth
          >
            Thêm vai trò
          </Button>
        </div>
      </div>

      <div className="system-permissions-content">
        {selectedRole && (
          <>
            <h3>Quyền của vai trò: {selectedRole.name}</h3>
            <p className="system-role-description">
              {selectedRole.description}
            </p>

            <div className="system-permissions-list">
              {availablePermissions.map((permission) => {
                const hasPermission = selectedRole.permissions?.some(
                  (p) =>
                    p.code === permission.id || p.id === parseInt(permission.id)
                );
                return (
                  <div key={permission.id} className="system-permission-item">
                    <FormControlLabel
                      control={
                        <Switch
                          checked={!!hasPermission}
                          onChange={() => togglePermission(permission.id)}
                          color="primary"
                        />
                      }
                      label={permission.name}
                    />
                  </div>
                );
              })}
            </div>

            <div className="system-permissions-summary">
              <strong>{selectedRole.permissions?.length || 0}</strong> quyền
              được chọn
            </div>
          </>
        )}
      </div>
    </div>
  );

  const renderBackup = () => (
    <div className="system-backup-container">
      <div className="system-backup-actions-card">
        <h3>Hành động nhanh</h3>
        <div className="system-action-buttons-grid">
          <button
            className="system-btn system-btn-primary system-btn-large"
            onClick={handleBackupNow}
          >
            📦 Sao lưu ngay
          </button>
          <button className="system-btn system-btn-outline system-btn-large">
            ⚙️ Cài đặt tự động
          </button>
        </div>
      </div>

      <div className="system-backup-settings-card">
        <h3>Cài đặt sao lưu tự động</h3>
        <div className="system-settings-grid">
          <div className="system-form-group">
            <label className="system-checkbox-label">
              <input
                type="checkbox"
                checked={backupSettings.autoBackup}
                onChange={(e) =>
                  setBackupSettings((prev) => ({
                    ...prev,
                    autoBackup: e.target.checked,
                  }))
                }
              />
              <span className="system-checkmark"></span>
              Bật sao lưu tự động
            </label>
          </div>

          <div className="system-form-group">
            <label>Tần suất</label>
            <select
              value={backupSettings.backupFrequency}
              onChange={(e) =>
                setBackupSettings((prev) => ({
                  ...prev,
                  backupFrequency: e.target.value,
                }))
              }
              className="system-form-input"
            >
              <option value="daily">Hàng ngày</option>
              <option value="weekly">Hàng tuần</option>
              <option value="monthly">Hàng tháng</option>
            </select>
          </div>

          <div className="system-form-group">
            <label>Thời gian</label>
            <input
              type="time"
              value={backupSettings.backupTime}
              onChange={(e) =>
                setBackupSettings((prev) => ({
                  ...prev,
                  backupTime: e.target.value,
                }))
              }
              className="system-form-input"
            />
          </div>

          <div className="system-form-group">
            <label>Giữ lại (ngày)</label>
            <input
              type="number"
              value={backupSettings.keepBackups}
              onChange={(e) =>
                setBackupSettings((prev) => ({
                  ...prev,
                  keepBackups: parseInt(e.target.value),
                }))
              }
              className="system-form-input"
              min="1"
              max="365"
            />
          </div>
        </div>
      </div>

      <div className="system-backups-list-card">
        <h3>Bản sao lưu gần đây</h3>
        <div className="system-backups-table">
          <div className="system-table-header">
            <div>Tên file</div>
            <div>Ngày tạo</div>
            <div>Kích thước</div>
            <div>Loại</div>
            <div>Hành động</div>
          </div>
          {backups.map((backup) => (
            <div key={backup.id} className="system-table-row">
              <div className="system-backup-name">{backup.name}</div>
              <div className="system-backup-date">{backup.date}</div>
              <div className="system-backup-size">{backup.size}</div>
              <div
                className={`system-backup-type system-backup-${backup.type}`}
              >
                {backup.type === "auto" ? "Tự động" : "Thủ công"}
              </div>
              <div className="system-backup-actions">
                <button
                  className="system-btn system-btn-outline system-btn-small"
                  onClick={() => handleRestore(backup.id)}
                >
                  Khôi phục
                </button>
                <button
                  className="system-btn system-btn-outline system-btn-small"
                  onClick={() => handleDownload(backup.id)}
                >
                  Tải xuống
                </button>
                <button
                  className="system-btn system-btn-danger system-btn-small"
                  onClick={() => handleDeleteBackup(backup.id)}
                >
                  Xóa
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderLogs = () => (
    <div className="system-logs-container">
      <div className="system-logs-filters">
        <div className="system-filter-group">
          <label>Mức độ</label>
          <select
            value={logFilters.level}
            onChange={(e) =>
              setLogFilters((prev) => ({ ...prev, level: e.target.value }))
            }
            className="system-form-input"
          >
            <option value="all">Tất cả</option>
            <option value="info">Thông tin</option>
            <option value="warning">Cảnh báo</option>
            <option value="error">Lỗi</option>
          </select>
        </div>

        <div className="system-filter-group">
          <label>Module</label>
          <select
            value={logFilters.module}
            onChange={(e) =>
              setLogFilters((prev) => ({ ...prev, module: e.target.value }))
            }
            className="system-form-input"
          >
            <option value="all">Tất cả</option>
            <option value="Authentication">Xác thực</option>
            <option value="Database">Cơ sở dữ liệu</option>
            <option value="API">API</option>
            <option value="Backup">Sao lưu</option>
          </select>
        </div>

        <div className="system-filter-group">
          <label>Từ ngày</label>
          <input
            type="date"
            value={logFilters.dateFrom}
            onChange={(e) =>
              setLogFilters((prev) => ({ ...prev, dateFrom: e.target.value }))
            }
            className="system-form-input"
          />
        </div>

        <div className="system-filter-group">
          <label>Đến ngày</label>
          <input
            type="date"
            value={logFilters.dateTo}
            onChange={(e) =>
              setLogFilters((prev) => ({ ...prev, dateTo: e.target.value }))
            }
            className="system-form-input"
          />
        </div>

        <div className="system-filter-group">
          <label>Tìm kiếm</label>
          <input
            type="text"
            placeholder="Tìm trong nội dung..."
            value={logFilters.search}
            onChange={(e) =>
              setLogFilters((prev) => ({ ...prev, search: e.target.value }))
            }
            className="system-form-input"
          />
        </div>
      </div>

      <div className="system-logs-actions">
        <button className="system-btn system-btn-outline" onClick={exportLogs}>
          📤 Xuất nhật ký
        </button>
        <button className="system-btn system-btn-danger" onClick={clearLogs}>
          🗑️ Xóa tất cả
        </button>
      </div>

      <div className="system-logs-table-container">
        <div className="system-logs-table">
          <div className="system-table-header">
            <div style={{ width: "150px" }}>Thời gian</div>
            <div style={{ width: "100px" }}>Mức độ</div>
            <div style={{ width: "120px" }}>Module</div>
            <div style={{ width: "100px" }}>Người dùng</div>
            <div>Nội dung</div>
          </div>
          {filteredLogs.map((log) => (
            <div key={log.id} className="system-table-row">
              <div style={{ width: "150px" }} className="system-log-timestamp">
                {log.timestamp}
              </div>
              <div style={{ width: "100px" }}>
                <span
                  className="system-log-level-badge"
                  style={{ backgroundColor: getLevelColor(log.level) }}
                >
                  {log.level}
                </span>
              </div>
              <div style={{ width: "120px" }} className="system-log-module">
                {log.module}
              </div>
              <div style={{ width: "100px" }} className="system-log-user">
                {log.user}
              </div>
              <div className="system-log-message">{log.message}</div>
            </div>
          ))}
        </div>

        {filteredLogs.length === 0 && (
          <div className="system-no-logs">
            📝 Không có nhật ký nào phù hợp với bộ lọc
          </div>
        )}
      </div>

      <div className="system-logs-summary">
        Hiển thị <strong>{filteredLogs.length}</strong> trong tổng số{" "}
        <strong>{logs.length}</strong> bản ghi
      </div>
    </div>
  );

  return (
    <Box className="system-page">
      <SystemToolbar />

      {/* Tab Navigation */}
      <div className="system-tabs">
        <button
          className={`system-tab-button ${
            activeTab === "general" ? "system-tab-active" : ""
          }`}
          onClick={() => setActiveTab("general")}
        >
          ⚙️ Cài đặt chung
        </button>
        <button
          className={`system-tab-button ${
            activeTab === "accounts" ? "system-tab-active" : ""
          }`}
          onClick={() => setActiveTab("accounts")}
        >
          👥 Quản lý Tài khoản
        </button>
        <button
          className={`system-tab-button ${
            activeTab === "roles" ? "system-tab-active" : ""
          }`}
          onClick={() => setActiveTab("roles")}
        >
          🛡️ Quản lý Roles
        </button>
        <button
          className={`system-tab-button ${
            activeTab === "backup" ? "system-tab-active" : ""
          }`}
          onClick={() => setActiveTab("backup")}
        >
          💾 Sao lưu & Khôi phục
        </button>
        <button
          className={`system-tab-button ${
            activeTab === "logs" ? "system-tab-active" : ""
          }`}
          onClick={() => setActiveTab("logs")}
        >
          📝 Nhật ký hệ thống
        </button>
      </div>

      {/* Tab Content */}
      <div className="system-tab-content">
        {activeTab === "general" && renderGeneralSettings()}
        {activeTab === "accounts" && renderAccountsManagement()}
        {activeTab === "roles" && renderRolesManagement()}
        {activeTab === "backup" && renderBackup()}
        {activeTab === "logs" && renderLogs()}
      </div>
    </Box>
  );
};

export default SystemSettingsPage;

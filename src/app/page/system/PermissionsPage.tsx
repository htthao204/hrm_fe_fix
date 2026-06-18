// src/pages/system/PermissionsPage.tsx
import React, { useState } from "react";
import "./SystemPages.css";

interface Role {
  id: number;
  name: string;
  description: string;
  permissions: string[];
}

const PermissionsPage: React.FC = () => {
  const [roles, setRoles] = useState<Role[]>([
    {
      id: 1,
      name: "Admin",
      description: "Toàn quyền truy cập hệ thống",
      permissions: [
        "users.read",
        "users.write",
        "system.settings",
        "reports.view",
      ],
    },
    {
      id: 2,
      name: "Manager",
      description: "Quản lý nhân viên và báo cáo",
      permissions: ["users.read", "reports.view"],
    },
    {
      id: 3,
      name: "Employee",
      description: "Nhân viên thông thường",
      permissions: ["profile.read", "attendance.write"],
    },
  ]);

  const [selectedRole, setSelectedRole] = useState<Role | null>(roles[0]);
  const [newRoleName, setNewRoleName] = useState("");

  const availablePermissions = [
    { id: "users.read", name: "Xem người dùng" },
    { id: "users.write", name: "Quản lý người dùng" },
    { id: "system.settings", name: "Cài đặt hệ thống" },
    { id: "reports.view", name: "Xem báo cáo" },
    { id: "reports.export", name: "Xuất báo cáo" },
    { id: "profile.read", name: "Xem hồ sơ" },
    { id: "attendance.write", name: "Chấm công" },
  ];

  const togglePermission = (permissionId: string) => {
    if (!selectedRole) return;

    const updatedRoles = roles.map((role) => {
      if (role.id === selectedRole.id) {
        const hasPermission = role.permissions.includes(permissionId);
        return {
          ...role,
          permissions: hasPermission
            ? role.permissions.filter((p) => p !== permissionId)
            : [...role.permissions, permissionId],
        };
      }
      return role;
    });

    setRoles(updatedRoles);
    setSelectedRole(updatedRoles.find((r) => r.id === selectedRole.id) || null);
  };

  const addNewRole = () => {
    if (!newRoleName.trim()) return;

    const newRole: Role = {
      id: roles.length + 1,
      name: newRoleName,
      description: "Vai trò mới",
      permissions: [],
    };

    setRoles([...roles, newRole]);
    setNewRoleName("");
  };

  const deleteRole = (roleId: number) => {
    if (roles.length <= 1) {
      alert("Phải có ít nhất một vai trò trong hệ thống");
      return;
    }

    setRoles(roles.filter((role) => role.id !== roleId));
    if (selectedRole?.id === roleId) {
      setSelectedRole(roles[0]);
    }
  };

  return (
    <div className="system-page">
      <div className="page-header">
        <h1>🔐 Phân quyền</h1>
        <p>Quản lý vai trò và quyền truy cập hệ thống</p>
      </div>

      <div className="permissions-container">
        <div className="roles-sidebar">
          <h3>Vai trò</h3>
          <div className="roles-list">
            {roles.map((role) => (
              <div
                key={role.id}
                className={`role-item ${
                  selectedRole?.id === role.id ? "active" : ""
                }`}
                onClick={() => setSelectedRole(role)}
              >
                <div className="role-info">
                  <div className="role-name">{role.name}</div>
                  <div className="role-description">{role.description}</div>
                </div>
                {role.name !== "Admin" && (
                  <button
                    className="delete-role-btn"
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

          <div className="add-role-section">
            <input
              type="text"
              placeholder="Tên vai trò mới"
              value={newRoleName}
              onChange={(e) => setNewRoleName(e.target.value)}
              className="form-input"
            />
            <button className="btn primary" onClick={addNewRole}>
              Thêm vai trò
            </button>
          </div>
        </div>

        <div className="permissions-content">
          {selectedRole && (
            <>
              <h3>Quyền của vai trò: {selectedRole.name}</h3>
              <p className="role-description">{selectedRole.description}</p>

              <div className="permissions-list">
                {availablePermissions.map((permission) => (
                  <div key={permission.id} className="permission-item">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={selectedRole.permissions.includes(
                          permission.id
                        )}
                        onChange={() => togglePermission(permission.id)}
                      />
                      <span className="checkmark"></span>
                      {permission.name}
                    </label>
                  </div>
                ))}
              </div>

              <div className="permissions-summary">
                <strong>{selectedRole.permissions.length}</strong> quyền được
                chọn
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default PermissionsPage;

// src/pages/employee/MyProfilePage.tsx
import React, { useState, useEffect } from "react";
import { useAuth } from "../../../contexts/AuthContext";
import "./MyProfilePage.css";
import { employeeApi } from "../../../../api/employeeApi";

interface EmployeeProfile {
  id: number;
  employeeCode: string;
  fullName: string;
  email: string;
  phone: string;
  department: string;
  position: string;
  hireDate: string;
  status: string;
  maritalStatus: string;
  numberOfDependents: number;
  avatar?: string;
  privateInfo?: {
    dateOfBirth: string;
    gender: string;
    nationalId: string;
    address: string;
    emergencyContactName: string;
    emergencyContactPhone: string;
  };
  bankAccounts?: Array<{
    bankName: string;
    accountNumber: string;
    accountHolder: string;
    accountType: string;
    branch: string;
  }>;
}

const MyProfilePage: React.FC = () => {
  const { employee, user } = useAuth();
  const [profile, setProfile] = useState<EmployeeProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState<any>({});
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchEmployeeProfile();
  }, [employee?.id]);

  const fetchEmployeeProfile = async () => {
    if (!employee?.id) {
      setError("Không tìm thấy thông tin nhân viên");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Gọi API để lấy thông tin employee bằng ID
      const response = await employeeApi.getById(employee.id);

      console.log("API Response:", response.data);

      if (response.data && response.data.success) {
        const employeeData = response.data.data;

        // MAP ĐÚNG DỮ LIỆU TỪ API RESPONSE
        const profileData: EmployeeProfile = {
          id: employeeData.id,
          employeeCode: employeeData.employeeCode,
          fullName: employeeData.fullName,
          email: employeeData.email,
          phone: employeeData.phone,
          department:
            employeeData.employeeDepartment?.name || "Chưa có thông tin",
          position: employeeData.employeePosition?.name || "Chưa có thông tin",
          hireDate: employeeData.hireDate,
          status: employeeData.status,
          maritalStatus: employeeData.maritalStatus,
          numberOfDependents: employeeData.numberOfDependents || 0,
          avatar: employeeData.avatar,
          privateInfo: employeeData.privateInfo
            ? {
                dateOfBirth: employeeData.privateInfo.dateOfBirth,
                gender: employeeData.privateInfo.gender,
                nationalId: employeeData.privateInfo.nationalId,
                address: employeeData.privateInfo.address,
                emergencyContactName:
                  employeeData.privateInfo.emergencyContactName,
                emergencyContactPhone:
                  employeeData.privateInfo.emergencyContactPhone,
              }
            : undefined,
          bankAccounts: employeeData.bankAccounts || [],
        };

        setProfile(profileData);
        setFormData(profileData);
      } else {
        setError(
          response.data.errorCode || "Không thể tải thông tin nhân viên"
        );
      }
    } catch (error: any) {
      console.error("Error fetching employee profile:", error);
      setError(
        error.response?.data?.message || "Lỗi khi tải thông tin nhân viên"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev: any) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePrivateInfoChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev: any) => ({
      ...prev,
      privateInfo: {
        ...prev.privateInfo,
        [name]: value,
      },
    }));
  };

  const handleSave = async () => {
    if (!employee?.id) return;

    try {
      setLoading(true);

      // TODO: Gọi API update profile
      // const updateData = {
      //   fullName: formData.fullName,
      //   email: formData.email,
      //   phone: formData.phone,
      //   maritalStatus: formData.maritalStatus,
      //   numberOfDependents: formData.numberOfDependents,
      //   privateInfo: formData.privateInfo
      // };
      // await employeeApi.update(employee.id, updateData);

      // Tạm thời dùng mock
      await new Promise((resolve) => setTimeout(resolve, 1000));

      console.log("Saving profile:", formData);
      setProfile(formData);
      setEditing(false);
      alert("Cập nhật thông tin thành công!");
    } catch (error: any) {
      console.error("Error updating profile:", error);
      alert("Có lỗi xảy ra khi cập nhật thông tin!");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData(profile);
    setEditing(false);
  };

  if (loading && !profile) {
    return (
      <div className="profile-page">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Đang tải thông tin...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="page-header">
        <h1>Thông tin cá nhân</h1>
        <p>Quản lý thông tin cá nhân của bạn</p>
      </div>

      {error && (
        <div className="error-alert">
          <span>{error}</span>
          <button onClick={fetchEmployeeProfile}>Thử lại</button>
        </div>
      )}

      {profile && (
        <div className="profile-content">
          <div className="profile-card">
            <div className="card-header">
              <h2>Thông tin cơ bản</h2>
              <div className="header-actions">
                {!editing && (
                  <button
                    className="btn primary"
                    onClick={() => setEditing(true)}
                  >
                    Chỉnh sửa
                  </button>
                )}
                <button className="btn outline" onClick={fetchEmployeeProfile}>
                  🔄
                </button>
              </div>
            </div>

            <div className="profile-info">
              <div className="avatar-section">
                <div className="avatar">
                  {profile?.avatar ? (
                    <img src={profile.avatar} alt="Avatar" />
                  ) : (
                    <div className="avatar-placeholder">👤</div>
                  )}
                </div>
                <p className="employee-code">{profile?.employeeCode}</p>
                <p className={`status-badge ${profile.status}`}>
                  {profile.status === "active"
                    ? "Đang làm việc"
                    : "Không hoạt động"}
                </p>
              </div>

              <div className="info-grid">
                <div className="info-group">
                  <label>Họ và tên</label>
                  {editing ? (
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName || ""}
                      onChange={handleInputChange}
                      className="profile-form-input"
                    />
                  ) : (
                    <div className="info-value">{profile?.fullName}</div>
                  )}
                </div>

                <div className="info-group">
                  <label>Email</label>
                  {editing ? (
                    <input
                      type="email"
                      name="email"
                      value={formData.email || ""}
                      onChange={handleInputChange}
                      className="profile-form-input"
                    />
                  ) : (
                    <div className="info-value">{profile?.email}</div>
                  )}
                </div>

                <div className="info-group">
                  <label>Số điện thoại</label>
                  {editing ? (
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone || ""}
                      onChange={handleInputChange}
                      className="profile-form-input"
                    />
                  ) : (
                    <div className="info-value">{profile?.phone}</div>
                  )}
                </div>

                <div className="info-group">
                  <label>Phòng ban</label>
                  <div className="info-value">{profile?.department}</div>
                </div>

                <div className="info-group">
                  <label>Chức vụ</label>
                  <div className="info-value">{profile?.position}</div>
                </div>

                <div className="info-group">
                  <label>Ngày vào làm</label>
                  <div className="info-value">
                    {new Date(profile?.hireDate || "").toLocaleDateString(
                      "vi-VN"
                    )}
                  </div>
                </div>

                <div className="info-group">
                  <label>Tình trạng hôn nhân</label>
                  {editing ? (
                    <select
                      name="maritalStatus"
                      value={formData.maritalStatus || ""}
                      onChange={handleInputChange}
                      className="profile-form-input"
                    >
                      <option value="SINGLE">Độc thân</option>
                      <option value="MARRIED">Đã kết hôn</option>
                      <option value="DIVORCED">Ly dị</option>
                      <option value="WIDOWED">Góa</option>
                    </select>
                  ) : (
                    <div className="info-value">
                      {profile?.maritalStatus === "SINGLE" && "Độc thân"}
                      {profile?.maritalStatus === "MARRIED" && "Đã kết hôn"}
                      {profile?.maritalStatus === "DIVORCED" && "Ly dị"}
                      {profile?.maritalStatus === "WIDOWED" && "Góa"}
                    </div>
                  )}
                </div>

                <div className="info-group">
                  <label>Số người phụ thuộc</label>
                  {editing ? (
                    <input
                      type="number"
                      name="numberOfDependents"
                      value={formData.numberOfDependents || 0}
                      onChange={handleInputChange}
                      className="profile-form-input"
                      min="0"
                    />
                  ) : (
                    <div className="info-value">
                      {profile?.numberOfDependents}
                    </div>
                  )}
                </div>
              </div>

              {/* Thông tin riêng tư */}
              {profile.privateInfo && (
                <div className="private-info-section">
                  <h3>Thông tin riêng tư</h3>
                  <div className="info-grid">
                    <div className="info-group">
                      <label>Ngày sinh</label>
                      {editing ? (
                        <input
                          type="date"
                          name="dateOfBirth"
                          value={formData.privateInfo?.dateOfBirth || ""}
                          onChange={handlePrivateInfoChange}
                          className="profile-form-input"
                        />
                      ) : (
                        <div className="info-value">
                          {profile.privateInfo.dateOfBirth
                            ? new Date(
                                profile.privateInfo.dateOfBirth
                              ).toLocaleDateString("vi-VN")
                            : "Chưa có thông tin"}
                        </div>
                      )}
                    </div>

                    <div className="info-group">
                      <label>Giới tính</label>
                      {editing ? (
                        <select
                          name="gender"
                          value={formData.privateInfo?.gender || ""}
                          onChange={handlePrivateInfoChange}
                          className="profile-form-input"
                        >
                          <option value="Male">Nam</option>
                          <option value="Female">Nữ</option>
                          <option value="Other">Khác</option>
                        </select>
                      ) : (
                        <div className="info-value">
                          {profile.privateInfo.gender === "Male" && "Nam"}
                          {profile.privateInfo.gender === "Female" && "Nữ"}
                          {profile.privateInfo.gender === "Other" && "Khác"}
                        </div>
                      )}
                    </div>

                    <div className="info-group">
                      <label>CMND/CCCD</label>
                      {editing ? (
                        <input
                          type="text"
                          name="nationalId"
                          value={formData.privateInfo?.nationalId || ""}
                          onChange={handlePrivateInfoChange}
                          className="profile-form-input"
                        />
                      ) : (
                        <div className="info-value">
                          {profile.privateInfo.nationalId}
                        </div>
                      )}
                    </div>

                    <div className="info-group full-width">
                      <label>Địa chỉ</label>
                      {editing ? (
                        <textarea
                          name="address"
                          value={formData.privateInfo?.address || ""}
                          onChange={handlePrivateInfoChange}
                          className="profile-form-input"
                          rows={3}
                        />
                      ) : (
                        <div className="info-value">
                          {profile.privateInfo.address}
                        </div>
                      )}
                    </div>

                    <div className="info-group">
                      <label>Người liên hệ khẩn cấp</label>
                      {editing ? (
                        <input
                          type="text"
                          name="emergencyContactName"
                          value={
                            formData.privateInfo?.emergencyContactName || ""
                          }
                          onChange={handlePrivateInfoChange}
                          className="profile-form-input"
                        />
                      ) : (
                        <div className="info-value">
                          {profile.privateInfo.emergencyContactName}
                        </div>
                      )}
                    </div>

                    <div className="info-group">
                      <label>SĐT liên hệ khẩn cấp</label>
                      {editing ? (
                        <input
                          type="tel"
                          name="emergencyContactPhone"
                          value={
                            formData.privateInfo?.emergencyContactPhone || ""
                          }
                          onChange={handlePrivateInfoChange}
                          className="profile-form-input"
                        />
                      ) : (
                        <div className="info-value">
                          {profile.privateInfo.emergencyContactPhone}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Tài khoản ngân hàng */}
              {profile.bankAccounts && profile.bankAccounts.length > 0 && (
                <div className="bank-accounts-section">
                  <h3>Tài khoản ngân hàng</h3>
                  <div className="bank-accounts-list">
                    {profile.bankAccounts.map((account, index) => (
                      <div key={index} className="bank-account-card">
                        <div className="bank-info">
                          <div className="bank-name">{account.bankName}</div>
                          <div className="account-number">
                            {account.accountNumber}
                          </div>
                          <div className="account-holder">
                            {account.accountHolder}
                          </div>
                          <div className="account-type">
                            {account.accountType}
                          </div>
                          <div className="branch">{account.branch}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {editing && (
                <div className="action-buttons">
                  <button
                    className="btn primary"
                    onClick={handleSave}
                    disabled={loading}
                  >
                    {loading ? "Đang lưu..." : "Lưu thay đổi"}
                  </button>
                  <button
                    className="btn outline"
                    onClick={handleCancel}
                    disabled={loading}
                  >
                    Hủy
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyProfilePage;

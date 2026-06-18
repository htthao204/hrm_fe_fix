import React, { useState, useEffect } from "react";
import AddModal from "../../../components/modal-add";
import { employeeApi } from "../../../../api/employeeApi";
import { uploadToCloudinary } from "../../../utils/uploadToCloudinary";
import { departmentApi } from "../../../../api/departmentApi";
import { countryApi } from "../../../../api/countryApi";
import positionApi from "../../../../api/positionApi";
import "./EmployeeAddModal.css"; // CSS file mới
import { Button } from "@mui/material";

type EmployeeAddModalProps = {
  open: boolean;
  setOpen: (open: boolean) => void;
  onReload?: () => void;
  workInfoOnly?: boolean;
};

interface Dependent {
  fullName: string;
  relationship: "SPOUSE" | "CHILD" | "PARENT" | "OTHER";
  dateOfBirth: string;
  nationalId: string;
  taxRegistration: boolean;
  isActive: boolean;
  effectiveDate: string;
  endDate?: string;
}

interface BankAccount {
  bankName: string;
  bankCode: string;
  accountNumber: string;
  accountHolder: string;
  accountType: "savings" | "checking" | "current";
  isPrimary: boolean;
  branch: string;
}

export default function EmployeeAddModal({
  open,
  setOpen,
  onReload,
  workInfoOnly = false,
}: EmployeeAddModalProps) {
  const [departments, setDepartments] = useState<any[]>([]);
  const [positions, setPositions] = useState<any[]>([]);
  const [countries, setCountries] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string>("");
  const [loadingData, setLoadingData] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    departmentId: "",
    positionId: "",
    hireDate: "",
    status: "active" as "active" | "inactive" | "suspended" | "terminated",
    maritalStatus: "SINGLE" as "SINGLE" | "MARRIED" | "DIVORCED" | "WIDOWED",
    numberOfDependents: 0,
    dateOfBirth: "",
    gender: "Male" as "Male" | "Female" | "Other",
    nationalId: "",
    emailPrivate: "",
    phonePrivate: "",
    countryId: "",
    address: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    avatar: "",
  });

  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([
    {
      bankName: "",
      bankCode: "",
      accountNumber: "",
      accountHolder: "",
      accountType: "savings",
      isPrimary: true,
      branch: "",
    },
  ]);

  const [dependents, setDependents] = useState<Dependent[]>([
    {
      fullName: "",
      relationship: "CHILD",
      dateOfBirth: "",
      nationalId: "",
      taxRegistration: false,
      isActive: true,
      effectiveDate: new Date().toISOString().split("T")[0],
      endDate: "",
    },
  ]);

  useEffect(() => {
    if (open) {
      fetchDropdownData();
    }
  }, [open]);

  useEffect(() => {
    if (!open) {
      resetForm();
    }
  }, [open]);

  const resetForm = () => {
    setFormData({
      fullName: "",
      email: "",
      phone: "",
      departmentId: "",
      positionId: "",
      hireDate: "",
      status: "active",
      maritalStatus: "SINGLE",
      numberOfDependents: 0,
      dateOfBirth: "",
      gender: "Male",
      nationalId: "",
      emailPrivate: "",
      phonePrivate: "",
      countryId: "",
      address: "",
      emergencyContactName: "",
      emergencyContactPhone: "",
      avatar: "",
    });
    setBankAccounts([
      {
        bankName: "",
        bankCode: "",
        accountNumber: "",
        accountHolder: "",
        accountType: "savings",
        isPrimary: true,
        branch: "",
      },
    ]);
    setDependents([
      {
        fullName: "",
        relationship: "CHILD",
        dateOfBirth: "",
        nationalId: "",
        taxRegistration: false,
        isActive: true,
        effectiveDate: new Date().toISOString().split("T")[0],
        endDate: "",
      },
    ]);
    setAvatarPreview("");
    setUploading(false);
  };

  const fetchDropdownData = async () => {
    setLoadingData(true);
    try {
      const [deptResponse, countryResponse, positionsResponse] =
        await Promise.all([
          departmentApi.getAll(),
          countryApi.getAllWithoutPagination(),
          positionApi.getAllWithoutPagination(),
        ]);

      setDepartments(deptResponse.data.data || []);
      setCountries(countryResponse.data.data || []);
      setPositions(positionsResponse.data.data || []);
    } catch (error) {
      console.error("Lỗi khi fetch dropdown data:", error);
      alert("Có lỗi khi tải dữ liệu danh mục");
    } finally {
      setLoadingData(false);
    }
  };

  const handleDateChange = (field: string, value: string) => {
    if (value) {
      const date = new Date(value);
      const formattedDate = date.toISOString().split("T")[0];
      setFormData((prev) => ({
        ...prev,
        [field]: formattedDate,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [field]: "",
      }));
    }
  };

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Vui lòng chọn file ảnh");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Kích thước ảnh không được vượt quá 5MB");
      return;
    }

    setUploading(true);
    try {
      const previewUrl = URL.createObjectURL(file);
      setAvatarPreview(previewUrl);
      const imageUrl = await uploadToCloudinary(file);
      setFormData((prev) => ({ ...prev, avatar: imageUrl }));
      alert("Upload ảnh thành công!");
    } catch (error: any) {
      console.error("Lỗi upload:", error);
      alert("Upload thất bại: " + error.message);
      setAvatarPreview("");
      setFormData((prev) => ({ ...prev, avatar: "" }));
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveAvatar = () => {
    setAvatarPreview("");
    setFormData((prev) => ({ ...prev, avatar: "" }));
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleBankAccountChange = (
    index: number,
    field: string,
    value: any
  ) => {
    const updatedAccounts = [...bankAccounts];
    updatedAccounts[index] = { ...updatedAccounts[index], [field]: value };

    if (field === "isPrimary" && value === true) {
      updatedAccounts.forEach((acc, i) => {
        if (i !== index) acc.isPrimary = false;
      });
    }

    setBankAccounts(updatedAccounts);
  };

  const handleDependentChange = (index: number, field: string, value: any) => {
    const updatedDependents = [...dependents];
    updatedDependents[index] = { ...updatedDependents[index], [field]: value };
    setDependents(updatedDependents);
  };

  const addBankAccount = () => {
    setBankAccounts([
      ...bankAccounts,
      {
        bankName: "",
        bankCode: "",
        accountNumber: "",
        accountHolder: "",
        accountType: "savings",
        isPrimary: false,
        branch: "",
      },
    ]);
  };

  const removeBankAccount = (index: number) => {
    if (bankAccounts.length > 1) {
      const updatedAccounts = bankAccounts.filter((_, i) => i !== index);
      if (bankAccounts[index].isPrimary && updatedAccounts.length > 0) {
        updatedAccounts[0].isPrimary = true;
      }
      setBankAccounts(updatedAccounts);
    }
  };

  const addDependent = () => {
    setDependents([
      ...dependents,
      {
        fullName: "",
        relationship: "CHILD",
        dateOfBirth: "",
        nationalId: "",
        taxRegistration: false,
        isActive: true,
        effectiveDate: new Date().toISOString().split("T")[0],
        endDate: "",
      },
    ]);
  };

  const removeDependent = (index: number) => {
    if (dependents.length > 1) {
      setDependents(dependents.filter((_, i) => i !== index));
    }
  };

  const handleSave = async () => {
    try {
      if (!formData.fullName.trim()) {
        alert("Vui lòng nhập họ và tên");
        return;
      }
      if (!formData.email.trim()) {
        alert("Vui lòng nhập email");
        return;
      }
      if (!formData.departmentId) {
        alert("Vui lòng chọn phòng ban");
        return;
      }
      if (!formData.positionId) {
        alert("Vui lòng chọn chức vụ");
        return;
      }

      const employeePayload = {
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        avatar: formData.avatar,
        departmentId: parseInt(formData.departmentId),
        positionId: parseInt(formData.positionId),
        hireDate: formData.hireDate,
        status: formData.status,
        maritalStatus: formData.maritalStatus,
        numberOfDependents: formData.numberOfDependents,
        privateInfo: {
          dateOfBirth: formData.dateOfBirth,
          gender: formData.gender,
          nationalId: formData.nationalId,
          emailPrivate: formData.emailPrivate,
          phonePrivate: formData.phonePrivate,
          countryId: formData.countryId
            ? parseInt(formData.countryId)
            : undefined,
          address: formData.address,
          emergencyContactName: formData.emergencyContactName,
          emergencyContactPhone: formData.emergencyContactPhone,
        },
        bankAccounts: bankAccounts
          .filter((acc) => acc.accountNumber && acc.bankName)
          .map((acc) => ({
            bankName: acc.bankName,
            bankCode: acc.bankCode,
            accountNumber: acc.accountNumber,
            accountHolder: acc.accountHolder,
            accountType: acc.accountType,
            isPrimary: acc.isPrimary,
            branch: acc.branch,
          })),
        dependents: dependents
          .filter((dep) => dep.fullName)
          .map((dep) => ({
            fullName: dep.fullName,
            relationship: dep.relationship,
            dateOfBirth: dep.dateOfBirth,
            nationalId: dep.nationalId,
            taxRegistration: dep.taxRegistration,
            isActive: dep.isActive,
            effectiveDate: dep.effectiveDate,
            endDate: dep.endDate || undefined,
          })),
      };

      const response = await employeeApi.create(employeePayload);
      if (response.data.success) {
        alert("Thêm nhân viên thành công!");
        setOpen(false);
        onReload?.();
        resetForm();
      } else {
        alert(`Lỗi: ${response.data.message}`);
      }
    } catch (error: any) {
      console.error("Lỗi khi thêm nhân viên:", error);
      alert(`Có lỗi xảy ra: ${error.response?.data?.message || error.message}`);
    }
  };

  return (
    <AddModal
      open={open}
      title="Thêm nhân viên mới"
      onClose={() => setOpen(false)}
      onSubmit={handleSave}
      submitLabel="Lưu"
      cancelLabel="Hủy"
      maxWidth="lg"
    >
      {/* Thông tin cơ bản */}
      <div className="section">
        <h3 className="section-title">Thông tin cơ bản</h3>
        <div className="form-grid">
          <div className="add-form-group">
            <label className="add-form-label">Họ và tên *</label>
            <input
              type="text"
              className="form-input"
              placeholder="Nhập họ và tên"
              value={formData.fullName}
              onChange={(e) => handleInputChange("fullName", e.target.value)}
              required
            />
          </div>
          <div className="add-form-group">
            <label className="add-form-label">Email công việc *</label>
            <input
              type="email"
              className="form-input"
              placeholder="Nhập email công việc"
              value={formData.email}
              onChange={(e) => handleInputChange("email", e.target.value)}
              required
            />
          </div>
          <div className="add-form-group">
            <label className="add-form-label">Số điện thoại công việc</label>
            <input
              type="tel"
              className="form-input"
              placeholder="Nhập số điện thoại"
              value={formData.phone}
              onChange={(e) => handleInputChange("phone", e.target.value)}
            />
          </div>
          <div className="add-form-group">
            <label className="add-form-label">Ngày vào làm *</label>
            <div className="date-input-container">
              <input
                type="date"
                className="form-input date-input"
                value={formData.hireDate}
                onChange={(e) => handleDateChange("hireDate", e.target.value)}
                required
              />
            </div>
          </div>
          <div className="add-form-group">
            <label className="add-form-label">Trạng thái</label>
            <select
              className="add-form-select"
              value={formData.status}
              onChange={(e) => handleInputChange("status", e.target.value)}
            >
              <option value="active">Đang làm việc</option>
              <option value="inactive">Ngừng làm việc</option>
              <option value="suspended">Tạm ngừng</option>
              <option value="terminated">Đã nghỉ</option>
            </select>
          </div>
        </div>
      </div>

      {/* Thông tin công việc */}
      <div className="section">
        <h3 className="section-title">Thông tin công việc</h3>
        <div className="form-grid">
          <div className="add-form-group">
            <label className="add-form-label">Phòng ban *</label>
            <select
              className="add-form-select"
              value={formData.departmentId}
              onChange={(e) =>
                handleInputChange("departmentId", e.target.value)
              }
              required
              disabled={loadingData}
            >
              <option value="">Chọn phòng ban</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
            {loadingData && (
              <div className="loading-text">Đang tải dữ liệu...</div>
            )}
          </div>
          <div className="add-form-group">
            <label className="add-form-label">Chức vụ *</label>
            <select
              className="add-form-select"
              value={formData.positionId}
              onChange={(e) => handleInputChange("positionId", e.target.value)}
              required
            >
              <option value="">Chọn chức vụ</option>
              {positions.map((pos) => (
                <option key={pos.id} value={pos.id}>
                  {pos.name}
                </option>
              ))}
            </select>
          </div>
          <div className="add-form-group">
            <label className="add-form-label">Tình trạng hôn nhân</label>
            <select
              className="add-form-select"
              value={formData.maritalStatus}
              onChange={(e) =>
                handleInputChange("maritalStatus", e.target.value)
              }
            >
              <option value="SINGLE">Độc thân</option>
              <option value="MARRIED">Đã kết hôn</option>
              <option value="DIVORCED">Ly dị</option>
              <option value="WIDOWED">Góa</option>
            </select>
          </div>
          <div className="add-form-group">
            <label className="add-form-label">Số người phụ thuộc</label>
            <input
              type="number"
              className="form-input"
              min="0"
              value={formData.numberOfDependents}
              onChange={(e) =>
                handleInputChange(
                  "numberOfDependents",
                  parseInt(e.target.value) || 0
                )
              }
            />
          </div>
        </div>
      </div>

      {/* Thông tin cá nhân */}
      <div className="section">
        <h3 className="section-title">Thông tin cá nhân</h3>
        <div className="form-grid">
          <div className="add-form-group">
            <label className="add-form-label">Ngày sinh</label>
            <div className="date-input-container">
              <input
                type="date"
                className="form-input date-input"
                value={formData.dateOfBirth}
                onChange={(e) =>
                  handleDateChange("dateOfBirth", e.target.value)
                }
              />
            </div>
          </div>
          <div className="add-form-group">
            <label className="add-form-label">Giới tính</label>
            <div className="radio-group">
              <label className="radio-label">
                <input
                  type="radio"
                  name="gender"
                  value="Male"
                  checked={formData.gender === "Male"}
                  onChange={(e) => handleInputChange("gender", e.target.value)}
                />
                <span className="radio-text">Nam</span>
              </label>
              <label className="radio-label">
                <input
                  type="radio"
                  name="gender"
                  value="Female"
                  checked={formData.gender === "Female"}
                  onChange={(e) => handleInputChange("gender", e.target.value)}
                />
                <span className="radio-text">Nữ</span>
              </label>
              <label className="radio-label">
                <input
                  type="radio"
                  name="gender"
                  value="Other"
                  checked={formData.gender === "Other"}
                  onChange={(e) => handleInputChange("gender", e.target.value)}
                />
                <span className="radio-text">Khác</span>
              </label>
            </div>
          </div>
          <div className="add-form-group">
            <label className="add-form-label">CMND/CCCD</label>
            <input
              type="text"
              className="form-input"
              placeholder="Nhập số CMND/CCCD"
              value={formData.nationalId}
              onChange={(e) => handleInputChange("nationalId", e.target.value)}
            />
          </div>
          <div className="add-form-group">
            <label className="add-form-label">Quốc tịch</label>
            <select
              className="add-form-select"
              value={formData.countryId}
              onChange={(e) => handleInputChange("countryId", e.target.value)}
              disabled={loadingData}
            >
              <option value="">Chọn quốc tịch</option>
              {countries.map((country) => (
                <option key={country.id} value={country.id}>
                  {country.name}
                </option>
              ))}
            </select>
          </div>
          <div className="add-form-group">
            <label className="add-form-label">Email cá nhân</label>
            <input
              type="email"
              className="form-input"
              placeholder="Nhập email cá nhân"
              value={formData.emailPrivate}
              onChange={(e) =>
                handleInputChange("emailPrivate", e.target.value)
              }
            />
          </div>
          <div className="add-form-group">
            <label className="add-form-label">Số điện thoại cá nhân</label>
            <input
              type="tel"
              className="form-input"
              placeholder="Nhập số điện thoại cá nhân"
              value={formData.phonePrivate}
              onChange={(e) =>
                handleInputChange("phonePrivate", e.target.value)
              }
            />
          </div>
          <div className="add-form-group full-width">
            <label className="add-form-label">Địa chỉ</label>
            <input
              type="text"
              className="form-input"
              placeholder="Nhập địa chỉ"
              value={formData.address}
              onChange={(e) => handleInputChange("address", e.target.value)}
            />
          </div>
          <div className="add-form-group">
            <label className="add-form-label">Ảnh đại diện</label>
            <div className="avatar-upload">
              {avatarPreview ? (
                <div className="avatar-preview-container">
                  <img
                    src={avatarPreview}
                    alt="Avatar preview"
                    className="avatar-preview"
                  />
                  <button
                    type="button"
                    className="remove-avatar-btn"
                    onClick={handleRemoveAvatar}
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <label className="upload-btn">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    hidden
                  />
                  {uploading ? "Đang upload..." : "📷 Tải ảnh đại diện"}
                </label>
              )}
            </div>
            <div className="upload-hint">
              Chọn ảnh có kích thước tối đa 5MB (JPG, PNG, GIF)
            </div>
          </div>
        </div>
      </div>

      {/* Thông tin liên hệ khẩn cấp */}
      <div className="section">
        <h3 className="section-title">Thông tin liên hệ khẩn cấp</h3>
        <div className="form-grid">
          <div className="add-form-group">
            <label className="add-form-label">Họ và tên người liên hệ</label>
            <input
              type="text"
              className="form-input"
              placeholder="Nhập họ và tên"
              value={formData.emergencyContactName}
              onChange={(e) =>
                handleInputChange("emergencyContactName", e.target.value)
              }
            />
          </div>
          <div className="add-form-group">
            <label className="add-form-label">Số điện thoại liên hệ</label>
            <input
              type="tel"
              className="form-input"
              placeholder="Nhập số điện thoại"
              value={formData.emergencyContactPhone}
              onChange={(e) =>
                handleInputChange("emergencyContactPhone", e.target.value)
              }
            />
          </div>
        </div>
      </div>

      {/* Thông tin tài khoản ngân hàng */}
      <div className="section">
        <h3 className="section-title">Thông tin tài khoản ngân hàng</h3>
        {bankAccounts.map((account, index) => (
          <div key={index} className="bank-account-card">
            <div className="card-header">
              <h4>
                Tài khoản {index + 1}
                {account.isPrimary && (
                  <span className="primary-badge">Chính</span>
                )}
              </h4>
              {bankAccounts.length > 1 && (
                <button
                  type="button"
                  className="remove-btn"
                  onClick={() => removeBankAccount(index)}
                >
                  ✕
                </button>
              )}
            </div>
            <div className="form-grid">
              <div className="add-form-group">
                <label className="add-form-label">Tên ngân hàng *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Nhập tên ngân hàng"
                  value={account.bankName}
                  onChange={(e) =>
                    handleBankAccountChange(index, "bankName", e.target.value)
                  }
                />
              </div>
              <div className="add-form-group">
                <label className="add-form-label">Mã ngân hàng</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Nhập mã ngân hàng"
                  value={account.bankCode}
                  onChange={(e) =>
                    handleBankAccountChange(index, "bankCode", e.target.value)
                  }
                />
              </div>
              <div className="add-form-group">
                <label className="add-form-label">Số tài khoản *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Nhập số tài khoản"
                  value={account.accountNumber}
                  onChange={(e) =>
                    handleBankAccountChange(
                      index,
                      "accountNumber",
                      e.target.value
                    )
                  }
                />
              </div>
              <div className="add-form-group">
                <label className="add-form-label">Chủ tài khoản *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Nhập tên chủ tài khoản"
                  value={account.accountHolder}
                  onChange={(e) =>
                    handleBankAccountChange(
                      index,
                      "accountHolder",
                      e.target.value
                    )
                  }
                />
              </div>
              <div className="add-form-group">
                <label className="add-form-label">Loại tài khoản</label>
                <select
                  className="add-form-select"
                  value={account.accountType}
                  onChange={(e) =>
                    handleBankAccountChange(
                      index,
                      "accountType",
                      e.target.value
                    )
                  }
                >
                  <option value="savings">Tiết kiệm</option>
                  <option value="checking">Thanh toán</option>
                  <option value="current">Vãng lai</option>
                </select>
              </div>
              <div className="add-form-group">
                <label className="add-form-label">Chi nhánh</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Nhập chi nhánh"
                  value={account.branch}
                  onChange={(e) =>
                    handleBankAccountChange(index, "branch", e.target.value)
                  }
                />
              </div>
              <div className="add-form-group full-width">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={account.isPrimary}
                    onChange={(e) =>
                      handleBankAccountChange(
                        index,
                        "isPrimary",
                        e.target.checked
                      )
                    }
                  />
                  <span className="checkmark"></span>
                  Tài khoản chính
                </label>
              </div>
            </div>
          </div>
        ))}
        <Button type="button" className="add-btn-bank" onClick={addBankAccount}>
          + Thêm tài khoản ngân hàng
        </Button>
      </div>

      {/* Người phụ thuộc */}
      <div className="section">
        <h3 className="section-title">Người phụ thuộc</h3>
        {dependents.map((dependent, index) => (
          <div key={index} className="dependent-card">
            <div className="card-header">
              <h4>Người phụ thuộc {index + 1}</h4>
              {dependents.length > 1 && (
                <button
                  type="button"
                  className="remove-btn"
                  onClick={() => removeDependent(index)}
                >
                  ✕
                </button>
              )}
            </div>
            <div className="form-grid">
              <div className="add-form-group">
                <label className="add-form-label">Họ và tên *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Nhập họ và tên"
                  value={dependent.fullName}
                  onChange={(e) =>
                    handleDependentChange(index, "fullName", e.target.value)
                  }
                />
              </div>
              <div className="add-form-group">
                <label className="add-form-label">Quan hệ *</label>
                <select
                  className="add-form-select"
                  value={dependent.relationship}
                  onChange={(e) =>
                    handleDependentChange(index, "relationship", e.target.value)
                  }
                >
                  <option value="SPOUSE">Vợ/Chồng</option>
                  <option value="CHILD">Con</option>
                  <option value="PARENT">Cha/Mẹ</option>
                  <option value="OTHER">Khác</option>
                </select>
              </div>
              <div className="add-form-group">
                <label className="add-form-label">Ngày sinh</label>
                <div className="date-input-container">
                  <input
                    type="date"
                    className="form-input date-input"
                    value={dependent.dateOfBirth}
                    onChange={(e) =>
                      handleDateChange("dateOfBirth", e.target.value)
                    }
                  />
                </div>
              </div>
              <div className="add-form-group">
                <label className="add-form-label">CMND/CCCD</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Nhập số CMND/CCCD"
                  value={dependent.nationalId}
                  onChange={(e) =>
                    handleDependentChange(index, "nationalId", e.target.value)
                  }
                />
              </div>
              <div className="add-form-group">
                <label className="add-form-label">Ngày hiệu lực *</label>
                <div className="date-input-container">
                  <input
                    type="date"
                    className="form-input date-input"
                    value={dependent.effectiveDate}
                    onChange={(e) =>
                      handleDateChange("effectiveDate", e.target.value)
                    }
                  />
                </div>
              </div>
              <div className="add-form-group">
                <label className="add-form-label">Ngày kết thúc</label>
                <div className="date-input-container">
                  <input
                    type="date"
                    className="form-input date-input"
                    value={dependent.endDate}
                    onChange={(e) =>
                      handleDateChange("endDate", e.target.value)
                    }
                  />
                </div>
              </div>
              <div className="add-form-group full-width">
                <div className="checkbox-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={dependent.taxRegistration}
                      onChange={(e) =>
                        handleDependentChange(
                          index,
                          "taxRegistration",
                          e.target.checked
                        )
                      }
                    />
                    <span className="checkmark"></span>
                    Đăng ký giảm trừ gia cảnh
                  </label>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={dependent.isActive}
                      onChange={(e) =>
                        handleDependentChange(
                          index,
                          "isActive",
                          e.target.checked
                        )
                      }
                    />
                    <span className="checkmark"></span>
                    Đang hoạt động
                  </label>
                </div>
              </div>
            </div>
          </div>
        ))}
        <Button type="button" className="add-btn-bank" onClick={addDependent}>
          + Thêm người phụ thuộc
        </Button>
      </div>
    </AddModal>
  );
}

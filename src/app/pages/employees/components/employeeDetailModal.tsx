import React from "react";
import AddModal from "../../../components/modal-add";
import "./EmployeeDetailModal.css";

interface PrivateInfo {
  dateOfBirth?: string;
  gender?: string;
  nationalId?: string;
  emailPrivate?: string;
  phonePrivate?: string;
  address?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
}

interface BankAccount {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  accountType: string;
  isPrimary: boolean;
  branch?: string;
}

interface Dependent {
  fullName: string;
  relationship: string;
  dateOfBirth?: string;
  nationalId?: string;
  taxRegistration: boolean;
  isActive: boolean;
  effectiveDate: string;
  endDate?: string;
}

interface EmployeeDetailProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  employee: any;
}

const formatDate = (date?: string) => {
  if (!date) return "Chưa cập nhật";
  return new Date(date).toLocaleDateString("vi-VN");
};

const getRelationship = (rel: string) => {
  const map: any = {
    SPOUSE: "Vợ/Chồng",
    CHILD: "Con",
    PARENT: "Cha/Mẹ",
    OTHER: "Khác",
  };
  return map[rel] || rel;
};

const getAccountType = (type: string) => {
  const map: any = {
    savings: "Tiết kiệm",
    checking: "Thanh toán",
    current: "Vãng lai",
  };
  return map[type] || type;
};

export default function EmployeeDetailModal({
  open,
  setOpen,
  employee,
}: EmployeeDetailProps) {
  if (!employee || !employee.rawData) {
    return null;
  }

  const emp = employee.rawData;
  const privateInfo: PrivateInfo = emp.privateInfo || {};
  const bankAccounts: BankAccount[] = emp.bankAccounts || [];
  const dependents: Dependent[] = emp.dependents || [];

  return (
    <AddModal
      open={open}
      title={`Chi tiết nhân viên: ${emp.fullName}`}
      onClose={() => setOpen(false)}
      submitLabel="Đóng"
      onSubmit={() => setOpen(false)}
      maxWidth="lg"
    >
      <div className="detail-container">
        {/* Avatar + Info cơ bản */}
        <div className="detail-header">
          <img
            src={emp.avatar || "/default-avatar.png"}
            alt={emp.fullName}
            className="detail-avatar"
            // onError={(e: any) => (e.target.src = "/default-avatar.png")}
          />
          <div className="detail-basic">
            <h2>{emp.fullName}</h2>
            <p>
              <strong>Mã NV:</strong> {emp.employeeCode}
            </p>
            <p>
              <strong>Email:</strong> {emp.email}
            </p>
            <p>
              <strong>SĐT:</strong> {emp.phone || "Chưa cập nhật"}
            </p>
            <p>
              <strong>Phòng ban:</strong> {emp.employeeDepartment?.name}
            </p>
            <p>
              <strong>Chức vụ:</strong> {emp.employeePosition?.name}
            </p>
            <p>
              <strong>Ngày vào:</strong> {formatDate(emp.hireDate)}
            </p>
            <p>
              <strong>Trạng thái:</strong>
              <span
                className={`status-badge ${
                  emp.status === "active" ? "active" : "inactive"
                }`}
              >
                {employee.status}
              </span>
            </p>
          </div>
        </div>

        {/* Thông tin cá nhân */}
        <div className="detail-section">
          <h3>Thông tin cá nhân</h3>
          <div className="detail-grid">
            <p>
              <strong>Ngày sinh:</strong> {formatDate(privateInfo.dateOfBirth)}
            </p>
            <p>
              <strong>Giới tính:</strong>{" "}
              {privateInfo.gender === "Male"
                ? "Nam"
                : privateInfo.gender === "Female"
                ? "Nữ"
                : "Khác"}
            </p>
            <p>
              <strong>CMND/CCCD:</strong>{" "}
              {privateInfo.nationalId || "Chưa cập nhật"}
            </p>
            <p>
              <strong>Email cá nhân:</strong>{" "}
              {privateInfo.emailPrivate || "Chưa cập nhật"}
            </p>
            <p>
              <strong>SĐT cá nhân:</strong>{" "}
              {privateInfo.phonePrivate || "Chưa cập nhật"}
            </p>
            <p>
              <strong>Địa chỉ:</strong> {privateInfo.address || "Chưa cập nhật"}
            </p>
          </div>
        </div>

        {/* Liên hệ khẩn cấp */}
        {(privateInfo.emergencyContactName ||
          privateInfo.emergencyContactPhone) && (
          <div className="detail-section">
            <h3>Liên hệ khẩn cấp</h3>
            <div className="detail-grid">
              <p>
                <strong>Họ tên:</strong> {privateInfo.emergencyContactName}
              </p>
              <p>
                <strong>SĐT:</strong> {privateInfo.emergencyContactPhone}
              </p>
            </div>
          </div>
        )}

        {/* Ngân hàng */}
        {bankAccounts.length > 0 && (
          <div className="detail-section">
            <h3>Tài khoản ngân hàng</h3>
            {bankAccounts.map((acc, i) => (
              <div key={i} className="bank-card">
                <p>
                  <strong>Ngân hàng:</strong> {acc.bankName}{" "}
                  {acc.isPrimary && <span className="primary-tag">Chính</span>}
                </p>
                <p>
                  <strong>Số TK:</strong> {acc.accountNumber}
                </p>
                <p>
                  <strong>Chủ TK:</strong> {acc.accountHolder}
                </p>
                <p>
                  <strong>Loại TK:</strong> {getAccountType(acc.accountType)}
                </p>
                {acc.branch && (
                  <p>
                    <strong>Chi nhánh:</strong> {acc.branch}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Người phụ thuộc */}
        {dependents.length > 0 && (
          <div className="detail-section">
            <h3>Người phụ thuộc ({dependents.length})</h3>
            {dependents.map((dep, i) => (
              <div key={i} className="dependent-card-detail">
                <p>
                  <strong>Họ tên:</strong> {dep.fullName}
                </p>
                <p>
                  <strong>Quan hệ:</strong> {getRelationship(dep.relationship)}
                </p>
                <p>
                  <strong>Ngày sinh:</strong> {formatDate(dep.dateOfBirth)}
                </p>
                <p>
                  <strong>CMND:</strong> {dep.nationalId || "Chưa có"}
                </p>
                <p>
                  <strong>Hiệu lực từ:</strong> {formatDate(dep.effectiveDate)}
                </p>
                {dep.endDate && (
                  <p>
                    <strong>Đến:</strong> {formatDate(dep.endDate)}
                  </p>
                )}
                <p>
                  <strong>Giảm trừ:</strong>{" "}
                  {dep.taxRegistration ? "Có" : "Không"}
                  {" | "}
                  <strong>Trạng thái:</strong>{" "}
                  {dep.isActive ? "Đang hoạt động" : "Ngừng"}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </AddModal>
  );
}

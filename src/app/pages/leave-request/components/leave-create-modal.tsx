import React, { useEffect, useState } from "react";
import {
  RadioGroup,
  FormControlLabel,
  Radio,
  Checkbox,
  Box,
  Button,
  Typography,
  Alert,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  CircularProgress,
} from "@mui/material";
import UploadIcon from "@mui/icons-material/Upload";
import CalendarIcon from "@mui/icons-material/CalendarToday";
import AddModal from "../../../components/modal-add";
import { theme } from "../../../theme";
import InputText from "../../../components/text-input";
import TextInputIcon from "../../../components/textinput-icon";
import {
  leaveApi,
  type LeavePayload,
  type LeaveType,
} from "../../../../api/leaveApi";
import { employeeApi } from "../../../../api/employeeApi";
import { uploadToCloudinary } from "../../../utils/uploadToCloudinary";
import "./LeaveCreateModal.css";

type LeaveCreateModalProps = {
  open: boolean;
  setOpen: (open: boolean) => void;
  onSuccess: () => void;
  leaveTypes: LeaveType[];
};

interface Employee {
  id: number;
  employeeCode: string;
  fullName: string;
  department?: {
    id: number;
    name: string;
  };
  employeeDepartment?: {
    id: number;
    name: string;
  };
}

export default function LeaveCreateModal({
  open,
  setOpen,
  onSuccess,
  leaveTypes,
}: LeaveCreateModalProps) {
  const [halfDay, setHalfDay] = useState(false);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    employeeId: "",
    leaveTypeId: "",
    startDate: "",
    endDate: "",
    reason: "",
    attachmentUrl: "",
    attachmentName: "",
    attachmentSize: 0,
  });
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(
    null
  );

  // Reset form khi mở modal
  useEffect(() => {
    if (open) {
      setFormData({
        employeeId: "",
        leaveTypeId: "",
        startDate: "",
        endDate: "",
        reason: "",
        attachmentUrl: "",
        attachmentName: "",
        attachmentSize: 0,
      });
      setHalfDay(false);
      setError(null);
      setUploadError(null);
      setSelectedEmployee(null);
    }
  }, [open]);

  // Lấy danh sách nhân viên khi mở modal
  useEffect(() => {
    const fetchEmployees = async () => {
      if (open) {
        try {
          setLoading(true);
          const response = await employeeApi.getAll(1, 1000, {
            includeDepartment: true,
          });

          let employeeData = [];
          if (response.data.success) {
            employeeData = response.data.data?.data || response.data.data || [];
          } else {
            employeeData = response.data?.data || response.data || [];
          }

          console.log("Danh sách nhân viên:", employeeData);
          setEmployees(employeeData);
        } catch (err) {
          console.error("Lỗi tải danh sách nhân viên:", err);
          setError("Không thể tải danh sách nhân viên");
        } finally {
          setLoading(false);
        }
      }
    };

    fetchEmployees();
  }, [open]);

  // Hàm xử lý upload file
  const handleAttachmentUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file
    const validTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    const maxSize = 5 * 1024 * 1024; // 5MB

    if (!validTypes.includes(file.type)) {
      setUploadError(
        "Loại file không được hỗ trợ. Vui lòng chọn file JPG, PNG, PDF hoặc DOC."
      );
      return;
    }

    if (file.size > maxSize) {
      setUploadError("Kích thước file không được vượt quá 5MB.");
      return;
    }

    setUploading(true);
    setUploadError(null);

    try {
      console.log(
        "📤 Bắt đầu upload file minh chứng:",
        file.name,
        file.size,
        file.type
      );

      const imageUrl = await uploadToCloudinary(file);

      // Cập nhật form data với thông tin file
      setFormData((prev) => ({
        ...prev,
        attachmentUrl: imageUrl,
        attachmentName: file.name,
        attachmentSize: file.size,
      }));

      console.log(" Upload minh chứng thành công:", imageUrl);
    } catch (error: any) {
      console.error("❌ Lỗi upload minh chứng:", error);
      setUploadError(
        "Upload file thất bại: " + (error.message || "Lỗi không xác định")
      );
    } finally {
      setUploading(false);
      // Reset input file
      event.target.value = "";
    }
  };

  // Hàm xóa file đã upload
  const handleRemoveAttachment = () => {
    setFormData((prev) => ({
      ...prev,
      attachmentUrl: "",
      attachmentName: "",
      attachmentSize: 0,
    }));
    setUploadError(null);
  };

  // Hàm format kích thước file
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  // Format date để hiển thị
  const formatDateForInput = (dateString: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toISOString().split("T")[0];
  };

  // Xử lý thay đổi date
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

  // Tính số ngày nghỉ
  const calculateDays = () => {
    if (formData.startDate && formData.endDate) {
      const start = new Date(formData.startDate);
      const end = new Date(formData.endDate);

      if (start > end) return "0 ngày";

      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      return halfDay ? `${diffDays - 0.5} ngày` : `${diffDays} ngày`;
    }
    return "0 ngày";
  };

  // Xử lý khi chọn nhân viên
  const handleEmployeeChange = (employeeId: string) => {
    setFormData((prev) => ({ ...prev, employeeId }));
    const employee = employees.find((emp) => emp.id.toString() === employeeId);
    setSelectedEmployee(employee || null);
  };

  // Lấy tên phòng ban từ employee
  const getDepartmentName = (employee: Employee | null): string => {
    if (!employee) return "";
    return (
      employee.department?.name ||
      employee.employeeDepartment?.name ||
      "Chưa cập nhật"
    );
  };

  // Xử lý lưu đơn nghỉ phép
  const handleSave = async () => {
    setError(null);
    setUploadError(null);

    // Validate form
    if (!formData.employeeId) {
      setError("Vui lòng chọn nhân viên");
      return;
    }
    if (!formData.leaveTypeId) {
      setError("Vui lòng chọn loại nghỉ phép");
      return;
    }
    if (!formData.startDate) {
      setError("Vui lòng chọn ngày bắt đầu");
      return;
    }
    if (!formData.endDate) {
      setError("Vui lòng chọn ngày kết thúc");
      return;
    }
    if (new Date(formData.startDate) > new Date(formData.endDate)) {
      setError("Ngày kết thúc phải sau ngày bắt đầu");
      return;
    }

    try {
      setLoading(true);

      const payload: LeavePayload = {
        employeeId: parseInt(formData.employeeId),
        leaveTypeId: parseInt(formData.leaveTypeId),
        startDate: formData.startDate,
        endDate: formData.endDate,
        reason: formData.reason || undefined,
        status: "pending",
        attachmentUrl: formData.attachmentUrl || undefined,
      };

      console.log("Gửi payload:", payload);

      const response = await leaveApi.create(payload);

      if (response.data.success) {
        onSuccess();
        setOpen(false);
      } else {
        setError(response.data.errorMessage || "Tạo đơn nghỉ phép thất bại");
      }
    } catch (error: any) {
      console.error("Lỗi tạo đơn nghỉ phép:", error);
      setError(
        error.response?.data?.errorMessage ||
          error.response?.data?.message ||
          "Lỗi kết nối khi tạo đơn nghỉ phép"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AddModal
      open={open}
      title="Tạo đơn nghỉ phép mới"
      onClose={() => setOpen(false)}
      onSubmit={handleSave}
      submitLabel={loading ? <CircularProgress size={20} /> : "Gửi đơn"}
      cancelLabel="Hủy"
      disabled={loading}
    >
      <div className="leave-create-modal">
        {/* Hiển thị lỗi */}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {/* Chọn nhân viên */}
        <div className="section">
          <h3 className="section-title">Thông tin nhân viên</h3>
          <div className="form-grid">
            <div className="add-form-group">
              <label className="add-form-label">Nhân viên *</label>
              <FormControl fullWidth>
                <Select
                  value={formData.employeeId}
                  onChange={(e) => handleEmployeeChange(e.target.value)}
                  disabled={loading}
                  className="form-select"
                >
                  <MenuItem value="">Chọn nhân viên</MenuItem>
                  {employees.map((emp) => (
                    <MenuItem key={emp.id} value={emp.id.toString()}>
                      {emp.employeeCode} - {emp.fullName}
                      {getDepartmentName(emp) && ` - ${getDepartmentName(emp)}`}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </div>

            {selectedEmployee && (
              <>
                <div className="add-form-group">
                  <label className="add-form-label">Mã nhân viên</label>
                  <input
                    type="text"
                    className="form-input"
                    value={selectedEmployee.employeeCode}
                    disabled
                  />
                </div>
                <div className="add-form-group">
                  <label className="add-form-label">Tên nhân viên</label>
                  <input
                    type="text"
                    className="form-input"
                    value={selectedEmployee.fullName}
                    disabled
                  />
                </div>
                <div className="add-form-group">
                  <label className="add-form-label">Phòng ban</label>
                  <input
                    type="text"
                    className="form-input"
                    value={getDepartmentName(selectedEmployee)}
                    disabled
                  />
                </div>
              </>
            )}
          </div>
        </div>

        {/* Loại nghỉ phép */}
        <div className="section">
          <h3 className="section-title">Loại nghỉ phép</h3>
          <div className="form-grid">
            <div className="add-form-group full-width">
              <label className="add-form-label">Loại nghỉ *</label>
              <div className="radio-group-container">
                <RadioGroup
                  value={formData.leaveTypeId}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      leaveTypeId: e.target.value,
                    }))
                  }
                  className="radio-group-grid"
                >
                  {leaveTypes
                    .filter((lt) => lt.isActive)
                    .map((type) => (
                      <FormControlLabel
                        key={type.id}
                        value={type.id.toString()}
                        control={<Radio disabled={loading} />}
                        label={`${type.name} (${type.code})`}
                        className="radio-option"
                      />
                    ))}
                </RadioGroup>
              </div>
            </div>
          </div>
        </div>

        {/* Thời gian nghỉ */}
        <div className="section">
          <h3 className="section-title">Thời gian nghỉ</h3>
          <div className="form-grid">
            <div className="add-form-group">
              <label className="add-form-label">Ngày bắt đầu *</label>
              <div className="date-input-container">
                <input
                  type="date"
                  className="form-input date-input"
                  value={formatDateForInput(formData.startDate)}
                  onChange={(e) =>
                    handleDateChange("startDate", e.target.value)
                  }
                  disabled={loading}
                />
              </div>
            </div>

            <div className="add-form-group">
              <label className="add-form-label">Ngày kết thúc *</label>
              <div className="date-input-container">
                <input
                  type="date"
                  className="form-input date-input"
                  value={formatDateForInput(formData.endDate)}
                  onChange={(e) => handleDateChange("endDate", e.target.value)}
                  disabled={loading}
                />
              </div>
            </div>

            <div className="add-form-group">
              <label className="add-form-label">Tổng số ngày</label>
              <input
                type="text"
                className="form-input"
                value={calculateDays()}
                disabled
                style={{
                  background: "#f5f5f5",
                  color: "#666",
                  fontWeight: "500",
                }}
              />
            </div>

            <div className="add-form-group full-width">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={halfDay}
                  onChange={(e) => setHalfDay(e.target.checked)}
                  disabled={loading}
                />
                <span className="checkmark"></span>
                Nghỉ nửa ngày
              </label>
            </div>
          </div>
        </div>

        {/* Lý do và minh chứng */}
        <div className="section">
          <h3 className="section-title">Thông tin bổ sung</h3>
          <div className="form-grid">
            <div className="add-form-group full-width">
              <label className="add-form-label">Lý do nghỉ phép</label>
              <textarea
                className="form-textarea"
                placeholder="Nhập lý do nghỉ phép (nếu có)"
                value={formData.reason}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, reason: e.target.value }))
                }
                disabled={loading}
                rows={3}
              />
            </div>

            <div className="add-form-group">
              <label className="add-form-label">Minh chứng</label>
              <div className="file-upload-container">
                {/* Hiển thị ảnh preview nếu có */}
                {formData.attachmentUrl ? (
                  <div className="attachment-preview">
                    <div className="preview-content">
                      <img
                        src={formData.attachmentUrl}
                        alt="Minh chứng"
                        className="attachment-image"
                        onError={(e) => {
                          // Nếu không phải là ảnh, hiển thị icon file
                          const target = e.target as HTMLImageElement;
                          target.style.display = "none";
                          target.nextElementSibling?.classList.remove("hidden");
                        }}
                      />
                      <div className="file-icon hidden">
                        <UploadIcon />
                        <span>File đã tải lên</span>
                      </div>
                      <button
                        type="button"
                        className="remove-attachment-btn"
                        onClick={handleRemoveAttachment}
                        disabled={loading}
                      >
                        ✕
                      </button>
                    </div>
                    <div className="attachment-info">
                      <span className="file-name">
                        {formData.attachmentName}
                      </span>
                      <span className="file-size">
                        {formatFileSize(formData.attachmentSize || 0)}
                      </span>
                    </div>
                  </div>
                ) : (
                  /* Nút upload khi chưa có file */
                  <Button
                    variant="outlined"
                    component="label"
                    startIcon={<UploadIcon />}
                    disabled={loading || uploading}
                    className="upload-btn"
                  >
                    {uploading ? (
                      <CircularProgress size={16} />
                    ) : (
                      "Tải lên file"
                    )}
                    <input
                      type="file"
                      hidden
                      accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
                      onChange={handleAttachmentUpload}
                    />
                  </Button>
                )}

                {/* Hiển thị lỗi upload nếu có */}
                {uploadError && (
                  <Alert severity="error" sx={{ mt: 1 }}>
                    {uploadError}
                  </Alert>
                )}

                <div className="upload-hint">
                  Hỗ trợ: JPG, PNG, PDF, DOC (tối đa 5MB)
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AddModal>
  );
}

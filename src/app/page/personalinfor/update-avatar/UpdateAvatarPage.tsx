// src/pages/employee/UpdateAvatarPage.tsx
import React, { useState, useRef } from "react";
import { useAuth } from "../../../contexts/AuthContext";
import "./UpdateAvatarPage.css";

const UpdateAvatarPage: React.FC = () => {
  const { employee } = useAuth();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>(employee?.avatar || "");
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Check file type
      if (!file.type.startsWith("image/")) {
        alert("Vui lòng chọn file ảnh!");
        return;
      }

      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert("File ảnh không được vượt quá 5MB!");
        return;
      }

      setSelectedFile(file);

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewUrl(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      alert("Vui lòng chọn ảnh trước khi tải lên!");
      return;
    }

    setUploading(true);

    try {
      // TODO: Gọi API upload avatar
      const formData = new FormData();
      formData.append("avatar", selectedFile);
      formData.append("employeeId", employee?.id?.toString() || "");

      // Mock upload - thay bằng API call thực tế
      await new Promise((resolve) => setTimeout(resolve, 2000));

      alert("Cập nhật ảnh đại diện thành công!");
      // TODO: Cập nhật context/auth với avatar mới
    } catch (error) {
      console.error("Upload error:", error);
      alert("Có lỗi xảy ra khi tải ảnh lên!");
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveAvatar = () => {
    setSelectedFile(null);
    setPreviewUrl("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="update-avatar-page">
      <div className="page-header">
        <h1>Cập nhật ảnh đại diện</h1>
        <p>Thay đổi ảnh đại diện của bạn</p>
      </div>

      <div className="avatar-upload-container">
        <div className="upload-card">
          <div className="current-avatar">
            <h3>Ảnh hiện tại</h3>
            <div className="avatar-preview current">
              {employee?.avatar ? (
                <img src={employee.avatar} alt="Current Avatar" />
              ) : (
                <div className="avatar-placeholder">👤</div>
              )}
            </div>
          </div>

          <div className="upload-section">
            <h3>Ảnh mới</h3>

            <div className="preview-area">
              <div
                className={`avatar-preview new ${
                  previewUrl ? "has-image" : ""
                }`}
              >
                {previewUrl ? (
                  <img src={previewUrl} alt="Preview" />
                ) : (
                  <div className="upload-placeholder">
                    <div className="placeholder-icon">📷</div>
                    <p>Chưa có ảnh được chọn</p>
                  </div>
                )}
              </div>
            </div>

            <div className="upload-controls">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="file-input"
                id="avatar-upload"
              />

              <div className="button-group">
                <label htmlFor="avatar-upload" className="btn outline">
                  Chọn ảnh
                </label>

                {previewUrl && (
                  <button
                    className="btn danger"
                    onClick={handleRemoveAvatar}
                    type="button"
                  >
                    Xóa ảnh
                  </button>
                )}
              </div>

              <div className="upload-info">
                <p>Định dạng hỗ trợ: JPG, PNG, GIF</p>
                <p>Kích thước tối đa: 5MB</p>
                <p>Đề xuất: ảnh vuông, tỷ lệ 1:1</p>
              </div>
            </div>

            <div className="action-buttons">
              <button
                className="btn primary"
                onClick={handleUpload}
                disabled={!selectedFile || uploading}
              >
                {uploading ? (
                  <>
                    <span className="spinner"></span>
                    Đang tải lên...
                  </>
                ) : (
                  "Cập nhật ảnh đại diện"
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UpdateAvatarPage;

// src/pages/system/BackupPage.tsx
import React, { useState } from "react";
import "./SystemPages.css";

interface Backup {
  id: number;
  name: string;
  date: string;
  size: string;
  type: "auto" | "manual";
}

const BackupPage: React.FC = () => {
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

  const handleBackupNow = () => {
    // TODO: Trigger backup process
    alert("Đang tạo bản sao lưu...");
  };

  const handleRestore = (backupId: number) => {
    // TODO: Trigger restore process
    const backup = backups.find((b) => b.id === backupId);
    if (
      confirm(`Bạn có chắc muốn khôi phục từ bản sao lưu "${backup?.name}"?`)
    ) {
      alert("Đang khôi phục dữ liệu...");
    }
  };

  const handleDownload = (backupId: number) => {
    // TODO: Download backup file
    const backup = backups.find((b) => b.id === backupId);
    alert(`Đang tải xuống: ${backup?.name}`);
  };

  const handleDelete = (backupId: number) => {
    setBackups(backups.filter((backup) => backup.id !== backupId));
  };

  return (
    <div className="system-page">
      <div className="page-header">
        <h1>💾 Backup & Restore</h1>
        <p>Quản lý sao lưu và phục hồi dữ liệu hệ thống</p>
      </div>

      <div className="backup-container">
        <div className="backup-actions-card">
          <h3>Hành động nhanh</h3>
          <div className="action-buttons-grid">
            <button className="btn primary large" onClick={handleBackupNow}>
              📦 Sao lưu ngay
            </button>
            <button className="btn outline large">⚙️ Cài đặt tự động</button>
          </div>
        </div>

        <div className="backup-settings-card">
          <h3>Cài đặt sao lưu tự động</h3>
          <div className="settings-grid">
            <div className="form-group">
              <label className="checkbox-label">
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
                <span className="checkmark"></span>
                Bật sao lưu tự động
              </label>
            </div>

            <div className="form-group">
              <label>Tần suất</label>
              <select
                value={backupSettings.backupFrequency}
                onChange={(e) =>
                  setBackupSettings((prev) => ({
                    ...prev,
                    backupFrequency: e.target.value,
                  }))
                }
                className="form-input"
              >
                <option value="daily">Hàng ngày</option>
                <option value="weekly">Hàng tuần</option>
                <option value="monthly">Hàng tháng</option>
              </select>
            </div>

            <div className="form-group">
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
                className="form-input"
              />
            </div>

            <div className="form-group">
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
                className="form-input"
                min="1"
                max="365"
              />
            </div>
          </div>
        </div>

        <div className="backups-list-card">
          <h3>Bản sao lưu gần đây</h3>
          <div className="backups-table">
            <div className="table-header">
              <div>Tên file</div>
              <div>Ngày tạo</div>
              <div>Kích thước</div>
              <div>Loại</div>
              <div>Hành động</div>
            </div>
            {backups.map((backup) => (
              <div key={backup.id} className="table-row">
                <div className="backup-name">{backup.name}</div>
                <div className="backup-date">{backup.date}</div>
                <div className="backup-size">{backup.size}</div>
                <div className={`backup-type ${backup.type}`}>
                  {backup.type === "auto" ? "Tự động" : "Thủ công"}
                </div>
                <div className="backup-actions">
                  <button
                    className="btn outline small"
                    onClick={() => handleRestore(backup.id)}
                  >
                    Khôi phục
                  </button>
                  <button
                    className="btn outline small"
                    onClick={() => handleDownload(backup.id)}
                  >
                    Tải xuống
                  </button>
                  <button
                    className="btn danger small"
                    onClick={() => handleDelete(backup.id)}
                  >
                    Xóa
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BackupPage;

// src/pages/system/SystemLogsPage.tsx
import React, { useState } from "react";
import "./SystemPages.css";

interface LogEntry {
  id: number;
  timestamp: string;
  level: "info" | "warning" | "error";
  module: string;
  message: string;
  user: string;
}

const SystemLogsPage: React.FC = () => {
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

  const [filters, setFilters] = useState({
    level: "all",
    module: "all",
    dateFrom: "",
    dateTo: "",
    search: "",
  });

  const filteredLogs = logs.filter((log) => {
    if (filters.level !== "all" && log.level !== filters.level) return false;
    if (filters.module !== "all" && log.module !== filters.module) return false;
    if (
      filters.search &&
      !log.message.toLowerCase().includes(filters.search.toLowerCase())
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
    // TODO: Export logs to file
    alert("Đang xuất nhật ký...");
  };

  return (
    <div className="system-page">
      <div className="page-header">
        <h1>📋 Nhật ký hệ thống</h1>
        <p>Theo dõi hoạt động và sự kiện hệ thống</p>
      </div>

      <div className="logs-container">
        <div className="logs-filters">
          <div className="filter-group">
            <label>Mức độ</label>
            <select
              value={filters.level}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, level: e.target.value }))
              }
              className="system-form-input"
            >
              <option value="all">Tất cả</option>
              <option value="info">Thông tin</option>
              <option value="warning">Cảnh báo</option>
              <option value="error">Lỗi</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Module</label>
            <select
              value={filters.module}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, module: e.target.value }))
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

          <div className="filter-group">
            <label>Từ ngày</label>
            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, dateFrom: e.target.value }))
              }
              className="system-form-input"
            />
          </div>

          <div className="filter-group">
            <label>Đến ngày</label>
            <input
              type="date"
              value={filters.dateTo}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, dateTo: e.target.value }))
              }
              className="system-form-input"
            />
          </div>

          <div className="filter-group">
            <label>Tìm kiếm</label>
            <input
              type="text"
              placeholder="Tìm trong nội dung..."
              value={filters.search}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, search: e.target.value }))
              }
              className="system-form-input"
            />
          </div>
        </div>

        <div className="logs-actions">
          <button className="btn outline" onClick={exportLogs}>
            📤 Xuất nhật ký
          </button>
          <button className="btn danger" onClick={clearLogs}>
            🗑️ Xóa tất cả
          </button>
        </div>

        <div className="logs-table-container">
          <div className="logs-table">
            <div className="table-header">
              <div style={{ width: "150px" }}>Thời gian</div>
              <div style={{ width: "100px" }}>Mức độ</div>
              <div style={{ width: "120px" }}>Module</div>
              <div style={{ width: "100px" }}>Người dùng</div>
              <div>Nội dung</div>
            </div>
            {filteredLogs.map((log) => (
              <div key={log.id} className="table-row">
                <div style={{ width: "150px" }} className="log-timestamp">
                  {log.timestamp}
                </div>
                <div style={{ width: "100px" }}>
                  <span
                    className="log-level-badge"
                    style={{ backgroundColor: getLevelColor(log.level) }}
                  >
                    {log.level}
                  </span>
                </div>
                <div style={{ width: "120px" }} className="log-module">
                  {log.module}
                </div>
                <div style={{ width: "100px" }} className="log-user">
                  {log.user}
                </div>
                <div className="log-message">{log.message}</div>
              </div>
            ))}
          </div>

          {filteredLogs.length === 0 && (
            <div className="no-logs">
              📝 Không có nhật ký nào phù hợp với bộ lọc
            </div>
          )}
        </div>

        <div className="logs-summary">
          Hiển thị <strong>{filteredLogs.length}</strong> trong tổng số{" "}
          <strong>{logs.length}</strong> bản ghi
        </div>
      </div>
    </div>
  );
};

export default SystemLogsPage;

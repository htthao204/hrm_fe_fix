import React, { useState, useEffect } from "react";
import moment from "moment";
import "./ShiftAssignmentData.css";

// Types
interface Employee {
  code: string;
  full_name: string;
  department: string;
  position?: string;
}

interface Shift {
  name: string;
  code?: string;
  start_time: string;
  end_time: string;
  total_hours: number;
  is_night_shift: boolean;
}

interface ShiftAssignment {
  id: string;
  employee: Employee;
  assignment_date: string;
  assignment_date_display: string;
  shift: Shift;
  assignment_type: string;
  assignment_type_display: string;
  status: string;
  status_display: string;
  notes?: string;
  approved_by?: string;
  created_at: string;
  updated_at: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
}

interface Filters {
  start_date?: string;
  end_date?: string;
  status?: string;
  assignment_type?: string;
  search?: string;
}

interface Stats {
  total_assignments: number;
  total_employees: number;
  total_days: number;
  by_type?: {
    regular: number;
    overtime: number;
  };
  night_shift_count: number;
}

// Icons as React components
const DownloadIcon = () => <span>📥</span>;
const PlusIcon = () => <span>➕</span>;
const ReloadIcon = () => <span>🔄</span>;
const CopyIcon = () => <span>📋</span>;
const UploadIcon = () => <span>📤</span>;
const EditIcon = () => <span>✏️</span>;
const DeleteIcon = () => <span>🗑️</span>;
const EyeIcon = () => <span>👁️</span>;
const ScheduleIcon = () => <span>📅</span>;
const GroupIcon = () => <span>👥</span>;
const CalendarIcon = () => <span>📆</span>;
const TimeIcon = () => <span>⏰</span>;
const NightIcon = () => <span>🌙</span>;
const SearchIcon = () => <span>🔍</span>;

const ShiftAssignmentData = () => {
  const [assignments, setAssignments] = useState<ShiftAssignment[]>([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState<Filters>({});
  const [pagination, setPagination] = useState<Pagination>({
    page: 0,
    limit: 50,
    total: 0,
  });
  const [stats, setStats] = useState<Stats>({
    total_assignments: 0,
    total_employees: 0,
    total_days: 0,
    night_shift_count: 0,
  });
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedAssignment, setSelectedAssignment] =
    useState<ShiftAssignment | null>(null);

  // Columns configuration
  const columns = [
    {
      id: "employee_code",
      label: "Mã NV",
      width: "100px",
      render: (row: ShiftAssignment) => row.employee?.code || "-",
    },
    {
      id: "full_name",
      label: "Họ tên",
      width: "150px",
      render: (row: ShiftAssignment) => row.employee?.full_name || "-",
    },
    {
      id: "department",
      label: "Phòng ban",
      width: "120px",
      render: (row: ShiftAssignment) => row.employee?.department || "-",
    },
    {
      id: "assignment_date",
      label: "Ngày làm việc",
      width: "120px",
      render: (row: ShiftAssignment) => row.assignment_date_display || "-",
    },
    {
      id: "shift_name",
      label: "Ca làm việc",
      width: "120px",
      render: (row: ShiftAssignment) => (
        <div className="shift-info">
          <div className="shift-name">{row.shift?.name}</div>
          <div className="shift-time">
            {row.shift?.start_time} - {row.shift?.end_time}
          </div>
        </div>
      ),
    },
    {
      id: "assignment_type",
      label: "Loại ca",
      width: "100px",
      render: (row: ShiftAssignment) => {
        const typeClass = `chip chip-${row.assignment_type}`;
        return <span className={typeClass}>{row.assignment_type_display}</span>;
      },
    },
    {
      id: "total_hours",
      label: "Tổng giờ",
      width: "80px",
      align: "center" as const,
      render: (row: ShiftAssignment) => (
        <div className="hours-display">
          <TimeIcon />
          <span>{row.shift?.total_hours}h</span>
        </div>
      ),
    },
    {
      id: "status",
      label: "Trạng thái",
      width: "120px",
      render: (row: ShiftAssignment) => {
        const statusClass = `chip chip-${row.status}`;
        return <span className={statusClass}>{row.status_display}</span>;
      },
    },
    {
      id: "is_night_shift",
      label: "Ca đêm",
      width: "80px",
      align: "center" as const,
      render: (row: ShiftAssignment) =>
        row.shift?.is_night_shift ? (
          <div className="night-shift-indicator" title="Ca đêm">
            <NightIcon />
          </div>
        ) : null,
    },
    {
      id: "notes",
      label: "Ghi chú",
      width: "150px",
      render: (row: ShiftAssignment) => row.notes || "-",
    },
    {
      id: "approved_by",
      label: "Người duyệt",
      width: "120px",
      render: (row: ShiftAssignment) => row.approved_by || "-",
    },
    {
      id: "actions",
      label: "Thao tác",
      width: "120px",
      align: "right" as const,
      render: (row: ShiftAssignment) => (
        <div className="action-buttons">
          <button
            className="btn-icon"
            onClick={() => handleViewDetails(row)}
            title="Xem chi tiết"
          >
            <EyeIcon />
          </button>
          <button
            className="btn-icon"
            onClick={() => handleEdit(row)}
            title="Chỉnh sửa"
          >
            <EditIcon />
          </button>
          <button
            className="btn-icon btn-danger"
            onClick={() => handleDelete(row.id)}
            title="Xóa"
          >
            <DeleteIcon />
          </button>
        </div>
      ),
    },
  ];

  // Fetch data functions
  const fetchAssignments = async (params: any = {}) => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page: (params.page || 0) + 1,
        limit: params.limit || pagination.limit,
        ...filters,
        ...params,
      });

      const response = await fetch(`/api/shift-assignments?${queryParams}`);
      const result = await response.json();

      if (result.success) {
        setAssignments(result.data);
        setPagination((prev) => ({
          ...prev,
          page: params.page || 0,
          total: result.pagination?.total_records || 0,
        }));
      }
    } catch (error) {
      console.error("Failed to fetch assignments:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const queryParams = new URLSearchParams(filters as any);
      const response = await fetch(
        `/api/shift-assignments/stats?${queryParams}`
      );
      const result = await response.json();

      if (result.success) {
        setStats(result.data);
      }
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    }
  };

  useEffect(() => {
    fetchAssignments();
    fetchStats();
  }, []);

  // Event handlers
  const handleFilter = (newFilters: Filters) => {
    const updatedFilters = { ...filters, ...newFilters };
    setFilters(updatedFilters);
    fetchAssignments({ ...updatedFilters, page: 0 });
    fetchStats();
  };

  const handleViewDetails = (assignment: ShiftAssignment) => {
    setSelectedAssignment(assignment);
    setIsModalVisible(true);
  };

  const handleEdit = (assignment: ShiftAssignment) => {
    console.log("Edit assignment:", assignment);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa phân ca này?")) {
      try {
        const response = await fetch(`/api/shift-assignments/${id}`, {
          method: "DELETE",
        });
        const result = await response.json();

        if (result.success) {
          fetchAssignments();
        } else {
          console.error(result.message);
        }
      } catch (error) {
        console.error("Lỗi khi xóa phân ca:", error);
      }
    }
  };

  const handleCopySchedule = () => {
    console.log("Copy schedule");
  };

  const handleImport = () => {
    console.log("Import Excel");
  };

  const handleExport = () => {
    console.log("Export Excel");
  };

  const handleAddAssignment = () => {
    console.log("Add new assignment");
  };

  const handlePageChange = (newPage: number) => {
    fetchAssignments({ page: newPage });
  };

  const handleRowsPerPageChange = (
    event: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const newLimit = parseInt(event.target.value, 10);
    setPagination((prev) => ({ ...prev, limit: newLimit, page: 0 }));
    fetchAssignments({ limit: newLimit, page: 0 });
  };

  return (
    <div className="shift-assignment-container">
      <div className="card">
        {/* Header */}
        <div className="card-header">
          <div className="header-title">
            <ScheduleIcon />
            <h1>Dữ Liệu Phân Ca Làm Việc</h1>
          </div>
          <div className="header-actions">
            <button className="btn btn-outline" onClick={handleCopySchedule}>
              <CopyIcon />
              Copy Lịch
            </button>
            <button className="btn btn-outline" onClick={handleImport}>
              <UploadIcon />
              Import Excel
            </button>
            <button className="btn btn-outline" onClick={handleExport}>
              <DownloadIcon />
              Export
            </button>
            <button className="btn btn-primary" onClick={handleAddAssignment}>
              <PlusIcon />
              Thêm Phân Ca
            </button>
            <button
              className="btn btn-outline"
              onClick={() => fetchAssignments()}
            >
              <ReloadIcon />
              Refresh
            </button>
          </div>
        </div>

        {/* Filter Section */}
        <div className="filter-section">
          <div className="filter-row">
            <div className="filter-group">
              <label>Từ ngày</label>
              <input
                type="date"
                onChange={(e) => handleFilter({ start_date: e.target.value })}
              />
            </div>
            <div className="filter-group">
              <label>Đến ngày</label>
              <input
                type="date"
                onChange={(e) => handleFilter({ end_date: e.target.value })}
              />
            </div>
            <div className="filter-group">
              <label>Trạng thái</label>
              <select
                onChange={(e) => handleFilter({ status: e.target.value })}
              >
                <option value="">Tất cả</option>
                <option value="scheduled">Đã lên lịch</option>
                <option value="confirmed">Đã xác nhận</option>
                <option value="cancelled">Đã hủy</option>
              </select>
            </div>
            <div className="filter-group">
              <label>Loại ca</label>
              <select
                onChange={(e) =>
                  handleFilter({ assignment_type: e.target.value })
                }
              >
                <option value="">Tất cả</option>
                <option value="regular">Ca thường</option>
                <option value="overtime">Tăng ca</option>
                <option value="special">Ca đặc biệt</option>
              </select>
            </div>
            <div className="filter-group">
              <label>Tìm kiếm</label>
              <div className="search-input">
                <SearchIcon />
                <input
                  type="text"
                  placeholder="Tìm theo tên NV"
                  onChange={(e) => handleFilter({ search: e.target.value })}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Statistics */}
        {stats.total_assignments > 0 && (
          <div className="stats-grid">
            <div className="stat-card">
              <ScheduleIcon />
              <div className="stat-info">
                <div className="stat-number">{stats.total_assignments}</div>
                <div className="stat-label">Tổng phân ca</div>
              </div>
            </div>
            <div className="stat-card">
              <GroupIcon />
              <div className="stat-info">
                <div className="stat-number">{stats.total_employees}</div>
                <div className="stat-label">Nhân viên</div>
              </div>
            </div>
            <div className="stat-card">
              <CalendarIcon />
              <div className="stat-info">
                <div className="stat-number">{stats.total_days}</div>
                <div className="stat-label">Ngày làm việc</div>
              </div>
            </div>
            <div className="stat-card">
              <ScheduleIcon />
              <div className="stat-info">
                <div className="stat-number">{stats.by_type?.regular || 0}</div>
                <div className="stat-label">Ca thường</div>
              </div>
            </div>
            <div className="stat-card">
              <TimeIcon />
              <div className="stat-info">
                <div className="stat-number">
                  {stats.by_type?.overtime || 0}
                </div>
                <div className="stat-label">Tăng ca</div>
              </div>
            </div>
            <div className="stat-card">
              <NightIcon />
              <div className="stat-info">
                <div className="stat-number">
                  {stats.night_shift_count || 0}
                </div>
                <div className="stat-label">Ca đêm</div>
              </div>
            </div>
          </div>
        )}

        {/* Data Table */}
        <div className="table-container">
          {loading && <div className="loading-bar"></div>}
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  {columns.map((column) => (
                    <th
                      key={column.id}
                      style={{
                        width: column.width,
                        textAlign: column.align || "left",
                      }}
                    >
                      {column.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {assignments.map((row) => (
                  <tr key={row.id} className="table-row">
                    {columns.map((column) => (
                      <td
                        key={column.id}
                        style={{ textAlign: column.align || "left" }}
                      >
                        {column.render
                          ? column.render(row)
                          : (row as any)[column.id]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="pagination">
            <div className="pagination-info">
              Hiển thị {pagination.page * pagination.limit + 1}-
              {Math.min(
                (pagination.page + 1) * pagination.limit,
                pagination.total
              )}{" "}
              của {pagination.total} phân ca
            </div>
            <div className="pagination-controls">
              <select
                value={pagination.limit}
                onChange={handleRowsPerPageChange}
                className="page-size-select"
              >
                <option value={10}>10 dòng</option>
                <option value={25}>25 dòng</option>
                <option value={50}>50 dòng</option>
                <option value={100}>100 dòng</option>
              </select>

              <button
                disabled={pagination.page === 0}
                onClick={() => handlePageChange(pagination.page - 1)}
                className="pagination-btn"
              >
                ‹
              </button>

              <span className="page-number">Trang {pagination.page + 1}</span>

              <button
                disabled={
                  (pagination.page + 1) * pagination.limit >= pagination.total
                }
                onClick={() => handlePageChange(pagination.page + 1)}
                className="pagination-btn"
              >
                ›
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      {isModalVisible && selectedAssignment && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <ScheduleIcon />
              <h2>Chi Tiết Phân Ca</h2>
              <button
                className="modal-close"
                onClick={() => setIsModalVisible(false)}
              >
                ×
              </button>
            </div>

            <div className="modal-content">
              {/* Employee Info */}
              <div className="info-section employee-info">
                <div className="section-header">
                  <GroupIcon />
                  <h3>Thông tin nhân viên</h3>
                </div>
                <div className="info-grid">
                  <div className="info-item">
                    <label>Họ tên:</label>
                    <span>{selectedAssignment.employee.full_name}</span>
                  </div>
                  <div className="info-item">
                    <label>Mã NV:</label>
                    <span>{selectedAssignment.employee.code}</span>
                  </div>
                  <div className="info-item">
                    <label>Phòng ban:</label>
                    <span>{selectedAssignment.employee.department}</span>
                  </div>
                  <div className="info-item">
                    <label>Chức vụ:</label>
                    <span>{selectedAssignment.employee.position || "-"}</span>
                  </div>
                </div>
              </div>

              {/* Shift Info */}
              <div className="info-section shift-info">
                <div className="section-header">
                  <ScheduleIcon />
                  <h3>Thông tin ca làm việc</h3>
                </div>
                <div className="info-grid">
                  <div className="info-item">
                    <label>Ngày làm việc:</label>
                    <span>{selectedAssignment.assignment_date_display}</span>
                  </div>
                  <div className="info-item">
                    <label>Ca làm việc:</label>
                    <span>
                      {selectedAssignment.shift.name} (
                      {selectedAssignment.shift.code})
                    </span>
                  </div>
                  <div className="info-item">
                    <label>Giờ làm:</label>
                    <span>
                      <TimeIcon />
                      {selectedAssignment.shift.start_time} -{" "}
                      {selectedAssignment.shift.end_time}
                    </span>
                  </div>
                  <div className="info-item">
                    <label>Tổng giờ:</label>
                    <span>{selectedAssignment.shift.total_hours} giờ</span>
                  </div>
                </div>
              </div>

              {/* Additional Info */}
              <div className="info-section additional-info">
                <div className="section-header">
                  <CalendarIcon />
                  <h3>Thông tin bổ sung</h3>
                </div>
                <div className="info-grid">
                  <div className="info-item">
                    <label>Loại ca:</label>
                    <span
                      className={`chip chip-${selectedAssignment.assignment_type}`}
                    >
                      {selectedAssignment.assignment_type_display}
                    </span>
                  </div>
                  <div className="info-item">
                    <label>Trạng thái:</label>
                    <span className={`chip chip-${selectedAssignment.status}`}>
                      {selectedAssignment.status_display}
                    </span>
                  </div>
                </div>
              </div>

              {/* Notes */}
              {selectedAssignment.notes && (
                <div className="info-section">
                  <label>Ghi chú:</label>
                  <div className="notes-content">
                    {selectedAssignment.notes}
                  </div>
                </div>
              )}

              {/* System Info */}
              <div className="info-section system-info">
                <h4>Thông tin hệ thống</h4>
                <div className="info-grid">
                  <div className="info-item">
                    <label>Ngày tạo:</label>
                    <span>
                      {moment(selectedAssignment.created_at).format(
                        "DD/MM/YYYY HH:mm"
                      )}
                    </span>
                  </div>
                  <div className="info-item">
                    <label>Ngày cập nhật:</label>
                    <span>
                      {moment(selectedAssignment.updated_at).format(
                        "DD/MM/YYYY HH:mm"
                      )}
                    </span>
                  </div>
                  {selectedAssignment.approved_by && (
                    <div className="info-item">
                      <label>Người duyệt:</label>
                      <span>{selectedAssignment.approved_by}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button
                className="btn btn-outline"
                onClick={() => setIsModalVisible(false)}
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShiftAssignmentData;

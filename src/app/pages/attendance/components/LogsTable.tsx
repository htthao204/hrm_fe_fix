import { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  CircularProgress,
  Alert,
} from "@mui/material";

import PaginationComponent from "../../../components/pagination";
import TableComponent from "../../../components/table";
import TimeEditModal from "./TimeEditModal.jsx";
import "./LogsTable.css";
import { attendanceLogApi } from "../../../../api/attendanceLogApi.js";

// Định nghĩa các cột
const columns = [
  {
    id: "stt",
    label: "STT",
    minWidth: 60,
    render: (value, row, index) => index + 1,
  },
  {
    id: "log_time",
    label: "Thời gian",
    minWidth: 160,
    render: (row) => new Date(row.log_time).toLocaleString("vi-VN"),
  },
  {
    id: "employee_name",
    label: "Nhân viên",
    minWidth: 150,
    render: (row) => row.employee?.fullName || row.employeeName || "—",
  },
  {
    id: "email",
    label: "Email",
    minWidth: 200,
    render: (row) => row.employee?.email || "—",
  },
  {
    id: "department",
    label: "Bộ phận",
    minWidth: 120,
    render: (row) => {
      if (row.employee?.department) return row.employee.department;
      if (row.employee?.departmentId)
        return `Phòng ${row.employee.departmentId}`;
      return "—";
    },
  },
  {
    id: "source",
    label: "Nguồn",
    minWidth: 160,
    render: (row) => {
      const sourceMap = {
        DEVICE: "Thiết bị",
        FACE_RECOGNITION: "Nhận diện khuôn mặt",
        MANUAL: "Thủ công",
        MOBILE: "Điện thoại",
      };
      return sourceMap[row.source] || row.source || "—";
    },
  },
  {
    id: "status",
    label: "Trạng thái",
    minWidth: 120,
    render: (row) => {
      const statusMap = {
        SUCCESS: { label: "Thành công", className: "normal" },
        FAILED: { label: "Thất bại", className: "forgot" },
        LATE: { label: "Đi muộn", className: "forgot" },
        EARLY: { label: "Về sớm", className: "forgot" },
      };
      const statusInfo = statusMap[row.status] || {
        label: row.status,
        className: "forgot",
      };

      return (
        <span className={`status ${statusInfo.className}`}>
          {statusInfo.label}
        </span>
      );
    },
  },
  {
    id: "action",
    label: "Hành động",
    minWidth: 120,
    render: (row) =>
      row.action === "CHECKIN" ? (
        <span className="status normal">Check-in</span>
      ) : (
        <span className="status forgot">Check-out</span>
      ),
  },
  {
    id: "location",
    label: "Địa điểm",
    minWidth: 150,
    render: (row) => row.location || "—",
  },
];

export default function LogsTable() {
  const [logs, setLogs] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [openModal, setOpenModal] = useState(false);
  const [editRow, setEditRow] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter state
  const [filters, setFilters] = useState({
    employeeName: "",
    action: "",
    status: "",
    source: "",
    startDate: "",
    endDate: "",
  });

  // Gọi API lấy dữ liệu với phân trang
  const loadLogs = async (
    pageNum: number = page,
    pageSizeNum: number = pageSize
  ) => {
    setLoading(true);
    setError(null);

    try {
      const response = await attendanceLogApi.getAllPaging(
        pageNum,
        pageSizeNum,
        filters
      );

      console.log("API Response:", response.data);

      if (response.data.success) {
        const logsData = response.data.data || [];
        setLogs(logsData);
        setTotal(response.data.totalItem || logsData.length);
      } else {
        throw new Error(response.data.errorMessage || "Failed to load logs");
      }
    } catch (err: any) {
      console.error("Lỗi lấy logs:", err);
      setError(
        err.response?.data?.errorMessage || err.message || "Lỗi kết nối server"
      );
      setLogs([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  // Load data khi component mount
  useEffect(() => {
    loadLogs(1, pageSize);
  }, []);

  // Load data khi page, pageSize hoặc filters thay đổi
  useEffect(() => {
    loadLogs(page, pageSize);
  }, [page, pageSize, filters]);

  const handleEdit = (row) => {
    setEditRow(row);
    setOpenModal(true);
  };

  const handleDelete = async (row) => {
    if (!window.confirm("Bạn có chắc muốn xóa bản ghi chấm công này?")) {
      return;
    }

    try {
      await attendanceLogApi.delete(row.id);
      // Reload data after delete
      await loadLogs(page, pageSize);
    } catch (err: any) {
      console.error("Lỗi xóa bản ghi:", err);
      setError(err.response?.data?.errorMessage || "Xóa thất bại");
    }
  };

  const handleUpdateSuccess = () => {
    setOpenModal(false);
    setEditRow(null);
    // Reload data after successful update
    loadLogs(page, pageSize);
  };

  // Xử lý thay đổi filter
  const handleFilterChange = (newFilters: any) => {
    setFilters(newFilters);
    setPage(1); // Reset về trang 1 khi filter thay đổi
  };

  if (loading && logs.length === 0) {
    return (
      <Box className="logs-card loading">
        <CircularProgress />
        <Typography sx={{ mt: 2 }}>Đang tải dữ liệu...</Typography>
      </Box>
    );
  }

  return (
    <Box className="logs-card">
      <Box className="logs-card-header">
        <Box className="card-title">
          {/* Giả sử bạn có LogIcon component */}
          <Box
            sx={{
              width: 20,
              height: 20,
              bgcolor: "#FFFFFF",
              borderRadius: 1,
              mr: 1,
            }}
          />
          <Typography variant="h6" component="h3">
            Nhật ký chấm công
          </Typography>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Filter Controls - có thể thêm sau */}
      {/* <LogsFilter 
        filters={filters}
        onFilterChange={handleFilterChange}
      /> */}

      <Box className="table-controls">
        <FormControl className="page-size-selector" size="small">
          <InputLabel>Bản ghi</InputLabel>
          <Select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            label="Bản ghi"
          >
            {[5, 10, 20, 30, 40, 50].map((n) => (
              <MenuItem key={n} value={n}>
                {n}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <Typography className="records-text">
          Hiển thị {logs.length} / {total} bản ghi
        </Typography>
      </Box>

      <Box className="table-container">
        <TableComponent
          columns={columns}
          data={logs}
          onEdit={handleEdit}
          onDelete={handleDelete}
          className="attendance-table"
          style={{ minHeight: 400 }}
        />
      </Box>

      {total > 0 && (
        <Box className="pagination-container">
          <PaginationComponent
            page={page}
            pageSize={pageSize}
            total={total}
            onChange={setPage}
          />
        </Box>
      )}

      {!loading && logs.length === 0 && (
        <Box sx={{ textAlign: "center", py: 4 }}>
          <Typography variant="h6" color="text.secondary">
            Không có bản ghi chấm công nào
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Hãy thử thay đổi bộ lọc hoặc kiểm tra lại dữ liệu
          </Typography>
        </Box>
      )}

      <TimeEditModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        row={editRow}
        onSuccess={handleUpdateSuccess}
      />
    </Box>
  );
}

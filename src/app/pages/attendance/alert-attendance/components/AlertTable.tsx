import { useMemo, useState } from "react";
import {
  Box,
  Chip,
  IconButton,
  Tooltip,
  Menu,
  MenuItem,
  Alert,
  Typography,
} from "@mui/material";
import {
  CheckCircle,
  Pending,
  Edit,
  Delete,
  Warning,
  Error,
  Info,
  MarkEmailRead,
  MoreVert,
} from "@mui/icons-material";
import TableComponent from "../../../../components/table";
import PaginationComponent from "../../../../components/pagination";
import "./AlertTable.css";
import type { AttendanceAlert } from "../../../../../types/alertAttendanceType";
interface AlertTableProps {
  data: AttendanceAlert[];
  page: number;
  pageSize: number;
  total: number;
  onMarkAsRead: (alert: AttendanceAlert) => void;
  onUpdateStatus: (alert: AttendanceAlert, newStatus: string) => void;
  onAddNote: (alert: AttendanceAlert, note: string) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

// Dữ liệu mẫu cho bảng cảnh báo
const sampleAlertData: AttendanceAlert[] = [
  {
    id: 1,
    employeeName: "Nguyễn Văn A",
    department: "Kinh doanh",
    alertType: "Đi muộn nghiêm trọng",
    title: "Đi muộn quá 30 phút",
    description: "Nhân viên đi muộn hơn 30 phút trong 3 ngày liên tiếp",
    severity: "Critical",
    alertDate: "2024-01-15T08:45:00",
    isRead: false,
    status: "Chưa xử lý",
    data: {
      lateMinutes: 45,
      expectedHours: 8,
      actualHours: 7.25,
      consecutiveDays: 3,
    },
    notes: "",
  },
  {
    id: 2,
    employeeName: "Trần Thị B",
    department: "Kỹ thuật",
    alertType: "Về sớm thường xuyên",
    title: "Về sớm nhiều lần",
    description: "Nhân viên về sớm nhiều hơn 30 phút trong tuần",
    severity: "Warning",
    alertDate: "2024-01-15T16:25:00",
    isRead: false,
    status: "Chưa xử lý",
    data: {
      earlyMinutes: 35,
      expectedHours: 8,
      actualHours: 7.5,
      timesThisWeek: 4,
    },
    notes: "",
  },
  {
    id: 3,
    employeeName: "Lê Văn C",
    department: "Nhân sự",
    alertType: "Thiếu check-in",
    title: "Không check-in buổi sáng",
    description: "Nhân viên không check-in vào ca sáng",
    severity: "Warning",
    alertDate: "2024-01-16T10:30:00",
    isRead: true,
    status: "Đang xử lý",
    data: {
      missingCheckin: true,
      expectedHours: 8,
      actualHours: 0,
      shift: "Ca sáng",
    },
    notes: "Đã liên hệ, nhân viên báo lỗi hệ thống",
  },
  {
    id: 4,
    employeeName: "Phạm Thị D",
    department: "Kế toán",
    alertType: "Làm thêm giờ",
    title: "OT vượt quá giới hạn",
    description: "Làm thêm giờ vượt quá 20h/tuần",
    severity: "Critical",
    alertDate: "2024-01-16T22:15:00",
    isRead: false,
    status: "Chưa xử lý",
    data: {
      overtimeHours: 25,
      expectedHours: 40,
      actualHours: 65,
      week: "15/01/2024 - 21/01/2024",
    },
    notes: "",
  },
  {
    id: 5,
    employeeName: "Hoàng Văn E",
    department: "Marketing",
    alertType: "Giờ làm không đủ",
    title: "Thiếu giờ làm tuần",
    description: "Tổng giờ làm không đủ 40h/tuần",
    severity: "Info",
    alertDate: "2024-01-17T17:00:00",
    isRead: true,
    status: "Đã xử lý",
    data: {
      expectedHours: 40,
      actualHours: 32,
      missingHours: 8,
      week: "15/01/2024 - 21/01/2024",
    },
    notes: "Nhân viên nghỉ phép có phép",
  },
  {
    id: 6,
    employeeName: "Vũ Thị F",
    department: "Kinh doanh",
    alertType: "Check-out trùng lặp",
    title: "Check-out nhiều lần",
    description: "Phát hiện check-out nhiều lần trong ngày",
    severity: "Warning",
    alertDate: "2024-01-17T18:30:00",
    isRead: false,
    status: "Chưa xử lý",
    data: {
      duplicateCheckout: true,
      checkoutCount: 3,
      expectedHours: 8,
      actualHours: 11,
    },
    notes: "",
  },
  {
    id: 7,
    employeeName: "Đặng Văn G",
    department: "Kỹ thuật",
    alertType: "Làm việc cuối tuần",
    title: "Làm việc ngày nghỉ",
    description: "Check-in vào ngày thứ 7",
    severity: "Info",
    alertDate: "2024-01-13T09:15:00",
    isRead: true,
    status: "Đã xử lý",
    data: {
      weekendWork: true,
      dayOfWeek: "Saturday",
      expectedHours: 0,
      actualHours: 8,
    },
    notes: "Làm thêm dự án khẩn cấp, đã được phê duyệt",
  },
  {
    id: 8,
    employeeName: "Bùi Thị H",
    department: "Nhân sự",
    alertType: "Không check-out",
    title: "Quên check-out",
    description: "Nhân viên không check-out sau giờ làm",
    severity: "Warning",
    alertDate: "2024-01-18T20:45:00",
    isRead: false,
    status: "Đang xử lý",
    data: {
      missingCheckout: true,
      expectedHours: 8,
      actualHours: 8,
      lastCheckin: "2024-01-18T08:00:00",
    },
    notes: "Đang xác minh với nhân viên",
  },
  {
    id: 9,
    employeeName: "Ngô Văn I",
    department: "Kế toán",
    alertType: "Giờ làm bất thường",
    title: "Check-in ngoài giờ",
    description: "Check-in vào lúc 6:00 sáng",
    severity: "Info",
    alertDate: "2024-01-19T06:00:00",
    isRead: true,
    status: "Đã xử lý",
    data: {
      earlyCheckin: true,
      checkinTime: "06:00",
      expectedCheckin: "08:00",
      actualHours: 10,
    },
    notes: "Nhân viên đi sớm để hoàn thành báo cáo",
  },
  {
    id: 10,
    employeeName: "Lý Thị K",
    department: "Marketing",
    alertType: "Nghỉ không phép",
    title: "Vắng mặt không báo trước",
    description: "Nhân viên không đến làm mà không thông báo",
    severity: "Critical",
    alertDate: "2024-01-19T10:00:00",
    isRead: false,
    status: "Chưa xử lý",
    data: {
      absentWithoutLeave: true,
      expectedHours: 8,
      actualHours: 0,
      date: "2024-01-19",
    },
    notes: "",
  },
];

export default function AlertTable({
  data,
  page,
  pageSize,
  total,
  onMarkAsRead,
  onUpdateStatus,
  onAddNote,
  onPageChange,
  onPageSizeChange,
}: AlertTableProps) {
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedAlert, setSelectedAlert] = useState<AttendanceAlert | null>(
    null
  );

  // Sử dụng dữ liệu mẫu nếu data rỗng (cho mục đích demo)
  const displayData = data && data.length > 0 ? data : sampleAlertData;
  const displayTotal = data && data.length > 0 ? total : sampleAlertData.length;

  // Định nghĩa columns cho bảng cảnh báo
  const alertColumns = [
    {
      id: "statusIndicator",
      label: "",
      sortable: false,
      width: 40,
      render: (_: any, row: AttendanceAlert) =>
        !row.isRead ? (
          <Box
            sx={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              backgroundColor: "#f44336",
              animation: "pulse 2s infinite",
            }}
          />
        ) : null,
    },
    {
      id: "severity",
      label: "Mức độ",
      sortable: true,
      width: 100,
      render: (value: string) => (
        <Chip
          label={value}
          color={
            value === "Critical"
              ? "error"
              : value === "Warning"
              ? "warning"
              : "info"
          }
          size="small"
          icon={
            value === "Critical" ? (
              <Error />
            ) : value === "Warning" ? (
              <Warning />
            ) : (
              <Info />
            )
          }
          className={`severity-${value.toLowerCase()}`}
        />
      ),
    },
    {
      id: "employeeName",
      label: "Nhân viên",
      sortable: true,
      width: 150,
      render: (value: string, row: AttendanceAlert) => (
        <Box>
          <Typography variant="body2" fontWeight="medium">
            {value}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {row.department}
          </Typography>
        </Box>
      ),
    },
    {
      id: "alertType",
      label: "Loại cảnh báo",
      sortable: true,
      width: 160,
    },
    {
      id: "title",
      label: "Tiêu đề",
      sortable: true,
      width: 200,
      render: (value: string, row: AttendanceAlert) => (
        <Tooltip title={row.description} arrow>
          <Typography
            variant="body2"
            className={!row.isRead ? "unread-text" : ""}
            sx={{
              fontWeight: !row.isRead ? 600 : 400,
            }}
          >
            {value}
          </Typography>
        </Tooltip>
      ),
    },
    {
      id: "alertDate",
      label: "Thời gian",
      sortable: true,
      width: 120,
      render: (value: string) => (
        <Box>
          <Typography variant="body2">
            {new Date(value).toLocaleDateString("vi-VN")}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {new Date(value).toLocaleTimeString("vi-VN", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </Typography>
        </Box>
      ),
    },
    {
      id: "data",
      label: "Chi tiết",
      sortable: false,
      width: 150,
      render: (value: any) => (
        <Box sx={{ fontSize: "12px", lineHeight: 1.4 }}>
          {value.expectedHours && (
            <div>Giờ dự kiến: {value.expectedHours}h</div>
          )}
          {value.actualHours && (
            <div
              style={{
                color:
                  value.actualHours < value.expectedHours
                    ? "#f44336"
                    : "#4caf50",
              }}
            >
              Thực tế: {value.actualHours}h
            </div>
          )}
          {value.lateMinutes > 0 && (
            <div style={{ color: "#f44336" }}>Muộn: {value.lateMinutes}p</div>
          )}
          {value.earlyMinutes > 0 && (
            <div style={{ color: "#ff9800" }}>
              Về sớm: {value.earlyMinutes}p
            </div>
          )}
          {value.overtimeHours > 0 && (
            <div style={{ color: "#9c27b0" }}>OT: {value.overtimeHours}h</div>
          )}
          {value.missingHours && (
            <div style={{ color: "#f44336" }}>Thiếu: {value.missingHours}h</div>
          )}
          {value.consecutiveDays && (
            <div>Liên tiếp: {value.consecutiveDays} ngày</div>
          )}
        </Box>
      ),
    },
    {
      id: "status",
      label: "Trạng thái",
      sortable: true,
      width: 120,
      render: (value: string) => (
        <Chip
          label={value}
          color={
            value === "Đã xử lý"
              ? "success"
              : value === "Đang xử lý"
              ? "primary"
              : "warning"
          }
          size="small"
          className={`status-${value.toLowerCase().replace(" ", "-")}`}
        />
      ),
    },
    {
      id: "actions",
      label: "Thao tác",
      width: 120,
      render: (_: any, row: AttendanceAlert) => (
        <Box sx={{ display: "flex", gap: 0.5 }} className="action-buttons">
          {!row.isRead && (
            <Tooltip title="Đánh dấu đã đọc">
              <IconButton
                size="small"
                color="info"
                onClick={() => handleMarkAsRead(row)}
              >
                <MarkEmailRead fontSize="small" />
              </IconButton>
            </Tooltip>
          )}

          <Tooltip title="Thêm ghi chú">
            <IconButton
              size="small"
              color="primary"
              onClick={() => handleAddNote(row)}
            >
              <Edit fontSize="small" />
            </IconButton>
          </Tooltip>

          <IconButton size="small" onClick={(e) => handleMenuOpen(e, row)}>
            <MoreVert fontSize="small" />
          </IconButton>
        </Box>
      ),
    },
  ];

  // Xử lý sự kiện mẫu nếu không được cung cấp
  const handleMarkAsRead = (alert: AttendanceAlert) => {
    if (onMarkAsRead) {
      onMarkAsRead(alert);
    } else {
      console.log(`Đánh dấu đã đọc: ${alert.title}`);
      alert(`Đã đánh dấu cảnh báo "${alert.title}" là đã đọc`);
    }
  };

  const handleUpdateStatus = (alert: AttendanceAlert, newStatus: string) => {
    if (onUpdateStatus) {
      onUpdateStatus(alert, newStatus);
    } else {
      console.log(`Cập nhật trạng thái: ${alert.title} -> ${newStatus}`);
      alert(
        `Đã cập nhật trạng thái cảnh báo "${alert.title}" thành: ${newStatus}`
      );
    }
  };

  const handleAddNote = (alert: AttendanceAlert) => {
    if (onAddNote) {
      const note = window.prompt("Nhập ghi chú:", alert.notes || "");
      if (note !== null) {
        onAddNote(alert, note);
      }
    } else {
      const note = window.prompt("Nhập ghi chú:", alert.notes || "");
      if (note !== null) {
        console.log(`Thêm ghi chú cho ${alert.title}: ${note}`);
        alert(`Đã thêm ghi chú cho cảnh báo "${alert.title}": ${note}`);
      }
    }
  };

  const handleMenuOpen = (
    event: React.MouseEvent<HTMLElement>,
    alert: AttendanceAlert
  ) => {
    setAnchorEl(event.currentTarget);
    setSelectedAlert(alert);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedAlert(null);
  };

  const handleMarkAsReadMenu = () => {
    if (selectedAlert && !selectedAlert.isRead) {
      handleMarkAsRead(selectedAlert);
    }
    handleMenuClose();
  };

  const handleUpdateStatusMenu = (status: string) => {
    if (selectedAlert) {
      handleUpdateStatus(selectedAlert, status);
    }
    handleMenuClose();
  };

  const handleAddNoteMenu = () => {
    if (selectedAlert) {
      handleAddNote(selectedAlert);
    }
    handleMenuClose();
  };

  // Sắp xếp
  const sortedData = useMemo((): AttendanceAlert[] => {
    let list = [...displayData];
    if (sortColumn) {
      list.sort((a: AttendanceAlert, b: AttendanceAlert) => {
        const isAsc = sortDirection === "asc";
        const aValue = a[sortColumn as keyof AttendanceAlert];
        const bValue = b[sortColumn as keyof AttendanceAlert];

        if (aValue < bValue) return isAsc ? -1 : 1;
        if (aValue > bValue) return isAsc ? 1 : -1;
        return 0;
      });
    }
    return list;
  }, [displayData, sortColumn, sortDirection]);

  const handleSort = (columnId: string): void => {
    if (sortColumn === columnId) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(columnId);
      setSortDirection("asc");
    }
  };

  // Hiển thị trạng thái empty
  if (displayData.length === 0) {
    return (
      <Box className="alert-table-empty">
        <div className="empty-state">
          <Info sx={{ fontSize: 64, color: "#ccc", mb: 2 }} />
          <Typography variant="h5" gutterBottom>
            Không có cảnh báo nào
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Tất cả cảnh báo đã được xử lý hoặc không có cảnh báo nào phù hợp với
            bộ lọc
          </Typography>
        </div>
      </Box>
    );
  }

  return (
    <Box className="alert-table-wrapper">
      <Box className="alert-table-container">
        <TableComponent
          columns={alertColumns}
          data={sortedData}
          sortColumn={sortColumn || undefined}
          sortDirection={sortDirection}
          onSort={handleSort}
          style={{ minWidth: "1400px" }}
          className="alert-table"
          rowClassName={(row) => (!row.isRead ? "unread-row" : "")}
        />
      </Box>

      <Box className="alert-pagination">
        <PaginationComponent
          page={page}
          pageSize={pageSize}
          total={displayTotal}
          onChange={onPageChange}
        />
      </Box>

      {/* Context Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        PaperProps={{
          elevation: 3,
          sx: { minWidth: 180 },
        }}
      >
        {selectedAlert && !selectedAlert.isRead && (
          <MenuItem onClick={handleMarkAsReadMenu}>
            <MarkEmailRead sx={{ mr: 1, fontSize: 20, color: "info.main" }} />
            Đánh dấu đã đọc
          </MenuItem>
        )}
        <MenuItem onClick={() => handleUpdateStatusMenu("Chưa xử lý")}>
          <Pending sx={{ mr: 1, fontSize: 20, color: "warning.main" }} />
          Chưa xử lý
        </MenuItem>
        <MenuItem onClick={() => handleUpdateStatusMenu("Đang xử lý")}>
          <Pending sx={{ mr: 1, fontSize: 20, color: "primary.main" }} />
          Đang xử lý
        </MenuItem>
        <MenuItem onClick={() => handleUpdateStatusMenu("Đã xử lý")}>
          <CheckCircle sx={{ mr: 1, fontSize: 20, color: "success.main" }} />
          Đã xử lý
        </MenuItem>
        <MenuItem onClick={handleAddNoteMenu}>
          <Edit sx={{ mr: 1, fontSize: 20, color: "primary.main" }} />
          Thêm ghi chú
        </MenuItem>
      </Menu>
    </Box>
  );
}

// Export dữ liệu mẫu để sử dụng ở nơi khác
export { sampleAlertData };

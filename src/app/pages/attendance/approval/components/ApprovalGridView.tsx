import { useMemo, useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Chip,
  IconButton,
  Typography,
  Grid,
  Menu,
  MenuItem,
} from "@mui/material";
import {
  MoreVert,
  Check,
  Close,
  Visibility,
  AccessTime,
  Person,
  Business,
  Event,
} from "@mui/icons-material";
import PaginationComponent from "../../../../components/pagination";
import type { AttendanceRecord } from "../../../../../types/attendanceTypes";

interface ApprovalGridViewProps {
  data: AttendanceRecord[];
  page: number;
  pageSize: number;
  total: number;
  onApprove: (record: AttendanceRecord) => void;
  onReject: (record: AttendanceRecord) => void;
  onViewDetail: (record: AttendanceRecord) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export default function ApprovalGridView({
  data,
  page,
  pageSize,
  total,
  onApprove,
  onReject,
  onViewDetail,
  onPageChange,
  onPageSizeChange,
}: ApprovalGridViewProps) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedRecord, setSelectedRecord] = useState<AttendanceRecord | null>(
    null
  );

  const handleMenuOpen = (
    event: React.MouseEvent<HTMLElement>,
    record: AttendanceRecord
  ) => {
    setAnchorEl(event.currentTarget);
    setSelectedRecord(record);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedRecord(null);
  };

  const handleApprove = () => {
    if (selectedRecord) {
      onApprove(selectedRecord);
    }
    handleMenuClose();
  };

  const handleReject = () => {
    if (selectedRecord) {
      onReject(selectedRecord);
    }
    handleMenuClose();
  };

  const handleViewDetail = () => {
    if (selectedRecord) {
      onViewDetail(selectedRecord);
    }
    handleMenuClose();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Đã phê duyệt":
        return "success";
      case "Từ chối":
        return "error";
      case "Chờ phê duyệt":
        return "warning";
      default:
        return "default";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("vi-VN");
  };

  const formatTime = (timeString: string) => {
    return timeString; // Giữ nguyên định dạng HH:mm
  };

  // Sắp xếp dữ liệu theo thời gian (mới nhất đầu tiên)
  const sortedData = useMemo(() => {
    return [...data].sort(
      (a, b) => new Date(b.workDate).getTime() - new Date(a.workDate).getTime()
    );
  }, [data]);

  return (
    <>
      {/* Grid view */}
      <Box className="approval-grid-container">
        <Grid container spacing={2}>
          {sortedData.map((record) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={record.id}>
              <Card
                className="approval-card"
                sx={{
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  transition: "all 0.2s ease-in-out",
                  border: `1px solid ${
                    record.status === "Đã phê duyệt"
                      ? "#4caf50"
                      : record.status === "Từ chối"
                      ? "#f44336"
                      : "#ff9800"
                  }20`,
                  "&:hover": {
                    boxShadow: 3,
                    transform: "translateY(-2px)",
                  },
                }}
              >
                {/* Card Header với menu */}
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    p: 2,
                    pb: 1,
                  }}
                >
                  <Box>
                    <Typography variant="h6" component="h3" noWrap>
                      {record.employeeName}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ display: "flex", alignItems: "center", mt: 0.5 }}
                    >
                      <Business sx={{ fontSize: 16, mr: 0.5 }} />
                      {record.department}
                    </Typography>
                  </Box>

                  <IconButton
                    size="small"
                    onClick={(e) => handleMenuOpen(e, record)}
                    disabled={record.status !== "Chờ phê duyệt"}
                  >
                    <MoreVert />
                  </IconButton>
                </Box>

                <CardContent sx={{ flexGrow: 1, pt: 1 }}>
                  {/* Ngày và ca làm việc */}
                  <Box sx={{ mb: 2 }}>
                    <Typography
                      variant="body2"
                      sx={{ display: "flex", alignItems: "center", mb: 0.5 }}
                    >
                      <Event
                        sx={{ fontSize: 16, mr: 1, color: "primary.main" }}
                      />
                      <strong>Ngày:</strong> &nbsp;{formatDate(record.workDate)}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{ display: "flex", alignItems: "center" }}
                    >
                      <AccessTime
                        sx={{ fontSize: 16, mr: 1, color: "primary.main" }}
                      />
                      <strong>Ca:</strong> &nbsp;{record.shiftName}
                    </Typography>
                  </Box>

                  {/* Thời gian checkin/checkout */}
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      <strong>Check-in:</strong> {formatTime(record.checkIn)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      <strong>Check-out:</strong>{" "}
                      {formatTime(record.checkOut || "--:--")}
                    </Typography>
                  </Box>

                  {/* Tổng giờ làm */}
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2">
                      <strong>Tổng giờ:</strong> {record.totalHours}h
                    </Typography>
                    {record.overtimeHours > 0 && (
                      <Typography variant="body2" color="secondary.main">
                        <strong>OT:</strong> +{record.overtimeHours}h
                      </Typography>
                    )}
                  </Box>

                  {/* Trạng thái */}
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <Chip
                      label={record.status}
                      color={getStatusColor(record.status) as any}
                      size="small"
                      variant={
                        record.status === "Chờ phê duyệt"
                          ? "outlined"
                          : "filled"
                      }
                    />

                    {/* Action buttons luôn hiển thị */}
                    <Box sx={{ display: "flex", gap: 0.5 }}>
                      <IconButton
                        size="small"
                        color="info"
                        onClick={() => onViewDetail(record)}
                        title="Xem chi tiết"
                      >
                        <Visibility fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="success"
                        onClick={() => onApprove(record)}
                        disabled={record.status !== "Chờ phê duyệt"}
                        title="Phê duyệt"
                      >
                        <Check fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => onReject(record)}
                        disabled={record.status !== "Chờ phê duyệt"}
                        title="Từ chối"
                      >
                        <Close fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>

                  {/* Ghi chú (nếu có) */}
                  {record.notes && (
                    <Box
                      sx={{ mt: 2, p: 1, bgcolor: "grey.50", borderRadius: 1 }}
                    >
                      <Typography variant="caption" color="text.secondary">
                        <strong>Ghi chú:</strong> {record.notes}
                      </Typography>
                    </Box>
                  )}

                  {/* Lý do từ chối (nếu có) */}
                  {record.rejectionReason && (
                    <Box
                      sx={{
                        mt: 1,
                        p: 1,
                        bgcolor: "error.light",
                        borderRadius: 1,
                      }}
                    >
                      <Typography variant="caption" color="error.dark">
                        <strong>Lý do từ chối:</strong> {record.rejectionReason}
                      </Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Hiển thị khi không có dữ liệu */}
        {sortedData.length === 0 && (
          <Box
            sx={{
              textAlign: "center",
              py: 8,
              color: "text.secondary",
            }}
          >
            <Typography variant="h6">Không có bản ghi chấm công nào</Typography>
            <Typography variant="body2">
              Hãy thử thay đổi bộ lọc hoặc tạo bản ghi mới
            </Typography>
          </Box>
        )}
      </Box>

      {/* Pagination */}
      <Box className="approval-grid-pagination">
        <PaginationComponent
          page={page}
          pageSize={pageSize}
          total={total}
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
          sx: { minWidth: 140 },
        }}
      >
        <MenuItem onClick={handleViewDetail}>
          <Visibility sx={{ mr: 1, fontSize: 20 }} />
          Xem chi tiết
        </MenuItem>
        <MenuItem
          onClick={handleApprove}
          disabled={selectedRecord?.status !== "Chờ phê duyệt"}
        >
          <Check sx={{ mr: 1, fontSize: 20, color: "success.main" }} />
          Phê duyệt
        </MenuItem>
        <MenuItem
          onClick={handleReject}
          disabled={selectedRecord?.status !== "Chờ phê duyệt"}
        >
          <Close sx={{ mr: 1, fontSize: 20, color: "error.main" }} />
          Từ chối
        </MenuItem>
      </Menu>
    </>
  );
}

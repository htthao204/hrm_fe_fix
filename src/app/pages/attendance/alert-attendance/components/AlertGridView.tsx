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
  Tooltip,
} from "@mui/material";
import {
  MoreVert,
  CheckCircle,
  Pending,
  Edit,
  MarkEmailRead,
  Warning,
  Error,
  Info,
  AccessTime,
} from "@mui/icons-material";
import PaginationComponent from "../../../../components/pagination";

import "./AlertGridView.css";
import type { AttendanceAlert } from "../../../../../types/alertAttendanceType";

interface AlertGridViewProps {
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

export default function AlertGridView({
  data,
  page,
  pageSize,
  total,
  onMarkAsRead,
  onUpdateStatus,
  onAddNote,
  onPageChange,
  onPageSizeChange,
}: AlertGridViewProps) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedAlert, setSelectedAlert] = useState<AttendanceAlert | null>(
    null
  );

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
      onMarkAsRead(selectedAlert);
    }
    handleMenuClose();
  };

  const handleUpdateStatus = (status: string) => {
    if (selectedAlert) {
      onUpdateStatus(selectedAlert, status);
    }
    handleMenuClose();
  };

  const handleAddNoteMenu = () => {
    if (selectedAlert) {
      const note = window.prompt("Nhập ghi chú:", selectedAlert.notes || "");
      if (note !== null) {
        onAddNote(selectedAlert, note);
      }
    }
    handleMenuClose();
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "Critical":
        return <Error sx={{ color: "#f44336" }} />;
      case "Warning":
        return <Warning sx={{ color: "#ff9800" }} />;
      case "Info":
        return <Info sx={{ color: "#2196f3" }} />;
      default:
        return <Info />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "Critical":
        return "#f44336";
      case "Warning":
        return "#ff9800";
      case "Info":
        return "#2196f3";
      default:
        return "#757575";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Đã xử lý":
        return "success";
      case "Đang xử lý":
        return "primary";
      case "Chưa xử lý":
        return "warning";
      default:
        return "default";
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString("vi-VN"),
      time: date.toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
  };

  // Sắp xếp dữ liệu theo thời gian (mới nhất đầu tiên) và chưa đọc lên đầu
  const sortedData = useMemo(() => {
    return [...data].sort((a, b) => {
      // Ưu tiên chưa đọc lên đầu
      if (!a.isRead && b.isRead) return -1;
      if (a.isRead && !b.isRead) return 1;

      // Sau đó sắp xếp theo thời gian (mới nhất đầu tiên)
      return new Date(b.alertDate).getTime() - new Date(a.alertDate).getTime();
    });
  }, [data]);

  return (
    <>
      {/* Grid view */}
      <Box className="alert-grid-container">
        <Grid container spacing={2}>
          {sortedData.map((alert) => {
            const formattedDate = formatDate(alert.alertDate);

            return (
              <Grid item xs={12} sm={6} md={4} lg={3} key={alert.id}>
                <Card
                  className={`alert-card ${
                    !alert.isRead ? "unread-alert" : ""
                  }`}
                  sx={{
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    transition: "all 0.2s ease-in-out",
                    border: `2px solid ${getSeverityColor(alert.severity)}20`,
                    borderLeft: `4px solid ${getSeverityColor(alert.severity)}`,
                    "&:hover": {
                      boxShadow: 3,
                      transform: "translateY(-2px)",
                    },
                  }}
                >
                  {/* Card Header */}
                  <CardContent sx={{ flexGrow: 1, p: 2, pb: 1 }}>
                    {/* Header với severity và menu */}
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        mb: 2,
                      }}
                    >
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        {getSeverityIcon(alert.severity)}
                        <Chip
                          label={alert.severity}
                          size="small"
                          sx={{
                            backgroundColor: getSeverityColor(alert.severity),
                            color: "white",
                            fontWeight: "bold",
                          }}
                        />
                      </Box>

                      <IconButton
                        size="small"
                        onClick={(e) => handleMenuOpen(e, alert)}
                      >
                        <MoreVert />
                      </IconButton>
                    </Box>

                    {/* Employee info */}
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="h6" component="h3" noWrap>
                        {alert.employeeName}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {alert.department}
                      </Typography>
                    </Box>

                    {/* Alert content */}
                    <Box sx={{ mb: 2 }}>
                      <Typography
                        variant="subtitle2"
                        color="text.primary"
                        gutterBottom
                      >
                        {alert.alertType}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mb: 1 }}
                      >
                        {alert.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {alert.description}
                      </Typography>
                    </Box>

                    {/* Alert data */}
                    {alert.data && (
                      <Box
                        sx={{
                          mb: 2,
                          p: 1,
                          bgcolor: "grey.50",
                          borderRadius: 1,
                        }}
                      >
                        <Typography variant="caption" component="div">
                          {alert.data.expectedHours && (
                            <div>
                              Giờ dự kiến:{" "}
                              <strong>{alert.data.expectedHours}h</strong>
                            </div>
                          )}
                          {alert.data.actualHours && (
                            <div
                              style={{
                                color:
                                  alert.data.actualHours <
                                  (alert.data.expectedHours || 0)
                                    ? "#f44336"
                                    : "#4caf50",
                              }}
                            >
                              Thực tế:{" "}
                              <strong>{alert.data.actualHours}h</strong>
                            </div>
                          )}
                          {alert.data.lateMinutes > 0 && (
                            <div style={{ color: "#f44336" }}>
                              Muộn: <strong>{alert.data.lateMinutes}p</strong>
                            </div>
                          )}
                          {alert.data.earlyMinutes > 0 && (
                            <div style={{ color: "#ff9800" }}>
                              Về sớm:{" "}
                              <strong>{alert.data.earlyMinutes}p</strong>
                            </div>
                          )}
                        </Typography>
                      </Box>
                    )}

                    {/* Time and status */}
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <Box>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ display: "flex", alignItems: "center" }}
                        >
                          <AccessTime sx={{ fontSize: 14, mr: 0.5 }} />
                          {formattedDate.date} {formattedDate.time}
                        </Typography>
                      </Box>

                      <Chip
                        label={alert.status}
                        color={getStatusColor(alert.status) as any}
                        size="small"
                      />
                    </Box>
                  </CardContent>

                  {/* Action buttons */}
                  <Box
                    sx={{
                      p: 2,
                      pt: 0,
                      display: "flex",
                      gap: 1,
                      justifyContent: "flex-end",
                    }}
                  >
                    {!alert.isRead && (
                      <Tooltip title="Đánh dấu đã đọc">
                        <IconButton
                          size="small"
                          color="info"
                          onClick={() => onMarkAsRead(alert)}
                        >
                          <MarkEmailRead fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}

                    <Tooltip title="Thêm ghi chú">
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => {
                          const note = window.prompt(
                            "Nhập ghi chú:",
                            alert.notes || ""
                          );
                          if (note !== null) {
                            onAddNote(alert, note);
                          }
                        }}
                      >
                        <Edit fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </Card>
              </Grid>
            );
          })}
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
            <Info sx={{ fontSize: 64, color: "#ccc", mb: 2 }} />
            <Typography variant="h6">Không có cảnh báo nào</Typography>
            <Typography variant="body2">
              Tất cả cảnh báo đã được xử lý
            </Typography>
          </Box>
        )}
      </Box>

      {/* Pagination */}
      <Box className="alert-grid-pagination">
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
          sx: { minWidth: 160 },
        }}
      >
        {selectedAlert && !selectedAlert.isRead && (
          <MenuItem onClick={handleMarkAsReadMenu}>
            <MarkEmailRead sx={{ mr: 1, fontSize: 20, color: "info.main" }} />
            Đánh dấu đã đọc
          </MenuItem>
        )}
        <MenuItem onClick={() => handleUpdateStatus("Chưa xử lý")}>
          <Pending sx={{ mr: 1, fontSize: 20, color: "warning.main" }} />
          Chưa xử lý
        </MenuItem>
        <MenuItem onClick={() => handleUpdateStatus("Đang xử lý")}>
          <Pending sx={{ mr: 1, fontSize: 20, color: "primary.main" }} />
          Đang xử lý
        </MenuItem>
        <MenuItem onClick={() => handleUpdateStatus("Đã xử lý")}>
          <CheckCircle sx={{ mr: 1, fontSize: 20, color: "success.main" }} />
          Đã xử lý
        </MenuItem>
        <MenuItem onClick={handleAddNoteMenu}>
          <Edit sx={{ mr: 1, fontSize: 20, color: "primary.main" }} />
          Thêm ghi chú
        </MenuItem>
      </Menu>
    </>
  );
}

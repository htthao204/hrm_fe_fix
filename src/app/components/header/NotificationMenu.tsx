// components/NotificationMenu.tsx
import * as React from "react";
import {
  Menu,
  MenuItem,
  Typography,
  Badge,
  IconButton,
  Box,
  CircularProgress,
  Alert,
  Snackbar,
  Chip,
  Divider,
  Avatar,
  ListItemIcon,
  Button,
} from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";
import MarkEmailReadIcon from "@mui/icons-material/MarkEmailRead";
import VisibilityIcon from "@mui/icons-material/Visibility";
import CelebrationIcon from "@mui/icons-material/Celebration";
import WarningIcon from "@mui/icons-material/Warning";
import ErrorIcon from "@mui/icons-material/Error";
import ScheduleIcon from "@mui/icons-material/Schedule";
import PaidIcon from "@mui/icons-material/Paid";
import SettingsIcon from "@mui/icons-material/Settings";
import BeachAccessIcon from "@mui/icons-material/BeachAccess";

import { useNavigate } from "react-router-dom";

import {
  notificationApi,
  handleGetUnreadNotifications,
  handleMarkAsRead,
  handleMarkAllAsRead,
  handleGetUnreadCount,
} from "../../../api/notificationApi";
import { useAuth } from "../../contexts/AuthContext";

interface NotificationMenuProps {
  onViewAllNotifications?: () => void;
}

interface Notification {
  id: string;
  title: string;
  message: string;
  notification_type: string;
  priority: string;
  is_read: boolean;
  action_url?: string;
  action_label?: string;
  created_at: string;
}

export default function NotificationMenu({
  onViewAllNotifications,
}: NotificationMenuProps) {
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const [notifications, setNotifications] = React.useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = React.useState(0);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [snackbarOpen, setSnackbarOpen] = React.useState(false);
  const [snackbarMessage, setSnackbarMessage] = React.useState("");

  const { user } = useAuth();
  const navigate = useNavigate();
  const isOpen = Boolean(anchorEl);

  // Load notifications khi mở menu
  const loadNotifications = async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      setError(null);

      // Load thông báo chưa đọc
      const unreadNotifications = await handleGetUnreadNotifications(user.id);
      setNotifications(unreadNotifications);

      // Load số lượng chưa đọc
      const count = await handleGetUnreadCount(user.id);
      setUnreadCount(count);
    } catch (err: any) {
      console.error("Lỗi khi tải thông báo:", err);
      setError("Không thể tải thông báo");
      setSnackbarMessage("Lỗi khi tải thông báo");
      setSnackbarOpen(true);
    } finally {
      setLoading(false);
    }
  };

  // Format thời gian
  const formatTime = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return "Vừa xong";
    if (diffMins < 60) return `${diffMins} phút trước`;
    if (diffHours < 24) return `${diffHours} giờ trước`;
    if (diffDays < 7) return `${diffDays} ngày trước`;

    return date.toLocaleDateString("vi-VN");
  };

  // Mở menu và load data
  const handleMenuOpen = async (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
    await loadNotifications();
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setError(null);
  };

  // Xử lý click thông báo
  const handleNotificationClick = async (notification: Notification) => {
    if (!user?.id) return;

    try {
      // Đánh dấu đã đọc
      await handleMarkAsRead(notification.id, user.id);

      // Cập nhật local state
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === notification.id ? { ...n, is_read: true } : n
        )
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));

      // Nếu có action_url thì điều hướng
      if (notification.action_url) {
        window.location.href = notification.action_url;
      }

      handleMenuClose();
    } catch (err: any) {
      console.error("Lỗi khi đánh dấu đã đọc:", err);
      setSnackbarMessage("Lỗi khi cập nhật thông báo");
      setSnackbarOpen(true);
    }
  };

  // Đánh dấu tất cả đã đọc
  const handleMarkAllAsReadClick = async () => {
    if (!user?.id) return;

    try {
      await handleMarkAllAsRead(user.id);

      // Cập nhật local state
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);

      setSnackbarMessage("Đã đánh dấu tất cả là đã đọc");
      setSnackbarOpen(true);
    } catch (err: any) {
      console.error("Lỗi khi đánh dấu tất cả đã đọc:", err);
      setSnackbarMessage("Lỗi khi đánh dấu tất cả đã đọc");
      setSnackbarOpen(true);
    }
  };

  const handleViewAllNotifications = () => {
    handleMenuClose();
    navigate("/employee/notifications");
  };

  const getNotificationIcon = (type: string) => {
    const iconProps = { sx: { fontSize: 20 } };

    switch (type) {
      case "success":
        return <CelebrationIcon {...iconProps} color="success" />;
      case "warning":
        return <WarningIcon {...iconProps} color="warning" />;
      case "error":
        return <ErrorIcon {...iconProps} color="error" />;
      case "celebration":
        return <CelebrationIcon {...iconProps} color="success" />;
      case "attendance":
        return <ScheduleIcon {...iconProps} color="primary" />;
      case "leave":
        return <BeachAccessIcon {...iconProps} color="info" />;
      case "payroll":
        return <PaidIcon {...iconProps} color="secondary" />;
      case "system":
        return <SettingsIcon {...iconProps} color="action" />;
      case "reminder":
        return <ScheduleIcon {...iconProps} color="warning" />;
      default:
        return <NotificationsIcon {...iconProps} color="action" />;
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case "success":
      case "celebration":
        return "success";
      case "warning":
      case "reminder":
        return "warning";
      case "error":
        return "error";
      case "attendance":
        return "primary";
      case "leave":
        return "info";
      case "payroll":
        return "secondary";
      default:
        return "default";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "error";
      case "high":
        return "warning";
      case "medium":
        return "info";
      case "low":
        return "default";
      default:
        return "default";
    }
  };

  return (
    <>
      {/* Notification Button */}
      <IconButton
        size="large"
        aria-label={`show ${unreadCount} new notifications`}
        aria-controls="notification-menu"
        aria-haspopup="true"
        onClick={handleMenuOpen}
        className="header-action-btn"
        disabled={loading}
      >
        <Badge
          badgeContent={unreadCount}
          color="error"
          sx={{
            "& .MuiBadge-badge": {
              fontSize: "0.7rem",
              height: "18px",
              minWidth: "18px",
              border: "2px solid white",
            },
          }}
        >
          {loading ? (
            <CircularProgress size={24} color="inherit" />
          ) : (
            <NotificationsIcon
              sx={{
                color: "primary.main",
                transition: "color 0.2s ease",
              }}
            />
          )}
        </Badge>
      </IconButton>

      {/* Notification Menu */}
      <Menu
        anchorEl={anchorEl}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
        id="notification-menu"
        keepMounted
        open={isOpen}
        onClose={handleMenuClose}
        sx={{
          "& .MuiPaper-root": {
            width: 420,
            maxHeight: 560,
            borderRadius: 3,
            boxShadow: "0 16px 48px rgba(0,0,0,0.15)",
            border: "1px solid",
            borderColor: "divider",
            overflow: "hidden",
          },
        }}
      >
        {/* Header */}
        <Box
          sx={{
            p: 2,
            borderBottom: 1,
            borderColor: "divider",

            color: "primary.main",
          }}
        >
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: unreadCount > 0 ? 1 : 0,
            }}
          >
            <Typography
              variant="h6"
              sx={{
                fontWeight: "bold",
                fontSize: "1rem",
                display: "flex",
                alignItems: "center",
                gap: 1,
              }}
            >
              <NotificationsIcon sx={{ fontSize: 20 }} />
              Thông báo
            </Typography>
            {unreadCount > 0 && (
              <Chip
                label={`${unreadCount} mới`}
                size="small"
                sx={{
                  backgroundColor: "rgba(255,255,255,0.25)",
                  color: "white",
                  fontWeight: "bold",
                  fontSize: "0.75rem",
                  backdropFilter: "blur(10px)",
                }}
              />
            )}
          </Box>

          {unreadCount > 0 && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                {unreadCount} thông báo chưa đọc
              </Typography>
              <Button
                startIcon={<MarkEmailReadIcon />}
                onClick={handleMarkAllAsReadClick}
                size="small"
                sx={{
                  color: "white",
                  borderColor: "rgba(255,255,255,0.3)",
                  "&:hover": {
                    backgroundColor: "rgba(255,255,255,0.1)",
                    borderColor: "rgba(255,255,255,0.5)",
                  },
                  minWidth: "auto",
                  fontSize: "0.75rem",
                }}
                variant="outlined"
              >
                Đánh dấu tất cả đã đọc
              </Button>
            </Box>
          )}
        </Box>

        {/* Notification List */}
        <Box sx={{ maxHeight: 400, overflowY: "auto" }}>
          {loading ? (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                py: 2,
              }}
            >
              <CircularProgress size={32} />
            </Box>
          ) : error ? (
            <Box sx={{ p: 3 }}>
              <Alert severity="error" sx={{ borderRadius: 2 }}>
                {error}
              </Alert>
            </Box>
          ) : notifications.length === 0 ? (
            <Box sx={{ textAlign: "center", p: 4 }}>
              <Avatar
                sx={{
                  width: 64,
                  height: 64,
                  mx: "auto",
                  mb: 2,
                  backgroundColor: "grey.100",
                  color: "grey.400",
                }}
              >
                <NotificationsIcon sx={{ fontSize: 32 }} />
              </Avatar>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                Không có thông báo
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Tất cả thông báo của bạn sẽ xuất hiện ở đây
              </Typography>
            </Box>
          ) : (
            notifications.slice(0, 6).map((notification, index) => (
              <Box key={notification.id}>
                <MenuItem
                  onClick={() => handleNotificationClick(notification)}
                  sx={{
                    p: 2,
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 2,
                    backgroundColor: notification.is_read
                      ? "transparent"
                      : "primary.50",
                    transition: "all 0.2s ease",
                    "&:hover": {
                      backgroundColor: "primary.100",
                    },
                    borderLeft: notification.is_read ? "none" : "4px solid",
                    borderColor: "primary.main",
                    position: "relative",
                    whiteSpace: "normal",
                    wordWrap: "break-word",
                    overflowWrap: "break-word",
                  }}
                >
                  {/* Notification Icon */}
                  <Avatar
                    sx={{
                      width: 40,
                      height: 40,
                      backgroundColor: `${getNotificationColor(
                        notification.notification_type
                      )}.light`,
                      color: `${getNotificationColor(
                        notification.notification_type
                      )}.dark`,
                      flexShrink: 0,
                    }}
                  >
                    {getNotificationIcon(notification.notification_type)}
                  </Avatar>

                  {/* Content */}
                  <Box
                    sx={{
                      flex: 1,
                      minWidth: 0,
                      width: "100%",
                    }}
                  >
                    {/* Header */}
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        mb: 1,
                        gap: 1,
                        width: "100%",
                      }}
                    >
                      <Typography
                        variant="subtitle2"
                        sx={{
                          fontWeight: notification.is_read ? 600 : 700,
                          color: "text.primary",
                          lineHeight: 1.3,
                          flex: 1,
                          wordWrap: "break-word",
                          overflowWrap: "break-word",
                          whiteSpace: "normal",
                        }}
                      >
                        {notification.title}
                      </Typography>
                      {!notification.is_read && (
                        <Box
                          sx={{
                            width: 8,
                            height: 8,
                            borderRadius: "50%",
                            backgroundColor: "primary.main",
                            flexShrink: 0,
                            mt: 0.5,
                          }}
                        />
                      )}
                    </Box>

                    {/* Message */}
                    <Typography
                      variant="body2"
                      sx={{
                        color: "text.secondary",
                        lineHeight: 1.4,
                        mb: 1.5,
                        display: "-webkit-box",
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                        wordWrap: "break-word",
                        overflowWrap: "break-word",
                        whiteSpace: "normal",
                      }}
                    >
                      {notification.message}
                    </Typography>

                    {/* Footer */}
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: 1,
                        width: "100%",
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          gap: 1,
                          flexWrap: "wrap",
                          flex: 1,
                        }}
                      >
                        <Chip
                          label={notification.notification_type}
                          size="small"
                          color={getNotificationColor(
                            notification.notification_type
                          )}
                          variant="outlined"
                          sx={{
                            fontSize: "0.65rem",
                            height: 20,
                            maxWidth: "100px",
                            "& .MuiChip-label": {
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            },
                          }}
                        />
                        <Chip
                          label={notification.priority}
                          size="small"
                          color={getPriorityColor(notification.priority)}
                          sx={{
                            fontSize: "0.65rem",
                            height: 20,
                            maxWidth: "80px",
                            "& .MuiChip-label": {
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            },
                          }}
                        />
                      </Box>
                      <Typography
                        variant="caption"
                        sx={{
                          color: "text.secondary",
                          fontSize: "0.7rem",
                          flexShrink: 0,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {formatTime(notification.created_at)}
                      </Typography>
                    </Box>

                    {/* Action Button */}
                    {notification.action_label && (
                      <Box sx={{ mt: 1.5 }}>
                        <Button
                          size="small"
                          variant="outlined"
                          color="primary"
                          sx={{
                            fontSize: "0.75rem",
                            py: 0.25,
                            px: 1.5,
                            minWidth: "auto",
                            whiteSpace: "nowrap",
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (notification.action_url) {
                              window.location.href = notification.action_url;
                            }
                          }}
                        >
                          {notification.action_label}
                        </Button>
                      </Box>
                    )}
                  </Box>
                </MenuItem>
                {index < notifications.length - 1 && index < 5 && (
                  <Divider sx={{ my: 0 }} />
                )}
              </Box>
            ))
          )}
        </Box>

        {/* Footer - View All */}
        {notifications.length > 0 && (
          <>
            <Box sx={{ p: 2 }}>
              <Button
                fullWidth
                variant="contained"
                onClick={handleViewAllNotifications}
                startIcon={<VisibilityIcon />}
                sx={{
                  borderRadius: 2,
                  fontWeight: 600,
                  fontSize: "0.9rem",
                }}
              >
                Xem tất cả thông báo ({notifications.length})
              </Button>
            </Box>
          </>
        )}
      </Menu>

      {/* Snackbar for messages */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={4000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={() => setSnackbarOpen(false)}
          severity="success"
          sx={{
            width: "100%",
            borderRadius: 2,
            boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
          }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </>
  );
}

// src/pages/employee/NotificationsPage.tsx
import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemButton,
  Chip,
  Button,
  Grid,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  Badge,
  CircularProgress,
  IconButton,
  Tooltip,
} from "@mui/material";
import {
  Notifications,
  NotificationsActive,
  Campaign,
  Info,
  Warning,
  CheckCircle,
  Delete,
  MarkEmailRead,
  Refresh,
  Error as ErrorIcon,
} from "@mui/icons-material";

import PageToolbar from "../../../../components/PageToolbar";
import "./NotificationsPage.css";
import { useAuth } from "../../../../contexts/AuthContext";
import {
  notificationApi,
  handleGetUserNotifications,
  handleMarkAsRead,
  handleMarkAllAsRead,
  handleGetUnreadCount,
  refreshUnreadCount,
} from "../../../../../api/notificationApi";

// Extended interface for frontend display
interface FrontendNotification extends Notification {
  category_display?: string;
  type_display?: string;
}

const NotificationsPage: React.FC = () => {
  const { employee } = useAuth();
  const [notifications, setNotifications] = useState<FrontendNotification[]>(
    []
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedNotification, setSelectedNotification] =
    useState<FrontendNotification | null>(null);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [unreadCount, setUnreadCount] = useState(0);
  const [markingAsRead, setMarkingAsRead] = useState<string | null>(null);

  // Map notification_type to display category
  const getCategoryDisplay = (notificationType: string): string => {
    const categoryMap: Record<string, string> = {
      system: "Hệ thống",
      attendance: "Chấm công",
      payroll: "Lương",
      leave: "Nghỉ phép",
      overtime: "Tăng ca",
      contract: "Hợp đồng",
      warning: "Cảnh báo",
      reminder: "Nhắc nhở",
      announcement: "Thông báo",
      task: "Công việc",
    };
    return categoryMap[notificationType] || "Chung";
  };

  // Map priority to display type and color
  const getTypeDisplay = (
    priority: string
  ): { type: string; color: "info" | "warning" | "error" | "success" } => {
    const typeMap: Record<
      string,
      { type: string; color: "info" | "warning" | "error" | "success" }
    > = {
      low: { type: "Thông tin", color: "info" },
      medium: { type: "Thông báo", color: "info" },
      high: { type: "Quan trọng", color: "warning" },
      urgent: { type: "Khẩn cấp", color: "error" },
    };
    return typeMap[priority] || { type: "Thông tin", color: "info" };
  };

  const getTypeIcon = (priority: string) => {
    const typeInfo = getTypeDisplay(priority);
    switch (typeInfo.color) {
      case "info":
        return <Info color="info" />;
      case "warning":
        return <Warning color="warning" />;
      case "error":
        return <ErrorIcon color="error" />;
      case "success":
        return <CheckCircle color="success" />;
      default:
        return <Campaign color="action" />;
    }
  };

  const getCategoryColor = (notificationType: string) => {
    const colorMap: Record<
      string,
      | "primary"
      | "secondary"
      | "success"
      | "info"
      | "warning"
      | "error"
      | "default"
    > = {
      system: "info",
      attendance: "primary",
      payroll: "success",
      leave: "secondary",
      overtime: "warning",
      contract: "primary",
      warning: "error",
      reminder: "warning",
      announcement: "info",
      task: "secondary",
    };
    return colorMap[notificationType] || "default";
  };

  const fetchNotifications = async () => {
    if (!employee?.id) {
      setError("Không tìm thấy thông tin nhân viên");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const userNotifications = await handleGetUserNotifications(employee.id, {
        is_read: filter === "unread" ? false : undefined,
      });

      // Transform data for frontend display
      const transformedNotifications: FrontendNotification[] =
        userNotifications.map((notif) => ({
          ...notif,
          category_display: getCategoryDisplay(notif.notification_type),
          type_display: getTypeDisplay(notif.priority).type,
        }));

      setNotifications(transformedNotifications);
    } catch (error: any) {
      console.error("Lỗi khi tải thông báo:", error);
      setError(
        error.response?.data?.errorMessage ||
          "Không thể tải danh sách thông báo"
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchUnreadCount = async () => {
    if (!employee?.id) return;

    try {
      const count = await handleGetUnreadCount(employee.id);
      setUnreadCount(count);
    } catch (error) {
      console.error("Lỗi khi lấy số lượng thông báo chưa đọc:", error);
    }
  };

  const markAsRead = async (notificationId: number) => {
    if (!employee?.id) return;

    setMarkingAsRead(notificationId.toString());

    try {
      await handleMarkAsRead(notificationId, employee.id);

      // Update local state
      setNotifications((prev) =>
        prev.map((notif) =>
          notif.id === notificationId ? { ...notif, is_read: true } : notif
        )
      );

      // Refresh unread count
      await fetchUnreadCount();

      // If viewing unread only, remove from list
      if (filter === "unread") {
        setNotifications((prev) =>
          prev.filter((notif) => notif.id !== notificationId)
        );
      }
    } catch (error) {
      console.error("Lỗi khi đánh dấu đã đọc:", error);
      setError("Không thể đánh dấu thông báo là đã đọc");
    } finally {
      setMarkingAsRead(null);
    }
  };

  const markAllAsRead = async () => {
    if (!employee?.id) return;

    try {
      await handleMarkAllAsRead(employee.id);

      // Update all notifications to read
      setNotifications((prev) =>
        prev.map((notif) => ({ ...notif, is_read: true }))
      );

      // Refresh unread count
      setUnreadCount(0);
    } catch (error) {
      console.error("Lỗi khi đánh dấu tất cả đã đọc:", error);
      setError("Không thể đánh dấu tất cả thông báo là đã đọc");
    }
  };

  const deleteNotification = async (notificationId: number) => {
    try {
      await notificationApi.delete(notificationId);

      // Remove from local state
      setNotifications((prev) =>
        prev.filter((notif) => notif.id !== notificationId)
      );
      setSelectedNotification(null);

      // Refresh unread count if needed
      if (!notifications.find((n) => n.id === notificationId)?.is_read) {
        await fetchUnreadCount();
      }
    } catch (error) {
      console.error("Lỗi khi xóa thông báo:", error);
      setError("Không thể xóa thông báo");
    }
  };

  const handleNotificationClick = (notification: FrontendNotification) => {
    setSelectedNotification(notification);

    // Mark as read if not already read
    if (!notification.is_read && employee?.id) {
      markAsRead(notification.id);
    }
  };

  const handleFilterChange = (newFilter: "all" | "unread") => {
    setFilter(newFilter);
  };

  const filteredNotifications = notifications.filter(
    (notif) => filter === "all" || !notif.is_read
  );

  useEffect(() => {
    if (employee?.id) {
      fetchNotifications();
      fetchUnreadCount();
    }
  }, [employee?.id, filter]);

  // Real-time refresh every 30 seconds
  useEffect(() => {
    if (!employee?.id) return;

    const interval = setInterval(() => {
      refreshUnreadCount(employee.id, (count) => {
        setUnreadCount(count);
      });
    }, 30000);

    return () => clearInterval(interval);
  }, [employee?.id]);

  return (
    <Box className="notifications-container">
      <PageToolbar
        breadcrumbs={[
          { label: "Trang chủ", href: "/" },
          { label: "Thông báo", active: true },
        ]}
        actions={
          <Box display="flex" gap={2} alignItems="center">
            <Tooltip title="Làm mới">
              <IconButton
                onClick={fetchNotifications}
                disabled={loading}
                color="primary"
              >
                <Refresh />
              </IconButton>
            </Tooltip>

            {unreadCount > 0 && (
              <Button
                variant="contained"
                startIcon={<MarkEmailRead />}
                onClick={markAllAsRead}
                disabled={loading}
              >
                Đánh dấu tất cả đã đọc
              </Button>
            )}
          </Box>
        }
      />

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Notifications List */}
      <Card>
        <CardContent>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb={3}
          >
            <Typography variant="h5" color="primary">
              <Notifications sx={{ mr: 1, verticalAlign: "middle" }} />
              Danh sách thông báo
            </Typography>

            <Box display="flex" gap={1}>
              <Chip
                label="Tất cả"
                variant={filter === "all" ? "filled" : "outlined"}
                onClick={() => handleFilterChange("all")}
                color="primary"
              />
              <Chip
                label={`Chưa đọc (${unreadCount})`}
                variant={filter === "unread" ? "filled" : "outlined"}
                onClick={() => handleFilterChange("unread")}
                color="error"
              />
            </Box>
          </Box>

          {loading ? (
            <Box display="flex" justifyContent="center" py={4}>
              <CircularProgress />
            </Box>
          ) : (
            <List>
              {filteredNotifications.map((notification, index) => (
                <React.Fragment key={notification.id}>
                  <ListItem disablePadding>
                    <ListItemButton
                      onClick={() => handleNotificationClick(notification)}
                      selected={!notification.is_read}
                      disabled={markingAsRead === notification.id.toString()}
                    >
                      <ListItemIcon>
                        {markingAsRead === notification.id.toString() ? (
                          <CircularProgress size={24} />
                        ) : (
                          <Badge
                            color="error"
                            variant="dot"
                            invisible={notification.is_read || false}
                          >
                            {getTypeIcon(notification.priority)}
                          </Badge>
                        )}
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <Box
                            display="flex"
                            alignItems="center"
                            gap={1}
                            flexWrap="wrap"
                          >
                            <Typography
                              variant="body1"
                              fontWeight={
                                notification.is_read ? "normal" : "bold"
                              }
                              flex={1}
                            >
                              {notification.title}
                            </Typography>
                            <Chip
                              label={notification.category_display}
                              color={getCategoryColor(
                                notification.notification_type
                              )}
                              size="small"
                            />
                            <Chip
                              label={notification.type_display}
                              color={
                                getTypeDisplay(notification.priority).color
                              }
                              size="small"
                              variant="outlined"
                            />
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {notification.created_at
                                ? new Date(
                                    notification.created_at
                                  ).toLocaleDateString("vi-VN")
                                : "N/A"}
                            </Typography>
                          </Box>
                        }
                        secondary={
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                              display: "-webkit-box",
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: "vertical",
                              overflow: "hidden",
                            }}
                          >
                            {notification.message}
                          </Typography>
                        }
                      />
                    </ListItemButton>
                  </ListItem>
                  {index < filteredNotifications.length - 1 && <Divider />}
                </React.Fragment>
              ))}

              {filteredNotifications.length === 0 && (
                <ListItem>
                  <ListItemText
                    primary={
                      <Typography
                        variant="h6"
                        color="text.secondary"
                        textAlign="center"
                        sx={{ py: 4 }}
                      >
                        {filter === "unread"
                          ? "Không có thông báo chưa đọc"
                          : "Không có thông báo"}
                      </Typography>
                    }
                  />
                </ListItem>
              )}
            </List>
          )}
        </CardContent>
      </Card>

      {/* Notification Detail Dialog */}
      <Dialog
        open={!!selectedNotification}
        onClose={() => setSelectedNotification(null)}
        maxWidth="md"
        fullWidth
      >
        {selectedNotification && (
          <>
            <DialogTitle>
              <Box display="flex" alignItems="center" gap={1} flexWrap="wrap">
                {getTypeIcon(selectedNotification.priority)}
                <Typography variant="h5" flex={1}>
                  {selectedNotification.title}
                </Typography>
                <Chip
                  label={selectedNotification.category_display}
                  color={getCategoryColor(
                    selectedNotification.notification_type
                  )}
                />
                <Chip
                  label={selectedNotification.type_display}
                  color={getTypeDisplay(selectedNotification.priority).color}
                  variant="outlined"
                />
              </Box>
            </DialogTitle>

            <DialogContent>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                {selectedNotification.created_at
                  ? new Date(selectedNotification.created_at).toLocaleString(
                      "vi-VN"
                    )
                  : "N/A"}
              </Typography>

              <Typography
                variant="body1"
                sx={{ mt: 2, whiteSpace: "pre-line", lineHeight: 1.6 }}
              >
                {selectedNotification.message}
              </Typography>

              {selectedNotification.action_url && (
                <Box sx={{ mt: 2 }}>
                  <Typography
                    variant="body2"
                    color="primary"
                    fontWeight="medium"
                  >
                    Liên kết hành động:{" "}
                    {selectedNotification.action_label || "Xem chi tiết"}
                  </Typography>
                </Box>
              )}
            </DialogContent>

            <DialogActions sx={{ p: 3 }}>
              <Button
                startIcon={<Delete />}
                onClick={() => deleteNotification(selectedNotification.id)}
                color="error"
              >
                Xóa
              </Button>

              {selectedNotification.action_url && (
                <Button
                  variant="contained"
                  href={selectedNotification.action_url}
                  target="_blank"
                >
                  {selectedNotification.action_label || "Xem chi tiết"}
                </Button>
              )}

              <Button onClick={() => setSelectedNotification(null)}>
                Đóng
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
};

export default NotificationsPage;

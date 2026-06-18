// src/pages/holiday/components/HolidayDetail.tsx
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Chip,
  Divider,
  Grid,
  Card,
  Stack,
} from "@mui/material";
import {
  Event,
  CalendarMonth,
  CheckCircle,
  Cancel,
  Autorenew,
  Schedule,
  Update,
} from "@mui/icons-material";

export interface Holiday {
  id?: number;
  name: string;
  holidayDate: string;
  year: number;
  isRecurring: boolean;
  isActive: boolean;
  description?: string;
  type?: "national" | "company" | "school" | "family" | "other";
  createdAt?: string;
  updatedAt?: string;
}

interface HolidayDetailProps {
  open: boolean;
  onClose: () => void;
  holiday: Holiday | null;
  holidayTypes: Array<{
    value: string;
    label: string;
    icon: React.ReactNode;
    color: string;
  }>;
}

const HolidayDetail: React.FC<HolidayDetailProps> = ({
  open,
  onClose,
  holiday,
  holidayTypes,
}) => {
  if (!holiday) return null;

  const getTypeInfo = (type: string) =>
    holidayTypes.find((t) => t.value === type) ?? holidayTypes[0];

  const typeInfo = getTypeInfo(holiday.type || "national");

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("vi-VN", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("vi-VN", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const isPast = (date: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(date) < today;
  };

  const getStatusInfo = () => {
    if (!holiday.isActive) {
      return {
        color: "error" as const,
        text: "Đã vô hiệu hóa",
        icon: <Cancel />,
        bgColor: "#fee2e2",
        borderColor: "#fecaca",
      };
    }
    if (isPast(holiday.holidayDate)) {
      return {
        color: "default" as const,
        text: "Đã qua",
        icon: <CheckCircle />,
        bgColor: "#f3f4f6",
        borderColor: "#d1d5db",
      };
    }
    return {
      color: "success" as const,
      text: "Sắp tới",
      icon: <CheckCircle />,
      bgColor: "#d1fae5",
      borderColor: "#a7f3d0",
    };
  };

  const statusInfo = getStatusInfo();

  const getDaysUntil = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const holidayDate = new Date(holiday.holidayDate);
    const diffTime = holidayDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Hôm nay";
    if (diffDays === 1) return "Ngày mai";
    if (diffDays > 1) return `${diffDays} ngày nữa`;
    if (diffDays === -1) return "Hôm qua";
    return `${Math.abs(diffDays)} ngày trước`;
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
          overflow: "hidden",
        },
      }}
    >
      {/* Header với gradient */}
      <Box
        sx={{
          background: "#3b61bf",
          color: "white",
          p: 2,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
          <Box
            sx={{
              width: 60,
              height: 60,
              borderRadius: "50%",
              background: "rgba(255,255,255,0.2)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backdropFilter: "blur(10px)",
            }}
          >
            <Event sx={{ fontSize: 32, color: "white" }} />
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography
              sx={{ fontSize: "1.125rem", fontWeight: "700" }} // 18px
              gutterBottom
            >
              {holiday.name}
            </Typography>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                flexWrap: "wrap",
              }}
            >
              <Typography sx={{ opacity: 0.9, fontSize: "0.8rem" }}>
                {formatDate(holiday.holidayDate)}
              </Typography>
              <Chip
                label={getDaysUntil()}
                sx={{
                  background: "rgba(255,255,255,0.2)",
                  color: "white",
                  fontWeight: "bold",
                  border: "1px solid rgba(255,255,255,0.3)",
                  fontSize: "0.75rem", // 12px
                }}
                size="small"
              />
            </Box>
          </Box>
        </Box>

        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          <Chip
            icon={typeInfo.icon}
            label={typeInfo.label}
            sx={{
              background: "rgba(255,255,255,0.2)",
              color: "white",
              fontSize: "0.75rem", // 12px
              border: "1px solid rgba(255,255,255,0.3)",
              fontWeight: "bold",
              "& .MuiChip-icon": {
                color: "white",
                fontSize: "0.8rem", // 16px
              },
            }}
          />
          <Chip
            icon={statusInfo.icon}
            label={statusInfo.text}
            sx={{
              background: "rgba(255,255,255,0.2)",
              color: "white",
              border: "1px solid rgba(255,255,255,0.3)",
              fontWeight: "bold",
              fontSize: "0.75rem", // 12px
              "& .MuiChip-icon": {
                color: "white",
                fontSize: "0.8rem", // 16px
              },
            }}
          />
          <Chip
            icon={holiday.isRecurring ? <CheckCircle /> : <Cancel />}
            label={holiday.isRecurring ? "Lặp lại hàng năm" : "Không lặp lại"}
            sx={{
              background: "rgba(255,255,255,0.2)",
              color: "white",
              border: "1px solid rgba(255,255,255,0.3)",
              fontWeight: "bold",
              fontSize: "0.75rem", // 12px
              "& .MuiChip-icon": {
                color: "white",
                fontSize: "0.8rem", // 16px
              },
            }}
          />
        </Box>
      </Box>

      <DialogContent dividers sx={{ p: 0 }}>
        <Box
          sx={{
            p: 1,
            display: "flex",
            flexDirection: "row",
          }}
        >
          <Grid
            container
            sx={{
              width: "100%",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* Thông tin chính */}
            <Grid item xs={12} md={6} sx={{ flex: 1 }}>
              <Box className="detail-section">
                <Typography
                  sx={{
                    fontSize: "1.125rem",
                    fontWeight: "600",
                    color: "#1e40af",
                    borderBottom: "3px solid #3b82f6",
                    paddingBottom: 1,
                    mb: 2,
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                  }}
                  gutterBottom
                >
                  <Event /> Thông tin ngày lễ
                </Typography>

                <Stack spacing={2.5}>
                  <Box
                    sx={{
                      p: 1,
                      background: "white",
                      borderRadius: 3,
                      borderLeft: "4px solid #3b82f6",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                    }}
                  >
                    <Typography
                      color="text.secondary"
                      sx={{
                        mb: 1,
                        fontSize: "0.8rem",
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                      }}
                    >
                      <Event sx={{ fontSize: "0.8rem" }} />
                      Tên ngày lễ
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: "0.8rem",
                        fontWeight: "600",
                        color: "primary.main",
                      }}
                    >
                      {holiday.name}
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      p: 1,
                      background: "white",
                      borderRadius: 3,
                      borderLeft: "4px solid #10b981",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                    }}
                  >
                    <Typography
                      color="text.secondary"
                      sx={{
                        mb: 1,
                        fontSize: "0.8rem",
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                      }}
                    >
                      <CalendarMonth sx={{ fontSize: "0.8rem" }} />
                      Ngày diễn ra
                    </Typography>
                    <Typography
                      sx={{ fontSize: "0.8rem", fontWeight: "600" }}
                      color="success.main"
                    >
                      {formatDate(holiday.holidayDate)}
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      p: 1,
                      background: "white",
                      borderRadius: 3,
                      borderLeft: "4px solid #f59e0b",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                    }}
                  >
                    <Typography
                      color="text.secondary"
                      sx={{ mb: 1, fontSize: "0.8rem" }}
                    >
                      Năm
                    </Typography>
                    <Box
                      sx={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 1,
                        p: 1.5,
                        background:
                          "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
                        borderRadius: 2,
                        color: "white",
                        fontWeight: "bold",
                      }}
                    >
                      <CalendarMonth sx={{ fontSize: "0.8rem" }} /> {/* 16px */}
                      <Typography
                        sx={{ fontSize: "0.8rem", fontWeight: "700" }}
                      >
                        {" "}
                        {/* 16px */}
                        {holiday.year}
                      </Typography>
                    </Box>
                  </Box>
                </Stack>
              </Box>
            </Grid>

            {/* Thiết lập và trạng thái */}
            <Grid item xs={12} md={6} sx={{ flex: 1 }}>
              <Box className="detail-section">
                <Typography
                  sx={{
                    fontSize: "1.1rem",
                    fontWeight: "600",
                    color: "#1e40af",
                    borderBottom: "3px solid #3b82f6",
                    paddingBottom: 1,
                    mb: 2,
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                  }}
                  gutterBottom
                >
                  <Autorenew /> Thiết lập
                </Typography>

                <Stack spacing={2.5}>
                  <Box
                    sx={{
                      p: 2,
                      background: "white",
                      borderRadius: 3,
                      borderLeft: "4px solid #8b5cf6",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                    }}
                  >
                    <Typography
                      color="text.secondary"
                      sx={{
                        mb: 1,
                        fontSize: "0.8rem",
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                      }}
                    >
                      Loại ngày lễ
                    </Typography>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 2,
                        p: 1.5,
                        background: `${typeInfo.color}15`,
                        borderRadius: 2,
                        border: `1px solid ${typeInfo.color}30`,
                      }}
                    >
                      <Box sx={{ color: typeInfo.color, display: "flex" }}>
                        {typeInfo.icon}
                      </Box>
                      <Typography
                        sx={{ fontSize: "0.8rem", fontWeight: "600" }} // 16px
                        color={typeInfo.color}
                      >
                        {typeInfo.label}
                      </Typography>
                    </Box>
                  </Box>

                  <Box
                    sx={{
                      p: 2,
                      background: "white",
                      borderRadius: 3,
                      borderLeft: "4px solid #ec4899",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                    }}
                  >
                    <Typography
                      sx={{ fontSize: "0.8rem" }}
                      color="text.secondary"
                    >
                      Lặp lại hàng năm
                    </Typography>
                    <Chip
                      icon={holiday.isRecurring ? <CheckCircle /> : <Cancel />}
                      label={
                        holiday.isRecurring ? "Có lặp lại" : "Không lặp lại"
                      }
                      color={holiday.isRecurring ? "success" : "default"}
                      sx={{
                        fontWeight: "bold",
                        fontSize: "0.8rem", // 14px
                        padding: "8px 16px",
                        "& .MuiChip-icon": {
                          color: "inherit",
                          fontSize: "0.8rem", // 16px
                        },
                      }}
                    />
                  </Box>

                  <Box
                    sx={{
                      p: 2,
                      background: statusInfo.bgColor,
                      borderRadius: 3,
                      borderLeft: `4px solid ${statusInfo.borderColor}`,
                      boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                    }}
                  >
                    <Typography
                      sx={{ fontSize: "0.8rem" }} // 14px
                      color="text.secondary"
                    >
                      Trạng thái
                    </Typography>
                    <Chip
                      icon={statusInfo.icon}
                      label={statusInfo.text}
                      color={statusInfo.color}
                      sx={{
                        fontWeight: "bold",
                        fontSize: "0.8rem",
                        padding: "8px 16px",
                        "& .MuiChip-icon": {
                          color: "inherit",
                          fontSize: "0.8rem",
                        },
                      }}
                    />
                  </Box>
                </Stack>
              </Box>
            </Grid>

            {/* Mô tả */}
            {holiday.description && (
              <Grid item xs={12} md={6} sx={{ flex: 1 }}>
                <Box className="detail-section">
                  <Typography
                    sx={{
                      fontSize: "1.125rem", // 18px
                      fontWeight: "600",
                      color: "#1e40af",
                      borderBottom: "3px solid #3b82f6",
                      paddingBottom: 1,
                      mb: 2,
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                    }}
                    gutterBottom
                  >
                    <Event /> Mô tả
                  </Typography>
                  <Box
                    sx={{
                      p: 3,
                      background: "white",
                      borderRadius: 3,
                      border: "1px solid #e2e8f0",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                    }}
                  >
                    <Typography sx={{ fontSize: "0.8rem", lineHeight: 1.8 }}>
                      {" "}
                      {/* 16px */}
                      {holiday.description}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
            )}

            {/* Thông tin hệ thống */}
            {(holiday.createdAt || holiday.updatedAt) && (
              <Grid item xs={12}>
                <Box className="detail-section">
                  <Typography
                    sx={{
                      fontSize: "1.125rem", // 18px
                      fontWeight: "600",
                      color: "#1e40af",
                      borderBottom: "3px solid #3b82f6",
                      paddingBottom: 1,
                      mb: 2,
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                    }}
                    gutterBottom
                  >
                    <Update /> Thông tin hệ thống
                  </Typography>
                  <Grid container spacing={2}>
                    {holiday.createdAt && (
                      <Grid item xs={12} md={6}>
                        <Box
                          sx={{
                            p: 2,
                            background: "white",
                            borderRadius: 3,
                            border: "1px solid #e2e8f0",
                            boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                          }}
                        >
                          <Typography
                            sx={{ fontSize: "0.8rem" }} // 14px
                            color="text.secondary"
                            gutterBottom
                          >
                            <Schedule
                              sx={{
                                fontSize: "0.8rem", // 16px
                                mr: 1,
                                verticalAlign: "middle",
                              }}
                            />
                            Ngày tạo
                          </Typography>
                          <Typography
                            sx={{ fontSize: "0.8rem", fontWeight: "600" }} // 16px
                            fontFamily="monospace"
                          >
                            {formatDateTime(holiday.createdAt)}
                          </Typography>
                        </Box>
                      </Grid>
                    )}
                    {holiday.updatedAt && (
                      <Grid item xs={12} md={6}>
                        <Box
                          sx={{
                            p: 2,
                            background: "white",
                            borderRadius: 3,
                            border: "1px solid #e2e8f0",
                            boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                          }}
                        >
                          <Typography
                            sx={{ fontSize: "0.8rem" }} // 14px
                            color="text.secondary"
                            gutterBottom
                          >
                            <Update
                              sx={{
                                fontSize: "0.8rem", // 16px
                                mr: 1,
                                verticalAlign: "middle",
                              }}
                            />
                            Cập nhật lần cuối
                          </Typography>
                          <Typography
                            sx={{ fontSize: "0.8rem", fontWeight: "600" }} // 16px
                            fontFamily="monospace"
                          >
                            {formatDateTime(holiday.updatedAt)}
                          </Typography>
                        </Box>
                      </Grid>
                    )}
                  </Grid>
                </Box>
              </Grid>
            )}
          </Grid>
        </Box>
      </DialogContent>

      <DialogActions
        sx={{
          p: 3,
          borderTop: "1px solid #e2e8f0",
          background: "#f8fafc",
        }}
      >
        <Button
          onClick={onClose}
          variant="outlined"
          sx={{
            minWidth: 120,
            padding: "10px 24px",
            borderRadius: 2,
            fontWeight: "600",
            border: "2px solid #e2e8f0",
            color: "#64748b",
            fontSize: "0.8rem", // 16px
            "&:hover": {
              border: "2px solid #94a3b8",
              background: "transparent",
            },
          }}
        >
          Đóng
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default HolidayDetail;

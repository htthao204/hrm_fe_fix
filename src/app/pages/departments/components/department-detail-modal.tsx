import React from "react";
import {
  Modal,
  Card,
  Typography,
  Box,
  Chip,
  Button,
  Grid,
  Divider,
  Stack,
} from "@mui/material";
import {
  Business,
  People,
  Code,
  Description,
  Person,
  CheckCircle,
  Cancel,
  Close,
} from "@mui/icons-material";
import "./DepartmentDetailModal.css";
interface Department {
  id: number;
  name: string;
  code?: string;
  description?: string;
  is_active?: boolean;
  manager_id?: number;
  departmentManager?: {
    id: number;
    fullName: string;
    email: string;
    employeeCode: string;
  };
  employeeCount?: number;
  managerName?: string;
  statusText?: string;
}

interface DepartmentDetailModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  department: Department | null;
}

const DepartmentDetailModal = ({
  open,
  setOpen,
  department,
}: DepartmentDetailModalProps) => {
  if (!department) return null;

  return (
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: 2,
      }}
    >
      <Card
        sx={{
          width: 900,
          maxWidth: "95vw",
          maxHeight: "95vh",
          overflow: "auto",

          boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
        }}
      >
        {/* Header với gradient */}
        <Box
          sx={{
            p: 2,
            background: "#3b61bf",
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-between",
            color: "white",
          }}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: "row",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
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
                <Business sx={{ fontSize: 32, color: "white" }} />
              </Box>
              <Box>
                <Typography variant="h6" fontWeight="700" gutterBottom>
                  {department.name}
                </Typography>
                <Typography variant="h8" sx={{ opacity: 0.9 }}>
                  Mã phòng ban: {department.code || "Chưa có mã"}
                </Typography>
              </Box>
            </Box>

            <Chip
              icon={
                department.statusText === "Đang hoạt động" ? (
                  <CheckCircle />
                ) : (
                  <Cancel />
                )
              }
              label={department.statusText}
              color={
                department.statusText === "Đang hoạt động" ? "success" : "error"
              }
              sx={{
                background: "rgba(255,255,255,0.2)",
                backdropFilter: "blur(10px)",
                color: "white",
                fontWeight: "bold",
                fontSize: "0.7rem",
                border: "1px solid rgba(255,255,255,0.3)",
                "& .MuiChip-icon": {
                  color: "white",
                },
              }}
            />
          </Box>
          <Close onClick={() => setOpen(false)} />
        </Box>
        <Box sx={{ p: 3 }}>
          {/* Thông tin chính và nhân sự */}
          <Grid container spacing={4} sx={{ width: "100%" }}>
            {/* Cột 1: Thông tin chính */}
            <Grid item xs={12} md={6} sx={{ flex: 1 }}>
              <Box className="detail-section">
                <Typography
                  variant="h5"
                  gutterBottom
                  sx={{
                    color: "#1e40af",
                    borderBottom: "3px solid #3b82f6",
                    paddingBottom: 1,
                    mb: 3,
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                  }}
                >
                  <Business /> Thông tin phòng ban
                </Typography>

                <Stack spacing={2.5}>
                  <Box
                    sx={{
                      p: 2,
                      background: "white",
                      borderRadius: 3,
                      borderLeft: "4px solid #3b82f6",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                    }}
                  >
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        mb: 1,
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                      }}
                    >
                      <Business sx={{ fontSize: 18 }} />
                      Tên phòng ban
                    </Typography>
                    <Typography
                      variant="h6"
                      fontWeight="600"
                      color="primary.main"
                    >
                      {department.name}
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      p: 2,
                      background: "white",
                      borderRadius: 3,
                      borderLeft: "4px solid #10b981",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                    }}
                  >
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        mb: 1,
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                      }}
                    >
                      <Code sx={{ fontSize: 18 }} />
                      Mã phòng ban
                    </Typography>
                    <Typography
                      variant="h6"
                      fontWeight="600"
                      color="success.main"
                    >
                      {department.code || "Chưa có mã"}
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      p: 2,
                      background: "white",
                      borderRadius: 3,
                      borderLeft: "4px solid #f59e0b",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                    }}
                  >
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 1 }}
                    >
                      Trạng thái hoạt động
                    </Typography>
                    <Chip
                      icon={
                        department.statusText === "Đang hoạt động" ? (
                          <CheckCircle />
                        ) : (
                          <Cancel />
                        )
                      }
                      label={department.statusText}
                      color={
                        department.statusText === "Đang hoạt động"
                          ? "success"
                          : "error"
                      }
                      sx={{
                        fontWeight: "bold",
                        fontSize: "0.9rem",
                        padding: "8px 16px",
                        "& .MuiChip-icon": {
                          color: "inherit",
                        },
                      }}
                    />
                  </Box>
                </Stack>
              </Box>
            </Grid>

            {/* Cột 2: Thông tin nhân sự */}
            <Grid item xs={12} md={6} sx={{ flex: 1 }}>
              <Box className="detail-section">
                <Typography
                  variant="h5"
                  gutterBottom
                  sx={{
                    color: "#1e40af",
                    borderBottom: "3px solid #3b82f6",
                    paddingBottom: 1,
                    mb: 3,
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                  }}
                >
                  <People /> Thông tin nhân sự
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
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        mb: 1,
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                      }}
                    >
                      <Person sx={{ fontSize: 18 }} />
                      Trưởng phòng
                    </Typography>
                    <Typography
                      variant="h6"
                      fontWeight="600"
                      color="primary.main"
                    >
                      {department.managerName || "Chưa có trưởng phòng"}
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      p: 3,
                      background:
                        "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                      borderRadius: 3,
                      color: "white",
                      textAlign: "center",
                      boxShadow: "0 8px 25px rgba(102, 126, 234, 0.3)",
                    }}
                  >
                    <Typography variant="h2" fontWeight="bold" gutterBottom>
                      {department.employeeCount || 0}
                    </Typography>
                    <Typography variant="h6" sx={{ opacity: 0.9 }}>
                      Nhân viên
                    </Typography>
                  </Box>

                  {department.departmentManager && (
                    <Box
                      sx={{
                        p: 2.5,
                        background:
                          "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                        borderRadius: 3,
                        color: "white",
                        boxShadow: "0 8px 25px rgba(16, 185, 129, 0.3)",
                      }}
                    >
                      <Typography variant="h6" fontWeight="bold" gutterBottom>
                        Thông tin trưởng phòng
                      </Typography>
                      <Stack spacing={1}>
                        <Typography variant="body2" sx={{ opacity: 0.9 }}>
                          👤 {department.departmentManager.fullName}
                        </Typography>
                        <Typography variant="body2" sx={{ opacity: 0.9 }}>
                          📧 {department.departmentManager.email}
                        </Typography>
                        <Typography variant="body2" sx={{ opacity: 0.9 }}>
                          🆔 Mã NV: {department.departmentManager.employeeCode}
                        </Typography>
                      </Stack>
                    </Box>
                  )}
                </Stack>
              </Box>
            </Grid>
          </Grid>

          {/* Mô tả */}
          {department.description && (
            <>
              <Divider sx={{ my: 4 }} />
              <Box className="detail-section">
                <Typography
                  variant="h5"
                  gutterBottom
                  sx={{
                    color: "#1e40af",
                    borderBottom: "3px solid #3b82f6",
                    paddingBottom: 1,
                    mb: 3,
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                  }}
                >
                  <Description /> Mô tả phòng ban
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
                  <Typography variant="body1" sx={{ lineHeight: 1.8 }}>
                    {department.description}
                  </Typography>
                </Box>
              </Box>
            </>
          )}
        </Box>

        {/* Footer */}
        <Box
          sx={{
            p: 3,
            borderTop: "1px solid #e2e8f0",
            display: "flex",
            justifyContent: "flex-end",
            gap: 2,
            background: "#f8fafc",
            borderBottomLeftRadius: 12,
            borderBottomRightRadius: 12,
          }}
        >
          <Button
            onClick={() => setOpen(false)}
            variant="outlined"
            sx={{
              minWidth: 120,
              padding: "10px 24px",
              borderRadius: 2,
              fontWeight: "600",

              border: "2px solid #e2e8f0",
              color: "#64748b",
              "&:hover": {
                border: "2px solid #94a3b8",
                background: "transparent",
              },
            }}
          >
            Đóng
          </Button>
        </Box>
      </Card>
    </Modal>
  );
};

export default DepartmentDetailModal;

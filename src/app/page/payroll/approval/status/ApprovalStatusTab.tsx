// src/pages/payroll/approval/status/ApprovalStatusTab.tsx
import React, { useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Grid,
  LinearProgress,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Paper,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Divider,
} from "@mui/material";
import {
  CheckCircle as ApprovedIcon,
  Pending as PendingIcon,
  Schedule as ScheduledIcon,
  Error as RejectedIcon,
  Person as PersonIcon,
} from "@mui/icons-material";

// Mock data
const approvalWorkflow = [
  {
    id: 1,
    payrollPeriod: "2024-12",
    department: "Kỹ thuật",
    currentStep: 3,
    totalSteps: 4,
    status: "in_progress",
    steps: [
      {
        step: 1,
        name: "Tính toán lương",
        status: "completed",
        completedBy: "Hệ thống",
        completedDate: "2024-12-25 09:00",
        notes: "Tính toán tự động",
      },
      {
        step: 2,
        name: "Trưởng phòng xác nhận",
        status: "completed",
        completedBy: "Nguyễn Văn A",
        completedDate: "2024-12-25 14:30",
        notes: "Đã xác nhận số liệu",
      },
      {
        step: 3,
        name: "HR kiểm tra",
        status: "in_progress",
        assignedTo: "Trần Thị B",
        dueDate: "2024-12-26",
        notes: "Đang kiểm tra chấm công",
      },
      {
        step: 4,
        name: "Giám đốc phê duyệt",
        status: "pending",
        assignedTo: "Lê Văn C",
        dueDate: "2024-12-27",
        notes: "Chờ duyệt cuối cùng",
      },
    ],
    submittedDate: "2024-12-25",
    estimatedCompletion: "2024-12-27",
  },
  {
    id: 2,
    payrollPeriod: "2024-12",
    department: "Kinh doanh",
    currentStep: 4,
    totalSteps: 4,
    status: "completed",
    steps: [
      {
        step: 1,
        name: "Tính toán lương",
        status: "completed",
        completedBy: "Hệ thống",
        completedDate: "2024-12-24 08:00",
        notes: "Tính toán tự động",
      },
      {
        step: 2,
        name: "Trưởng phòng xác nhận",
        status: "completed",
        completedBy: "Phạm Thị D",
        completedDate: "2024-12-24 11:15",
        notes: "Đã xác nhận",
      },
      {
        step: 3,
        name: "HR kiểm tra",
        status: "completed",
        completedBy: "Trần Thị B",
        completedDate: "2024-12-24 16:45",
        notes: "Kiểm tra hoàn tất",
      },
      {
        step: 4,
        name: "Giám đốc phê duyệt",
        status: "completed",
        completedBy: "Lê Văn C",
        completedDate: "2024-12-25 10:20",
        notes: "Đã phê duyệt",
      },
    ],
    submittedDate: "2024-12-24",
    completedDate: "2024-12-25",
  },
  {
    id: 3,
    payrollPeriod: "2024-12",
    department: "Marketing",
    currentStep: 2,
    totalSteps: 4,
    status: "blocked",
    steps: [
      {
        step: 1,
        name: "Tính toán lương",
        status: "completed",
        completedBy: "Hệ thống",
        completedDate: "2024-12-25 10:00",
        notes: "Tính toán tự động",
      },
      {
        step: 2,
        name: "Trưởng phòng xác nhận",
        status: "rejected",
        completedBy: "Hoàng Văn E",
        completedDate: "2024-12-25 15:00",
        notes: "Sai số liệu chấm công, cần điều chỉnh",
      },
      {
        step: 3,
        name: "HR kiểm tra",
        status: "pending",
        assignedTo: "Trần Thị B",
        dueDate: "2024-12-27",
        notes: "Chờ sửa lỗi",
      },
      {
        step: 4,
        name: "Giám đốc phê duyệt",
        status: "pending",
        assignedTo: "Lê Văn C",
        dueDate: "2024-12-28",
        notes: "Chờ duyệt",
      },
    ],
    submittedDate: "2024-12-25",
    estimatedCompletion: "Chưa xác định",
  },
];

const ApprovalStatusTab: React.FC = () => {
  const [expandedRow, setExpandedRow] = useState<number | null>(null);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "success";
      case "in_progress":
        return "primary";
      case "blocked":
        return "error";
      case "pending":
        return "warning";
      default:
        return "default";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "completed":
        return "Hoàn thành";
      case "in_progress":
        return "Đang xử lý";
      case "blocked":
        return "Bị chặn";
      case "pending":
        return "Chờ xử lý";
      default:
        return status;
    }
  };

  const getStepIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <ApprovedIcon color="success" />;
      case "in_progress":
        return <PendingIcon color="primary" />;
      case "rejected":
        return <RejectedIcon color="error" />;
      case "pending":
        return <ScheduledIcon color="disabled" />;
      default:
        return <ScheduledIcon />;
    }
  };

  const calculateProgress = (currentStep: number, totalSteps: number) => {
    return (currentStep / totalSteps) * 100;
  };

  const toggleRowExpansion = (id: number) => {
    setExpandedRow(expandedRow === id ? null : id);
  };

  return (
    <Box>
      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom variant="overline">
                Tổng quy trình
              </Typography>
              <Typography variant="h4" color="primary">
                {approvalWorkflow.length}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Quy trình
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom variant="overline">
                Hoàn thành
              </Typography>
              <Typography variant="h4" color="success.main">
                {
                  approvalWorkflow.filter((w) => w.status === "completed")
                    .length
                }
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Quy trình
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom variant="overline">
                Đang xử lý
              </Typography>
              <Typography variant="h4" color="warning.main">
                {
                  approvalWorkflow.filter((w) => w.status === "in_progress")
                    .length
                }
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Quy trình
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom variant="overline">
                Bị chặn
              </Typography>
              <Typography variant="h4" color="error.main">
                {approvalWorkflow.filter((w) => w.status === "blocked").length}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Quy trình
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Approval Workflow Table */}
      <Card>
        <CardContent sx={{ p: 0 }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ backgroundColor: "grey.50" }}>
                  <TableCell>
                    <strong>Kỳ lương</strong>
                  </TableCell>
                  <TableCell>
                    <strong>Phòng ban</strong>
                  </TableCell>
                  <TableCell align="center">
                    <strong>Tiến độ</strong>
                  </TableCell>
                  <TableCell align="center">
                    <strong>Bước hiện tại</strong>
                  </TableCell>
                  <TableCell align="center">
                    <strong>Trạng thái</strong>
                  </TableCell>
                  <TableCell>
                    <strong>Ngày gửi</strong>
                  </TableCell>
                  <TableCell>
                    <strong>Dự kiến hoàn thành</strong>
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {approvalWorkflow.map((workflow) => (
                  <React.Fragment key={workflow.id}>
                    <TableRow
                      sx={{
                        "&:hover": {
                          backgroundColor: "grey.50",
                          cursor: "pointer",
                        },
                        ...(workflow.status === "blocked" && {
                          backgroundColor: "error.light",
                        }),
                      }}
                      onClick={() => toggleRowExpansion(workflow.id)}
                    >
                      <TableCell>
                        <Typography variant="subtitle1" fontWeight="bold">
                          {workflow.payrollPeriod}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="subtitle1">
                          {workflow.department}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box
                          sx={{ display: "flex", alignItems: "center", gap: 1 }}
                        >
                          <LinearProgress
                            variant="determinate"
                            value={calculateProgress(
                              workflow.currentStep,
                              workflow.totalSteps
                            )}
                            sx={{
                              flexGrow: 1,
                              height: 8,
                              borderRadius: 4,
                              ...(workflow.status === "blocked" && {
                                backgroundColor: "error.main",
                              }),
                            }}
                          />
                          <Typography
                            variant="body2"
                            color="textSecondary"
                            minWidth={35}
                          >
                            {Math.round(
                              calculateProgress(
                                workflow.currentStep,
                                workflow.totalSteps
                              )
                            )}
                            %
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={`${workflow.currentStep}/${workflow.totalSteps}`}
                          color="primary"
                          variant="outlined"
                          size="small"
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          icon={getStepIcon(workflow.status)}
                          label={getStatusLabel(workflow.status)}
                          color={getStatusColor(workflow.status) as any}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {new Date(workflow.submittedDate).toLocaleDateString(
                            "vi-VN"
                          )}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {workflow.estimatedCompletion}
                        </Typography>
                      </TableCell>
                    </TableRow>

                    {/* Expanded Row - Workflow Details */}
                    {expandedRow === workflow.id && (
                      <TableRow>
                        <TableCell colSpan={7} sx={{ p: 0, border: 0 }}>
                          <Box sx={{ p: 3, backgroundColor: "grey.50" }}>
                            <Typography variant="h6" gutterBottom>
                              Chi tiết quy trình phê duyệt
                            </Typography>

                            <Stepper
                              orientation="vertical"
                              activeStep={workflow.currentStep - 1}
                            >
                              {workflow.steps.map((step, index) => (
                                <Step
                                  key={step.step}
                                  completed={step.status === "completed"}
                                >
                                  <StepLabel
                                    icon={getStepIcon(step.status)}
                                    error={step.status === "rejected"}
                                  >
                                    <Typography
                                      variant="subtitle1"
                                      fontWeight="bold"
                                    >
                                      {step.name}
                                    </Typography>
                                  </StepLabel>
                                  <StepContent>
                                    <Box sx={{ mb: 2 }}>
                                      {step.status === "completed" ||
                                      step.status === "rejected" ? (
                                        <Grid container spacing={2}>
                                          <Grid item xs={12} sm={6}>
                                            <Typography
                                              variant="body2"
                                              color="textSecondary"
                                            >
                                              Người xử lý:
                                            </Typography>
                                            <Typography variant="body1">
                                              {step.completedBy}
                                            </Typography>
                                          </Grid>
                                          <Grid item xs={12} sm={6}>
                                            <Typography
                                              variant="body2"
                                              color="textSecondary"
                                            >
                                              Thời gian:
                                            </Typography>
                                            <Typography variant="body1">
                                              {step.completedDate}
                                            </Typography>
                                          </Grid>
                                          <Grid item xs={12}>
                                            <Typography
                                              variant="body2"
                                              color="textSecondary"
                                            >
                                              Ghi chú:
                                            </Typography>
                                            <Typography variant="body1">
                                              {step.notes}
                                            </Typography>
                                          </Grid>
                                        </Grid>
                                      ) : (
                                        <Grid container spacing={2}>
                                          <Grid item xs={12} sm={6}>
                                            <Typography
                                              variant="body2"
                                              color="textSecondary"
                                            >
                                              Người phụ trách:
                                            </Typography>
                                            <Typography
                                              variant="body1"
                                              fontWeight="bold"
                                            >
                                              {step.assignedTo}
                                            </Typography>
                                          </Grid>
                                          <Grid item xs={12} sm={6}>
                                            <Typography
                                              variant="body2"
                                              color="textSecondary"
                                            >
                                              Hạn xử lý:
                                            </Typography>
                                            <Typography variant="body1">
                                              {step.dueDate}
                                            </Typography>
                                          </Grid>
                                          <Grid item xs={12}>
                                            <Typography
                                              variant="body2"
                                              color="textSecondary"
                                            >
                                              Ghi chú:
                                            </Typography>
                                            <Typography variant="body1">
                                              {step.notes}
                                            </Typography>
                                          </Grid>
                                        </Grid>
                                      )}
                                    </Box>
                                  </StepContent>
                                </Step>
                              ))}
                            </Stepper>

                            {workflow.status === "blocked" && (
                              <Alert severity="error" sx={{ mt: 2 }}>
                                <Typography variant="subtitle2">
                                  Quy trình bị chặn - Cần hành động:
                                </Typography>
                                <Typography>
                                  {
                                    workflow.steps.find(
                                      (step) => step.status === "rejected"
                                    )?.notes
                                  }
                                </Typography>
                              </Alert>
                            )}
                          </Box>
                        </TableCell>
                      </TableRow>
                    )}
                  </React.Fragment>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Current Assignments */}
      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Phân công hiện tại
          </Typography>
          <List>
            {approvalWorkflow
              .flatMap((workflow) =>
                workflow.steps
                  .filter(
                    (step) =>
                      step.status === "in_progress" || step.status === "pending"
                  )
                  .map((step) => ({ ...step, workflow }))
              )
              .map((assignment, index) => (
                <React.Fragment key={index}>
                  <ListItem>
                    <ListItemAvatar>
                      <Avatar>
                        <PersonIcon />
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Typography variant="subtitle1">
                          {assignment.assignedTo} -{" "}
                          {assignment.workflow.department}
                        </Typography>
                      }
                      secondary={
                        <Box>
                          <Typography variant="body2">
                            {assignment.name} -{" "}
                            {assignment.workflow.payrollPeriod}
                          </Typography>
                          <Typography variant="body2" color="textSecondary">
                            Hạn: {assignment.dueDate} • {assignment.notes}
                          </Typography>
                        </Box>
                      }
                    />
                    <Chip
                      label={
                        assignment.status === "in_progress"
                          ? "Đang xử lý"
                          : "Chờ xử lý"
                      }
                      color={
                        assignment.status === "in_progress"
                          ? "primary"
                          : "warning"
                      }
                      size="small"
                    />
                  </ListItem>
                  {index <
                    approvalWorkflow.flatMap((w) => w.steps).length - 1 && (
                    <Divider />
                  )}
                </React.Fragment>
              ))}
          </List>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ApprovalStatusTab;

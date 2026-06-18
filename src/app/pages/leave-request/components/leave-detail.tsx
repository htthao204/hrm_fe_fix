// src/pages/leave/components/LeaveDetailModal.tsx
import React from "react";
import { Box, Typography, Chip, Avatar } from "@mui/material";
import DetailModal from "../../../components/modal-detail";

type LeaveDetailModalProps = {
  open: boolean;
  onClose: () => void;
  leave: any | null;
};

const formatDate = (date?: string) => {
  if (!date) return "Chưa cập nhật";
  return new Date(date).toLocaleDateString("vi-VN");
};

const getStatusConfig = (status: string) => {
  const config = {
    pending: { text: "Chờ duyệt", color: "warning" as const },
    approved: { text: "Đã duyệt", color: "success" as const },
    rejected: { text: "Từ chối", color: "error" as const },
    cancelled: { text: "Đã hủy", color: "default" as const },
  };
  return (
    config[status as keyof typeof config] || {
      text: status,
      color: "default" as const,
    }
  );
};

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    pending: "Chờ duyệt",
    approved: "Đã duyệt",
    rejected: "Từ chối",
    cancelled: "Đã hủy",
  };
  return map[status] || status;
};

export default function LeaveDetailModal({
  open,
  onClose,
  leave,
}: LeaveDetailModalProps) {
  if (!leave) return null;

  const {
    id,
    employeeId,
    leaveTypeId,
    startDate,
    endDate,
    daysTaken,
    reason,
    status,
    createdAt,
    updatedAt,
    approvedBy,
    approvedAt,
    leaveEmployee, // SỬA: employee -> leaveEmployee
    leaveType,
    leaveApprover,
  } = leave;

  // SỬA: Sử dụng leaveEmployee thay vì employee
  const employee = leaveEmployee;

  const rowStyle = {
    display: "flex",
    alignItems: "center",
    borderBottom: "1px solid #f0f0f0",
  };

  const labelStyle = {
    flex: 1,
    fontWeight: 600,
    background: "#f8f9fa",
    fontSize: 14,
    padding: "12px 16px",
    color: "#76808A",
    minWidth: 200,
  };

  const valueStyle = {
    flex: 2,
    fontWeight: 500,
    background: "#ffffff",
    fontSize: 14,
    padding: "12px 16px",
    color: "#222",
  };

  const sectionStyle = {
    marginBottom: 3,
    borderRadius: 1,
    border: "1px solid #e0e0e0",
    overflow: "hidden",
  };

  const sectionTitleStyle = {
    backgroundColor: "#3b61bf",
    color: "white",
    padding: "12px 16px",
    fontWeight: 600,
    fontSize: 16,
    margin: 0,
  };

  return (
    <DetailModal
      open={open}
      title="Chi tiết đơn nghỉ phép"
      onClose={onClose}
      maxWidth="md"
    >
      {/* Header với thông tin nhân viên */}
      <Box
        sx={{
          ...sectionStyle,
          display: "flex",
          alignItems: "center",
          p: 3,
          backgroundColor: "#f8f9fa",
        }}
      >
        <Avatar
          src={employee?.avatar}
          sx={{ width: 60, height: 60, mr: 2, fontSize: "1.5rem" }}
        >
          {employee?.fullName?.charAt(0).toUpperCase()}
        </Avatar>
        <Box sx={{ flex: 1 }}>
          <Typography variant="h6" fontWeight="600" gutterBottom>
            {employee?.fullName || "Không có thông tin"}
          </Typography>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
            <Typography variant="body2">
              <strong>Mã NV:</strong> {employee?.employeeCode || employeeId}
            </Typography>
            <Typography variant="body2">
              <strong>Email:</strong> {employee?.email || "Chưa cập nhật"}
            </Typography>
            <Chip
              label={getStatusText(status)}
              color={getStatusConfig(status).color}
              size="small"
            />
          </Box>
        </Box>
      </Box>

      {/* Thông tin đơn nghỉ phép */}
      <Box sx={sectionStyle}>
        <Typography sx={sectionTitleStyle}>Thông tin đơn nghỉ phép</Typography>
        <Box>
          <Box sx={rowStyle}>
            <Typography sx={labelStyle}>Mã đơn nghỉ phép</Typography>
            <Typography sx={valueStyle}>{id}</Typography>
          </Box>
          <Box sx={rowStyle}>
            <Typography sx={labelStyle}>Loại nghỉ phép</Typography>
            <Typography sx={valueStyle}>
              {leaveType?.name || "Không có thông tin"}
            </Typography>
          </Box>
          <Box sx={rowStyle}>
            <Typography sx={labelStyle}>Mã loại nghỉ</Typography>
            <Typography sx={valueStyle}>{leaveTypeId}</Typography>
          </Box>
          <Box sx={rowStyle}>
            <Typography sx={labelStyle}>Mô tả loại nghỉ</Typography>
            <Typography sx={valueStyle}>
              {leaveType?.description || "Không có mô tả"}
            </Typography>
          </Box>
          <Box sx={rowStyle}>
            <Typography sx={labelStyle}>Số ngày mặc định</Typography>
            <Typography sx={valueStyle}>
              {leaveType?.defaultDays || 0} ngày
            </Typography>
          </Box>
          <Box sx={rowStyle}>
            <Typography sx={labelStyle}>Loại nghỉ phép</Typography>
            <Typography sx={valueStyle}>
              <Chip
                label={leaveType?.isPaid ? "Nghỉ có lương" : "Nghỉ không lương"}
                color={leaveType?.isPaid ? "success" : "warning"}
                size="small"
              />
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Thời gian nghỉ phép */}
      <Box sx={sectionStyle}>
        <Typography sx={sectionTitleStyle}>Thời gian nghỉ phép</Typography>
        <Box>
          <Box sx={rowStyle}>
            <Typography sx={labelStyle}>Từ ngày</Typography>
            <Typography sx={valueStyle}>{formatDate(startDate)}</Typography>
          </Box>
          <Box sx={rowStyle}>
            <Typography sx={labelStyle}>Đến ngày</Typography>
            <Typography sx={valueStyle}>{formatDate(endDate)}</Typography>
          </Box>
          <Box sx={rowStyle}>
            <Typography sx={labelStyle}>Số ngày nghỉ</Typography>
            <Typography sx={valueStyle}>
              <Chip
                label={`${parseFloat(daysTaken) || 0} ngày`}
                variant="outlined"
                color="primary"
                size="small"
              />
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Thông tin bổ sung */}
      <Box sx={sectionStyle}>
        <Typography sx={sectionTitleStyle}>Thông tin bổ sung</Typography>
        <Box>
          <Box sx={rowStyle}>
            <Typography sx={labelStyle}>Lý do nghỉ phép</Typography>
            <Typography sx={valueStyle}>
              {reason || "Không có lý do"}
            </Typography>
          </Box>
          <Box sx={rowStyle}>
            <Typography sx={labelStyle}>Trạng thái đơn</Typography>
            <Typography sx={valueStyle}>
              <Chip
                label={getStatusText(status)}
                color={getStatusConfig(status).color}
                size="small"
              />
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Thông tin phê duyệt */}
      {(approvedBy || approvedAt) && (
        <Box sx={sectionStyle}>
          <Typography sx={sectionTitleStyle}>Thông tin phê duyệt</Typography>
          <Box>
            <Box sx={rowStyle}>
              <Typography sx={labelStyle}>Người phê duyệt</Typography>
              <Typography sx={valueStyle}>
                {leaveApprover?.fullName || approvedBy || "Chưa có"}
              </Typography>
            </Box>
            <Box sx={rowStyle}>
              <Typography sx={labelStyle}>Thời gian phê duyệt</Typography>
              <Typography sx={valueStyle}>{formatDate(approvedAt)}</Typography>
            </Box>
          </Box>
        </Box>
      )}

      {/* Thông tin hệ thống */}
      <Box sx={sectionStyle}>
        <Typography sx={sectionTitleStyle}>Thông tin hệ thống</Typography>
        <Box>
          <Box sx={rowStyle}>
            <Typography sx={labelStyle}>Ngày tạo đơn</Typography>
            <Typography sx={valueStyle}>{formatDate(createdAt)}</Typography>
          </Box>
          <Box sx={rowStyle}>
            <Typography sx={labelStyle}>Ngày cập nhật</Typography>
            <Typography sx={valueStyle}>{formatDate(updatedAt)}</Typography>
          </Box>
        </Box>
      </Box>

      {/* Thông tin nhân viên chi tiết */}
      {/* {employee && (
        <Box sx={sectionStyle}>
          <Typography sx={sectionTitleStyle}>Thông tin nhân viên</Typography>
          <Box>
            <Box sx={rowStyle}>
              <Typography sx={labelStyle}>Họ và tên</Typography>
              <Typography sx={valueStyle}>{employee.fullName}</Typography>
            </Box>
            <Box sx={rowStyle}>
              <Typography sx={labelStyle}>Mã nhân viên</Typography>
              <Typography sx={valueStyle}>{employee.employeeCode}</Typography>
            </Box>
            <Box sx={rowStyle}>
              <Typography sx={labelStyle}>Email</Typography>
              <Typography sx={valueStyle}>{employee.email}</Typography>
            </Box>
            <Box sx={rowStyle}>
              <Typography sx={labelStyle}>Số điện thoại</Typography>
              <Typography sx={valueStyle}>
                {employee.phone || "Chưa cập nhật"}
              </Typography>
            </Box>
            <Box sx={rowStyle}>
              <Typography sx={labelStyle}>Phòng ban</Typography>
              <Typography sx={valueStyle}>
                {employee.department?.name ||
                  employee.departmentId ||
                  "Chưa cập nhật"}
              </Typography>
            </Box>
            <Box sx={rowStyle}>
              <Typography sx={labelStyle}>Chức vụ</Typography>
              <Typography sx={valueStyle}>
                {employee.position?.name ||
                  employee.positionId ||
                  "Chưa cập nhật"}
              </Typography>
            </Box>
            <Box sx={rowStyle}>
              <Typography sx={labelStyle}>Ngày vào làm</Typography>
              <Typography sx={valueStyle}>
                {formatDate(employee.hireDate)}
              </Typography>
            </Box>
            <Box sx={rowStyle}>
              <Typography sx={labelStyle}>Trạng thái làm việc</Typography>
              <Typography sx={valueStyle}>
                <Chip
                  label={
                    employee.status === "active" ? "Đang làm việc" : "Nghỉ việc"
                  }
                  color={employee.status === "active" ? "success" : "error"}
                  size="small"
                />
              </Typography>
            </Box>
          </Box>
        </Box>
      )} */}
    </DetailModal>
  );
}

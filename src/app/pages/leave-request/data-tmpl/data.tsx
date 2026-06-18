import { Box, IconButton, Tooltip, Typography } from "@mui/material";
import type { Column } from "../../../components/table-header";
import { Delete, Edit, Visibility } from "@mui/icons-material";

// Column definition với accessor
export const leaveColumns = [
  {
    id: "employeeName",
    label: "Nhân viên",
    minWidth: 200,
    sortable: true,
    render: (value: string) => (
      <Typography variant="body2" fontWeight={500}>
        {value}
      </Typography>
    ),
  },
  {
    id: "employeeCode",
    label: "Mã NV",
    minWidth: 100,
    sortable: true,
  },
  {
    id: "department",
    label: "Phòng ban",
    minWidth: 200,
    sortable: true,
  },
  {
    id: "leaveTypeName",
    label: "Loại nghỉ phép",
    minWidth: 250,
    sortable: true,
  },
  {
    id: "startDate",
    label: "Ngày bắt đầu",
    minWidth: 220,
    sortable: true,
    render: (value: string) => (
      <Typography variant="body2">
        {new Date(value).toLocaleDateString("vi-VN")}
      </Typography>
    ),
  },
  {
    id: "endDate",
    label: "Ngày kết thúc",
    minWidth: 220,
    sortable: true,
    render: (value: string) => (
      <Typography variant="body2">
        {new Date(value).toLocaleDateString("vi-VN")}
      </Typography>
    ),
  },
  {
    id: "reason",
    label: "Lý do",
    minWidth: 300,
    sortable: true,
    render: (value: string) => (
      <Tooltip title={value} arrow>
        <Typography
          variant="body2"
          sx={{
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {value}
        </Typography>
      </Tooltip>
    ),
  },
  {
    id: "status",
    label: "Trạng thái",
    minWidth: 150,
    sortable: true,
    render: (value: string) => {
      const getStatusColor = (status: string) => {
        switch (status) {
          case "Đã duyệt":
            return "success.main";
          case "Từ chối":
            return "error.main";
          case "Chờ duyệt":
            return "warning.main";
          default:
            return "text.secondary";
        }
      };

      return (
        <Box
          sx={{
            display: "inline-block",
            px: 1,
            py: 0.5,
            borderRadius: 1,
            backgroundColor: (theme) => {
              switch (value) {
                case "Đã duyệt":
                  return theme.palette.success.light;
                case "Từ chối":
                  return theme.palette.error.light;
                case "Chờ duyệt":
                  return theme.palette.warning.light;
                default:
                  return theme.palette.grey[300];
              }
            },
            color: getStatusColor(value),
            fontWeight: 500,
            fontSize: "0.75rem",
          }}
        >
          {value}
        </Box>
      );
    },
  },
  {
    id: "createdAt",
    label: "Ngày tạo",
    minWidth: 120,
    sortable: true,
    render: (value: string) => (
      <Typography variant="body2">
        {new Date(value).toLocaleDateString("vi-VN")}
      </Typography>
    ),
  },
];
export const actionColumn = {
  id: "actions",
  label: "Thao tác",
  minWidth: 150,
  align: "center" as const,
  sortable: false,
  render: (
    _: any,
    row: any,
    onView?: (row: any) => void,
    onEdit?: (row: any) => void,
    onDelete?: (row: any) => void
  ) => (
    <Box display="flex" justifyContent="center" gap={1}>
      {/* Nút Xem */}
      <Tooltip title="Xem chi tiết">
        <IconButton
          size="small"
          color="primary"
          onClick={(e) => {
            e.stopPropagation();
            onView?.(row);
          }}
        >
          <Visibility fontSize="small" />
        </IconButton>
      </Tooltip>

      {/* Nút Sửa */}
      <Tooltip title="Sửa đơn nghỉ">
        <IconButton
          size="small"
          color="secondary"
          onClick={(e) => {
            e.stopPropagation();
            onEdit?.(row);
          }}
        >
          <Edit fontSize="small" />
        </IconButton>
      </Tooltip>

      {/* Nút Xóa */}
      <Tooltip title="Xóa đơn nghỉ">
        <IconButton
          size="small"
          color="error"
          onClick={(e) => {
            e.stopPropagation();
            onDelete?.(row);
          }}
        >
          <Delete fontSize="small" />
        </IconButton>
      </Tooltip>
    </Box>
  ),
};

export const leaveRequests = [
  {
    requestId: "LR001",
    employeeId: "NV001",
    employeeName: "Nguyễn Văn A",
    leaveType: "Nghỉ phép năm",
    reason: "Du lịch cùng gia đình",
    startDate: "2025-09-20",
    endDate: "2025-09-25",
    status: "Chờ duyệt",
  },
  {
    requestId: "LR002",
    employeeId: "NV002",
    employeeName: "Trần Thị B",
    leaveType: "Nghỉ ốm",
    reason: "Cảm lạnh",
    startDate: "2025-09-18",
    endDate: "2025-09-19",
    status: "Đã duyệt",
  },
  {
    requestId: "LR003",
    employeeId: "NV003",
    employeeName: "Lê Văn C",
    leaveType: "Nghỉ việc riêng",
    reason: "Chăm sóc con nhỏ",
    startDate: "2025-09-22",
    endDate: "2025-09-23",
    status: "Từ chối",
  },
  {
    requestId: "LR004",
    employeeId: "NV004",
    employeeName: "Phạm Thị D",
    leaveType: "Nghỉ phép năm",
    reason: "Đi du lịch nước ngoài",
    startDate: "2025-10-01",
    endDate: "2025-10-10",
    status: "Chờ duyệt",
  },
  {
    requestId: "LR005",
    employeeId: "NV005",
    employeeName: "Ngô Văn E",
    leaveType: "Nghỉ ốm",
    reason: "Đau dạ dày",
    startDate: "2025-09-21",
    endDate: "2025-09-22",
    status: "Đã duyệt",
  },
  {
    requestId: "LR006",
    employeeId: "NV006",
    employeeName: "Đặng Thị F",
    leaveType: "Nghỉ việc riêng",
    reason: "Tham dự đám cưới bạn bè",
    startDate: "2025-09-24",
    endDate: "2025-09-24",
    status: "Chờ duyệt",
  },
  {
    requestId: "LR007",
    employeeId: "NV007",
    employeeName: "Hoàng Văn G",
    leaveType: "Nghỉ phép năm",
    reason: "Tham quan học tập",
    startDate: "2025-10-05",
    endDate: "2025-10-07",
    status: "Đã duyệt",
  },
];
export const searchCategories = [
  { key: "employeeId", label: "Mã nhân viên", type: "text" },
  { key: "employeeName", label: "Họ tên nhân viên", type: "text" },
  {
    key: "leaveTypeName",
    label: "Loại nghỉ",
    type: "select",
    options: [
      "Nghỉ phép năm",
      "Việc riêng có lương",
      "Việc riêng không lương",
      "Nghỉ thai sản",
      "Nghỉ ốm đau",
      "Nghỉ tai nạn lao động",
      "Khác",
    ],
  },
  {
    key: "status",
    label: "Trạng thái",
    type: "select",
    options: ["Approved", "Pending", "Rejected"],
  },
  { key: "startDate", label: "Từ ngày", type: "date" },
  { key: "endDate", label: "Đến ngày", type: "date" },
];

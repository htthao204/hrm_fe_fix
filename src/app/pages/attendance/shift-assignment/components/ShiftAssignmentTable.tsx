import { useState, useMemo } from "react";
import {
  Box,
  Chip,
  Typography,
  Menu,
  MenuItem,
  IconButton,
  Tooltip,
  Checkbox,
} from "@mui/material";
import { Edit, Delete, MoreVert, Schedule, Person } from "@mui/icons-material";
import TableComponent from "../../../../components/table";
import type { Column } from "../../../../components/table-header";

// Interface từ API response thực tế
interface EmployeeShiftAssignment {
  id: number;
  employeeId: number;
  workShiftId: number;
  assignmentDate: string;
  assignmentType: "regular" | "overtime" | "holiday";
  approvedBy: number | null;
  status: "pending" | "confirmed" | "rejected" | "cancelled";
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  stt?: number; // Thêm stt vào interface

  // Joined fields từ API
  assignmentEmployee?: {
    id: number;
    employeeCode: string;
    fullName: string;
    email: string;
    phone: string;
    departmentId: number;
    positionId: number;
    hireDate: string;
    accountId: number;
    avatar: string | null;
    status: string;
    maritalStatus: string;
    numberOfDependents: number;
    createdAt: string;
    updatedAt: string;
    deletedAt: string | null;
  };

  shiftApprover?: any | null;

  assignedWorkShift?: {
    id: number;
    code: string;
    name: string;
    startTime: string;
    endTime: string;
    breakStart: string | null;
    breakEnd: string | null;
    totalHours: string;
    isNightShift: boolean;
    isActive: boolean;
    description: string | null;
    createdAt: string;
    updatedAt: string;
  };
}

interface Props {
  data: EmployeeShiftAssignment[];
  onEdit: (assignment: EmployeeShiftAssignment) => void;
  onDelete: (assignment: EmployeeShiftAssignment) => void;
  onUpdateStatus: (id: number, status: string) => void;
  getStatusInfo: (status: string) => {
    label: string;
    color: string;
  };
  getAssignmentTypeInfo: (type: string) => {
    label: string;
    color: string;
  };
  formatTime: (time: string) => string;
  selectedRows: number[];
  onSelectedRowsChange: (rows: number[]) => void;
  page: number;
  pageSize: number;
}

export default function ShiftAssignmentTable({
  data,
  onEdit,
  onDelete,
  onUpdateStatus,
  getStatusInfo,
  getAssignmentTypeInfo,
  formatTime,
  selectedRows = [],
  onSelectedRowsChange,
  page,
  pageSize,
}: Props) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedAssignment, setSelectedAssignment] =
    useState<EmployeeShiftAssignment | null>(null);

  // Thêm STT vào data
  const dataWithSTT = useMemo((): EmployeeShiftAssignment[] => {
    return data.map((item, index) => ({
      ...item,
      stt: (page - 1) * pageSize + index + 1,
    }));
  }, [data, page, pageSize]);

  const displayData = dataWithSTT && dataWithSTT.length > 0 ? dataWithSTT : [];

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("vi-VN", {
      weekday: "short",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  // Xử lý chọn tất cả
  const handleSelectAll = (checked: boolean): void => {
    if (checked) {
      const allIds = displayData
        .map((row) => row.id)
        .filter((id): id is number => !!id);
      onSelectedRowsChange(allIds);
    } else {
      onSelectedRowsChange([]);
    }
  };

  // Xử lý chọn một hàng
  const handleSelectRow = (id: number, checked: boolean): void => {
    if (checked) {
      onSelectedRowsChange([...selectedRows, id]);
    } else {
      onSelectedRowsChange(selectedRows.filter((rowId) => rowId !== id));
    }
  };

  // Kiểm tra xem tất cả có được chọn không
  const isAllSelected =
    displayData.length > 0 &&
    displayData.every((item) => item.id && selectedRows.includes(item.id));

  // Kiểm tra xem một hàng có được chọn không
  const isRowSelected = (id: number): boolean => {
    return selectedRows.includes(id);
  };

  const handleMenuOpen = (
    event: React.MouseEvent<HTMLElement>,
    assignment: EmployeeShiftAssignment
  ) => {
    setAnchorEl(event.currentTarget);
    setSelectedAssignment(assignment);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedAssignment(null);
  };

  const handleStatusChange = (newStatus: string) => {
    if (selectedAssignment?.id) {
      onUpdateStatus(selectedAssignment.id, newStatus);
    }
    handleMenuClose();
  };

  // Helper function để lấy tên phòng ban từ departmentId
  const getDepartmentName = (departmentId: number): string => {
    const departmentMap: { [key: number]: string } = {
      1: "Nhân sự",
      2: "Kế toán",
      3: "Công nghệ thông tin",
      4: "Kinh doanh",
    };
    return departmentMap[departmentId] || `Phòng ${departmentId}`;
  };

  // Helper function để lấy tên chức vụ từ positionId
  const getPositionName = (positionId: number): string => {
    const positionMap: { [key: number]: string } = {
      1: "HR Manager",
      2: "HR Staff",
      3: "Accountant",
      4: "Senior Developer",
      5: "Developer",
      6: "Support",
      7: "Department Head",
      8: "Team Lead",
    };
    return positionMap[positionId] || `Vị trí ${positionId}`;
  };

  // Định nghĩa action buttons giống như LeaveTable
  const getActionButtons = (
    row: EmployeeShiftAssignment,
    onEdit?: (assignment: EmployeeShiftAssignment) => void,
    onDelete?: (assignment: EmployeeShiftAssignment) => void,
    onMenuOpen?: (
      event: React.MouseEvent<HTMLElement>,
      assignment: EmployeeShiftAssignment
    ) => void
  ) => {
    return (
      <Box sx={{ display: "flex", gap: 1, justifyContent: "center" }}>
        {/* Nút Sửa */}
        <Tooltip title="Sửa">
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              onEdit?.(row);
            }}
            color="primary"
            sx={{
              backgroundColor: "#e3f2fd",
              "&:hover": { backgroundColor: "#bbdefb" },
            }}
          >
            <Edit fontSize="small" />
          </IconButton>
        </Tooltip>

        {/* Nút Xóa */}
        <Tooltip title="Xóa">
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              onDelete?.(row);
            }}
            color="error"
            sx={{
              backgroundColor: "#ffebee",
              "&:hover": { backgroundColor: "#ffcdd2" },
            }}
          >
            <Delete fontSize="small" />
          </IconButton>
        </Tooltip>

        {/* Nút Menu tùy chọn */}
        {onMenuOpen && (
          <Tooltip title="Tùy chọn">
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                onMenuOpen(e, row);
              }}
              color="default"
              sx={{
                backgroundColor: "#f5f5f5",
                "&:hover": { backgroundColor: "#e0e0e0" },
              }}
            >
              <MoreVert fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
      </Box>
    );
  };

  // Định nghĩa columns cho TableComponent
  const columns: Column[] = [
    {
      id: "selection",
      label: (
        <Checkbox
          checked={isAllSelected}
          indeterminate={!isAllSelected && selectedRows.length > 0}
          onChange={(e) => handleSelectAll(e.target.checked)}
          color="primary"
        />
      ),
      minWidth: 60,
      align: "center" as const,
      render: (_: any, row: EmployeeShiftAssignment) => (
        <Checkbox
          checked={row.id ? isRowSelected(row.id) : false}
          onChange={(e) => row.id && handleSelectRow(row.id, e.target.checked)}
          color="primary"
          onClick={(e) => e.stopPropagation()}
        />
      ),
    },
    {
      id: "stt",
      label: "STT",
      minWidth: 60,
      align: "center" as const,
      render: (value: number) => (
        <Typography variant="body2" color="text.secondary">
          {value}
        </Typography>
      ),
    },
    {
      id: "employee",
      label: "Nhân viên",
      minWidth: 180,
      render: (value: any, row: EmployeeShiftAssignment) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Person sx={{ color: "#3b61bf", fontSize: 20 }} />
          <Box>
            <Typography variant="body2" fontWeight={500}>
              {row.assignmentEmployee?.fullName ||
                `Nhân viên ${row.employeeId}`}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {row.assignmentEmployee?.employeeCode || "N/A"}
            </Typography>
          </Box>
        </Box>
      ),
    },
    {
      id: "department",
      label: "Phòng ban",
      minWidth: 120,
      render: (value: any, row: EmployeeShiftAssignment) => {
        const departmentName = row.assignmentEmployee?.departmentId
          ? getDepartmentName(row.assignmentEmployee.departmentId)
          : "N/A";

        return (
          <Chip
            label={departmentName}
            size="small"
            variant="outlined"
            color="primary"
          />
        );
      },
    },
    {
      id: "position",
      label: "Chức vụ",
      minWidth: 120,
      render: (value: any, row: EmployeeShiftAssignment) => {
        const positionName = row.assignmentEmployee?.positionId
          ? getPositionName(row.assignmentEmployee.positionId)
          : "N/A";

        return (
          <Typography variant="body2" color="text.secondary">
            {positionName}
          </Typography>
        );
      },
    },
    {
      id: "shift",
      label: "Ca làm",
      minWidth: 120,
      render: (value: any, row: EmployeeShiftAssignment) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Schedule
            sx={{
              color: row.assignedWorkShift?.isNightShift
                ? "#8b5cf6"
                : "#3b61bf",
              fontSize: 18,
            }}
          />
          <Box>
            <Typography variant="body2" fontWeight={500}>
              {row.assignedWorkShift?.name || `Ca ${row.workShiftId}`}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {row.assignedWorkShift?.code || "N/A"}
            </Typography>
          </Box>
        </Box>
      ),
    },
    {
      id: "time",
      label: "Thời gian",
      minWidth: 140,
      render: (value: any, row: EmployeeShiftAssignment) => {
        const startTime = row.assignedWorkShift?.startTime;
        const endTime = row.assignedWorkShift?.endTime;

        return (
          <Typography variant="body2">
            {startTime ? formatTime(startTime) : "N/A"} -{" "}
            {endTime ? formatTime(endTime) : "N/A"}
          </Typography>
        );
      },
    },
    {
      id: "assignmentDate",
      label: "Ngày làm",
      minWidth: 120,
      render: (value: string) => (
        <Typography variant="body2" fontWeight={500}>
          {formatDate(value)}
        </Typography>
      ),
    },
    {
      id: "assignmentType",
      label: "Loại ca",
      minWidth: 100,
      render: (value: string) => {
        const typeInfo = getAssignmentTypeInfo(value);
        return (
          <Chip
            label={typeInfo.label}
            size="small"
            sx={{
              backgroundColor: typeInfo.color,
              color: "white",
              fontWeight: 600,
            }}
          />
        );
      },
    },
    {
      id: "status",
      label: "Trạng thái",
      minWidth: 120,
      render: (value: string) => {
        const statusInfo = getStatusInfo(value);
        return (
          <Chip
            label={statusInfo.label}
            size="small"
            sx={{
              backgroundColor: statusInfo.color,
              color: "white",
              fontWeight: 600,
            }}
          />
        );
      },
    },
    {
      id: "notes",
      label: "Ghi chú",
      minWidth: 150,
      render: (value: string | null) => (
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
          {value || "—"}
        </Typography>
      ),
    },
    {
      id: "actions",
      label: "Thao tác",
      minWidth: 150, // Tăng minWidth để đủ chỗ cho 3 nút
      align: "center" as const,
      render: (value: any, row: EmployeeShiftAssignment) =>
        getActionButtons(row, onEdit, onDelete, handleMenuOpen),
    },
  ];

  if (displayData.length === 0) {
    return (
      <Box
        className="shift-assignment-empty"
        sx={{ textAlign: "center", py: 8 }}
      >
        <Schedule sx={{ fontSize: 64, color: "#ccc", mb: 2 }} />
        <Typography variant="h6" color="text.secondary">
          Không có phân ca nào
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Không tìm thấy phân ca phù hợp với bộ lọc
        </Typography>
      </Box>
    );
  }

  return (
    <>
      <TableComponent
        columns={columns}
        data={displayData}
        style={{ minHeight: 400 }}
        className="shift-assignment-table"
      />

      {/* Menu tùy chọn bổ sung */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => handleStatusChange("pending")}>
          <Schedule sx={{ mr: 1, fontSize: 20, color: "#3b82f6" }} />
          Chờ duyệt
        </MenuItem>
        <MenuItem onClick={() => handleStatusChange("confirmed")}>
          <Schedule sx={{ mr: 1, fontSize: 20, color: "#10b981" }} />
          Đã xác nhận
        </MenuItem>
        <MenuItem onClick={() => handleStatusChange("rejected")}>
          <Schedule sx={{ mr: 1, fontSize: 20, color: "#ef4444" }} />
          Từ chối
        </MenuItem>
        <MenuItem onClick={() => handleStatusChange("cancelled")}>
          <Schedule sx={{ mr: 1, fontSize: 20, color: "#6b7280" }} />
          Hủy bỏ
        </MenuItem>
        <MenuItem
          onClick={() => {
            if (selectedAssignment) {
              onDelete(selectedAssignment);
            }
            handleMenuClose();
          }}
          sx={{ color: "error.main" }}
        >
          <Delete sx={{ mr: 1, fontSize: 20 }} />
          Xóa phân ca
        </MenuItem>
      </Menu>
    </>
  );
}

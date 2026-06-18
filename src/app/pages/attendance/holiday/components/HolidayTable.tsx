// src/pages/holiday/components/HolidayTable.tsx
import {
  Box,
  IconButton,
  Chip,
  Switch,
  FormControlLabel,
  Tooltip,
  Typography,
  Checkbox,
} from "@mui/material";
import { Edit, Delete, Event, Visibility } from "@mui/icons-material";
import TableComponent from "../../../../components/table";
import { useMemo } from "react";

interface Holiday {
  id?: number;
  name: string;
  date: string;
  type: string;
  description?: string;
  isRecurring: boolean;
  isActive: boolean;
  stt?: number;
}

interface Props {
  data: Holiday[];
  onEdit: (h: Holiday) => void;
  onDelete: (h: Holiday) => void;
  onToggleActive: (id: number, active: boolean) => Promise<void>;
  getTypeInfo: (type: string) => {
    label: string;
    icon: React.ReactNode;
    color: string;
  };
  isPast: (date: string) => boolean;
  selectedRows: number[];
  onSelectedRowsChange: (rows: number[]) => void;
  page: number;
  pageSize: number;
  onView?: (h: Holiday) => void; // Thêm prop onView
}

export default function HolidayTable({
  data,
  onEdit,
  onDelete,
  onToggleActive,
  getTypeInfo,
  isPast,
  selectedRows = [],
  onSelectedRowsChange,
  page,
  pageSize,
  onView, // Nhận prop onView
}: Props) {
  // Thêm STT vào data
  const dataWithSTT = useMemo((): Holiday[] => {
    return data.map((item, index) => ({
      ...item,
      stt: (page - 1) * pageSize + index + 1,
    }));
  }, [data, page, pageSize]);

  const displayData = dataWithSTT && dataWithSTT.length > 0 ? dataWithSTT : [];

  const format = (d: string) =>
    new Date(d).toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });

  const handleToggleActive = async (id: number, active: boolean) => {
    if (onToggleActive) {
      await onToggleActive(id, active);
    } else {
      console.log(`Chuyển trạng thái ngày lễ ID ${id} thành: ${active}`);
      alert(`Đã ${active ? "kích hoạt" : "vô hiệu hóa"} ngày lễ`);
    }
  };

  const handleEdit = (holiday: Holiday) => {
    if (onEdit) {
      onEdit(holiday);
    } else {
      console.log("Sửa ngày lễ:", holiday);
      alert(`Sửa ngày lễ: ${holiday.name}`);
    }
  };

  const handleDelete = (holiday: Holiday) => {
    if (onDelete) {
      onDelete(holiday);
    } else {
      console.log("Xóa ngày lễ:", holiday);
      if (window.confirm(`Bạn có chắc muốn xóa ngày lễ "${holiday.name}"?`)) {
        alert(`Đã xóa ngày lễ: ${holiday.name}`);
      }
    }
  };

  // Xử lý xem chi tiết
  const handleView = (holiday: Holiday) => {
    if (onView) {
      onView(holiday);
    } else {
      console.log("Xem chi tiết ngày lễ:", holiday);
      // Có thể hiển thị modal hoặc thông báo chi tiết
      alert(
        `Xem chi tiết: ${holiday.name}\nNgày: ${format(holiday.date)}\nLoại: ${
          getTypeInfo(holiday.type).label
        }\nMô tả: ${holiday.description || "Không có"}\nLặp lại: ${
          holiday.isRecurring ? "Có" : "Không"
        }\nTrạng thái: ${holiday.isActive ? "Hoạt động" : "Không hoạt động"}`
      );
    }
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

  if (displayData.length === 0) {
    return (
      <Box className="holiday-empty">
        <Event sx={{ fontSize: 64, color: "#ccc", mb: 2 }} />
        <Typography variant="h6" color="text.secondary">
          Không có ngày lễ nào
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Không tìm thấy ngày lễ phù hợp với bộ lọc
        </Typography>
      </Box>
    );
  }

  const columns = [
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
      sortable: false,
      render: (_: any, row: Holiday) => (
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
      sortable: true,
      render: (value: number) => (
        <Typography variant="body2" color="text.secondary">
          {value}
        </Typography>
      ),
    },
    {
      id: "name",
      label: "Tên ngày lễ",
      minWidth: 150,
      sortable: true,
      render: (value: string, row: Holiday) => {
        const info = getTypeInfo(row.type);
        return (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Event sx={{ color: info.color, fontSize: 20 }} />
            <Typography variant="body2" fontWeight={500}>
              {value}
            </Typography>
          </Box>
        );
      },
    },
    {
      id: "holidayDate",
      label: "Ngày",
      minWidth: 110,
      sortable: true,
      render: (value: string, row: Holiday) => {
        const past = isPast(value);
        return (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography variant="body2">{format(value)}</Typography>
            {past && (
              <Chip label="Đã qua" size="small" className="status-past" />
            )}
          </Box>
        );
      },
    },
    {
      id: "type",
      label: "Loại",
      minWidth: 100,
      sortable: true,
      render: (value: string) => {
        const info = getTypeInfo(value);
        return (
          <Chip
            icon={info.icon}
            label={info.label}
            size="small"
            sx={{
              bgcolor: info.color,
              color: "#fff",
              "& .MuiChip-icon": { color: "#fff" },
            }}
          />
        );
      },
    },
    {
      id: "description",
      label: "Mô tả",
      minWidth: 200,
      sortable: true,
      render: (value: string) => (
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
      id: "isRecurring",
      label: "Lặp lại",
      minWidth: 80,
      align: "center" as const,
      sortable: true,
      render: (value: boolean) => (
        <Chip
          label={value ? "Lặp lại" : "Một lần"}
          color={value ? "success" : "default"}
          size="small"
          variant="outlined"
        />
      ),
    },
    {
      id: "isActive",
      label: "Trạng thái",
      minWidth: 90,
      align: "center" as const,
      sortable: true,
      render: (_: any, row: Holiday) => (
        <FormControlLabel
          control={
            <Switch
              size="small"
              checked={row.isActive}
              onChange={(e) => {
                e.stopPropagation();
                row.id && handleToggleActive(row.id, e.target.checked);
              }}
              color="primary"
            />
          }
          label=""
        />
      ),
    },
    {
      id: "action",
      label: "Thao tác",
      minWidth: 120, // Tăng width để chứa thêm nút View
      align: "center" as const,
      sortable: false,
      render: (_: any, row: Holiday) => (
        <Box sx={{ display: "flex", gap: 0.5, justifyContent: "center" }}>
          {/* Nút Xem chi tiết */}
          <Tooltip title="Xem chi tiết">
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                handleView(row);
              }}
              color="info"
              sx={{
                "&:hover": {
                  backgroundColor: "rgba(59, 130, 246, 0.1)",
                },
              }}
            >
              <Visibility fontSize="small" />
            </IconButton>
          </Tooltip>

          {/* Nút Sửa */}
          <Tooltip title="Sửa">
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                handleEdit(row);
              }}
              color="primary"
              sx={{
                "&:hover": {
                  backgroundColor: "rgba(59, 130, 246, 0.1)",
                },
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
                handleDelete(row);
              }}
              color="error"
              sx={{
                "&:hover": {
                  backgroundColor: "rgba(239, 68, 68, 0.1)",
                },
              }}
            >
              <Delete fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ];

  return (
    <TableComponent
      columns={columns}
      data={displayData}
      onEdit={handleEdit}
      onDelete={handleDelete}
      style={{ minHeight: 400 }}
    />
  );
}

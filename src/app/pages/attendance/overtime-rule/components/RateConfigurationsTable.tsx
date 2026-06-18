import React, { useMemo, useState } from "react";
import {
  Box,
  Checkbox,
  Typography,
  IconButton,
  Tooltip,
  Chip,
  CircularProgress,
} from "@mui/material";
import { Edit, Delete } from "@mui/icons-material";
import TableComponent from "../../../../components/table";
interface RateConfiguration {
  id: number;
  name: string;
  multiplier: string;
  startTime: string;
  endTime: string;
  applyDays: string;
  minHours: string;
  description?: string;
  isActive: boolean;
  created_at: string;
  updated_at: string;
}

interface Props {
  rateConfigurations: RateConfiguration[];
  actionLoading: number | null;
  onEditRate: (rate: RateConfiguration) => void;
  onDeleteRate: (rate: RateConfiguration) => void;
  getDayTypeLabel: (type: string) => string;
  getTimePeriodLabel: (period: string) => string;
  getDayTypeColor: (type: string) => any;
  page: number;
  pageSize: number;
  total: number;
  loading: boolean;
  sortColumn?: string;
  sortDirection: "asc" | "desc";
  onSort: (columnId: string) => void;
  onRowClick: (rate: RateConfiguration) => void;
  onPageSizeChange: (size: number) => void;
  selectedRows: number[];
  onSelectedRowsChange: (rows: number[]) => void;
}

interface MappedRateConfiguration {
  id: number;
  name: string;
  description?: string;
  dayType: string;
  timePeriod: string;
  timeRange: string;
  multiplier: string;
  minHours: string;
  maxHours: number;
  isActive: boolean;
  created_at: string;
  updated_at: string;
}

export default function RateConfigurationsTable({
  rateConfigurations,
  actionLoading,
  onEditRate,
  onDeleteRate,
  getDayTypeLabel,
  getTimePeriodLabel,
  getDayTypeColor,
  page,
  pageSize,
  total,
  loading,
  sortColumn,
  sortDirection,
  onSort,
  onRowClick,
  onPageSizeChange,
  selectedRows = [],
  onSelectedRowsChange,
}: Props) {
  const [internalSortColumn, setInternalSortColumn] = useState<string | null>(
    sortColumn || null
  );
  const [internalSortDirection, setInternalSortDirection] = useState<
    "asc" | "desc"
  >(sortDirection || "asc");

  // Helper function to determine day type from applyDays
  const getDayTypeFromApplyDays = (applyDays: string): string => {
    if (applyDays === "6,7") return "weekend";
    if (applyDays === "1,2,3,4,5") return "weekday";
    return "all";
  };

  // Helper function to determine time period from time range
  const getTimePeriodFromTimeRange = (
    startTime: string,
    endTime: string
  ): string => {
    const startHour = parseInt(startTime.split(":")[0]);
    const endHour = parseInt(endTime.split(":")[0]);

    if (startHour >= 22 || endHour <= 6) return "night";
    return "day";
  };

  // Helper function to get max hours
  const getMaxHours = (rate: RateConfiguration): number => {
    const timePeriod = getTimePeriodFromTimeRange(rate.startTime, rate.endTime);
    return timePeriod === "night" ? 8 : 4;
  };

  // Helper function để format multiplier hiển thị
  const formatMultiplier = (multiplier: string): string => {
    const num = parseFloat(multiplier);
    return num % 1 === 0 ? num.toString() : num.toFixed(1);
  };

  // Map data với các trường đã tính toán
  const mappedData = useMemo((): MappedRateConfiguration[] => {
    return rateConfigurations.map((rate) => {
      const dayType = getDayTypeFromApplyDays(rate.applyDays);
      const timePeriod = getTimePeriodFromTimeRange(
        rate.startTime,
        rate.endTime
      );
      const maxHours = getMaxHours(rate);

      return {
        ...rate,
        dayType,
        timePeriod,
        timeRange: `${rate.startTime.slice(0, 5)} - ${rate.endTime.slice(
          0,
          5
        )}`,
        maxHours,
        multiplier: formatMultiplier(rate.multiplier),
      };
    });
  }, [rateConfigurations]);

  // Thêm STT vào data
  const dataWithSTT = useMemo((): (MappedRateConfiguration & {
    stt: number;
  })[] => {
    return mappedData.map((item, index) => ({
      ...item,
      stt: (page - 1) * pageSize + index + 1,
    }));
  }, [mappedData, page, pageSize]);

  // Sắp xếp dữ liệu
  const sortedData = useMemo((): (MappedRateConfiguration & {
    stt: number;
  })[] => {
    let list = [...dataWithSTT];
    const currentSortColumn = sortColumn || internalSortColumn;
    const currentSortDirection = sortDirection || internalSortDirection;

    if (currentSortColumn) {
      list.sort((a: any, b: any) => {
        const isAsc = currentSortDirection === "asc";
        const aValue = a[currentSortColumn];
        const bValue = b[currentSortColumn];

        if (aValue < bValue) return isAsc ? -1 : 1;
        if (aValue > bValue) return isAsc ? 1 : -1;
        return 0;
      });
    }
    return list;
  }, [
    dataWithSTT,
    sortColumn,
    internalSortColumn,
    sortDirection,
    internalSortDirection,
  ]);

  const handleSort = (columnId: string): void => {
    if (internalSortColumn === columnId) {
      const newDirection = internalSortDirection === "asc" ? "desc" : "asc";
      setInternalSortDirection(newDirection);
      onSort(columnId);
    } else {
      setInternalSortColumn(columnId);
      setInternalSortDirection("asc");
      onSort(columnId);
    }
  };

  // Xử lý chọn tất cả
  const handleSelectAll = (checked: boolean): void => {
    if (checked) {
      const allIds = sortedData.map((row) => row.id);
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
    sortedData.length > 0 && selectedRows.length === sortedData.length;

  // Kiểm tra xem một hàng có được chọn không
  const isRowSelected = (id: number): boolean => {
    return selectedRows.includes(id);
  };

  // Định nghĩa columns cho TableComponent
  const columns = useMemo(() => {
    const selectionColumn = {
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
      render: (_: any, row: MappedRateConfiguration & { stt: number }) => (
        <Checkbox
          checked={isRowSelected(row.id)}
          onChange={(e) => handleSelectRow(row.id, e.target.checked)}
          color="primary"
          onClick={(e) => e.stopPropagation()}
        />
      ),
    };

    const sttColumn = {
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
    };

    const nameColumn = {
      id: "name",
      label: "Tên cấu hình",
      minWidth: 200,
      sortable: true,
      render: (
        value: string,
        row: MappedRateConfiguration & { stt: number }
      ) => (
        <Box>
          <Typography variant="body2" fontWeight="600">
            {value}
          </Typography>
          {row.description && (
            <Typography variant="caption" color="text.secondary">
              {row.description}
            </Typography>
          )}
        </Box>
      ),
    };

    const dayTypeColumn = {
      id: "dayType",
      label: "Loại ngày",
      minWidth: 120,
      sortable: true,
      render: (value: string) => (
        <Chip
          label={getDayTypeLabel(value)}
          size="small"
          color={getDayTypeColor(value)}
          sx={{ fontWeight: "bold" }}
        />
      ),
    };

    const timePeriodColumn = {
      id: "timePeriod",
      label: "Khung giờ",
      minWidth: 120,
      sortable: true,
      render: (value: string) => (
        <Chip
          label={getTimePeriodLabel(value)}
          size="small"
          variant={value === "night" ? "filled" : "outlined"}
          color={value === "night" ? "secondary" : "default"}
        />
      ),
    };

    const timeRangeColumn = {
      id: "timeRange",
      label: "Thời gian",
      minWidth: 150,
      sortable: true,
      render: (value: string) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Typography variant="body2" fontWeight="500">
            {value}
          </Typography>
        </Box>
      ),
    };

    const multiplierColumn = {
      id: "multiplier",
      label: "Hệ số lương",
      minWidth: 120,
      sortable: true,
      render: (value: string) => (
        <Chip
          label={`x${value}`}
          color="success"
          size="small"
          sx={{ fontWeight: "bold", fontSize: "0.875rem" }}
        />
      ),
    };

    const hoursColumn = {
      id: "hours",
      label: "Giới hạn giờ",
      minWidth: 150,
      sortable: false,
      render: (_: any, row: MappedRateConfiguration & { stt: number }) => (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
          <Typography variant="body2">
            <strong>Min:</strong> {row.minHours}h
          </Typography>
          <Typography variant="body2">
            <strong>Max:</strong> {row.maxHours}h
          </Typography>
        </Box>
      ),
    };

    const statusColumn = {
      id: "isActive",
      label: "Trạng thái",
      minWidth: 130,
      sortable: true,
      render: (value: boolean) => (
        <Chip
          label={value ? "Đang áp dụng" : "Ngừng áp dụng"}
          size="small"
          color={value ? "success" : "default"}
          variant={value ? "filled" : "outlined"}
        />
      ),
    };

    const actionsColumn = {
      id: "actions",
      label: "Thao tác",
      minWidth: 120,
      align: "center" as const,
      sortable: false,
      render: (_: any, row: MappedRateConfiguration & { stt: number }) => (
        <Box sx={{ display: "flex", gap: 1, justifyContent: "center" }}>
          <Tooltip title="Chỉnh sửa">
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                onEditRate(row);
              }}
              color="primary"
              disabled={actionLoading === row.id}
              sx={{
                "&:hover": {
                  backgroundColor: "primary.light",
                  color: "white",
                },
              }}
            >
              {actionLoading === row.id ? (
                <CircularProgress size={20} />
              ) : (
                <Edit fontSize="small" />
              )}
            </IconButton>
          </Tooltip>
          <Tooltip title="Xóa">
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                onDeleteRate(row);
              }}
              color="error"
              disabled={actionLoading === row.id}
              sx={{
                "&:hover": {
                  backgroundColor: "error.light",
                  color: "white",
                },
              }}
            >
              <Delete fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    };

    return [
      selectionColumn,
      sttColumn,
      nameColumn,
      dayTypeColumn,
      timePeriodColumn,
      timeRangeColumn,
      multiplierColumn,
      hoursColumn,
      statusColumn,
      actionsColumn,
    ];
  }, [
    isAllSelected,
    selectedRows.length,
    getDayTypeLabel,
    getDayTypeColor,
    getTimePeriodLabel,
    actionLoading,
    onEditRate,
    onDeleteRate,
    handleSelectAll,
    handleSelectRow,
    isRowSelected,
  ]);

  // Hiển thị loading
  if (loading) {
    return (
      <Box
        sx={{ border: "1px solid", borderColor: "divider", borderRadius: 2 }}
      >
        <Box display="flex" justifyContent="center" alignItems="center" py={6}>
          <CircularProgress size={40} />
          <Typography variant="body1" sx={{ ml: 2 }}>
            Đang tải dữ liệu...
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 2,
        overflow: "hidden",
      }}
    >
      <TableComponent
        columns={columns}
        data={sortedData}
        sortColumn={internalSortColumn || undefined}
        sortDirection={internalSortDirection}
        onSort={handleSort}
        onRowClick={onRowClick}
        style={{ minWidth: "1200px" }}
      />

      {/* Empty state */}
      {sortedData.length === 0 && !loading && (
        <Box display="flex" justifyContent="center" alignItems="center" py={6}>
          <Typography variant="body1" color="text.secondary">
            Không có dữ liệu cấu hình tỷ lệ
          </Typography>
        </Box>
      )}
    </Box>
  );
}

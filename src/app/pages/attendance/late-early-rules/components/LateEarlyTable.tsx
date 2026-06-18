// src/pages/late-early-rule/components/LateEarlyTable.tsx
import { useState } from "react";
import {
  Box,
  Chip,
  IconButton,
  Tooltip,
  Switch,
  FormControlLabel,
  Typography,
  Menu,
  MenuItem,
  Checkbox,
} from "@mui/material";
import { Edit, Delete, MoreVert } from "@mui/icons-material";
import TableComponent from "../../../../components/table";
import "./LateEarlyTable.css";
export interface LateEarlyRule {
  id?: number;
  name: string;
  ruleType: "late" | "early" | "both";
  applicableTo: "all" | "department" | "position" | "individual";
  departmentId: number | null;
  positionId: number | null;
  employeeId: number | null;
  gracePeriod: number;
  deductionType: "salary" | "leave" | "warning" | "none";
  deductionAmount: string | null;
  maxOccurrences: number;
  periodType: "day" | "week" | "month" | "quarter" | "year";
  isActive: boolean;
  description?: string;
  effectiveFrom: string;
  effectiveTo: string | null;
  createdBy: number;
  updatedBy: number;
  createdAt: string;
  updatedAt: string;
}

interface Props {
  data: LateEarlyRule[];
  onEdit: (rule: LateEarlyRule) => void;
  onDelete: (rule: LateEarlyRule) => void;
  onToggleActive: (id: number, active: boolean) => void;
  getRuleTypeInfo: (type: string) => {
    label: string;
    icon: React.ReactNode;
    color: string;
  };
  getApplicableToInfo: (type: string) => {
    label: string;
    color: string;
  };
  selectedRules?: number[];
  onSelectedRulesChange?: (selected: number[]) => void;
}

export default function LateEarlyTable({
  data,
  onEdit,
  onDelete,
  onToggleActive,
  getRuleTypeInfo,
  getApplicableToInfo,
  selectedRules = [],
  onSelectedRulesChange,
}: Props) {
  const displayData = data || [];
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedRule, setSelectedRule] = useState<LateEarlyRule | null>(null);

  console.log("du litru tỏng table:", displayData);

  // 🟪 Xử lý chọn tất cả
  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!onSelectedRulesChange) return;

    if (event.target.checked) {
      const allIds = displayData
        .map((rule) => rule.id)
        .filter((id): id is number => id !== undefined && id !== null);
      onSelectedRulesChange(allIds);
    } else {
      onSelectedRulesChange([]);
    }
  };

  // 🟪 Xử lý chọn một item
  const handleSelect = (id: number) => {
    if (!onSelectedRulesChange) return;

    const selectedIndex = selectedRules.indexOf(id);
    let newSelected: number[] = [];

    if (selectedIndex === -1) {
      newSelected = [...selectedRules, id];
    } else {
      newSelected = selectedRules.filter((item) => item !== id);
    }

    onSelectedRulesChange(newSelected);
  };

  // 🟪 Kiểm tra xem item có được chọn không
  const isSelected = (id: number) => selectedRules.includes(id);

  // 🟪 Kiểm tra xem tất cả có được chọn không
  const isAllSelected =
    displayData.length > 0 &&
    selectedRules.length === displayData.filter((rule) => rule.id).length;

  // 🟪 Kiểm tra indeterminate state
  const isIndeterminate = selectedRules.length > 0 && !isAllSelected;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const formatCurrency = (amount: string | null) => {
    if (!amount) return "—";
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(parseFloat(amount));
  };

  const getDeductionLabel = (type: string) => {
    const labels: Record<string, string> = {
      salary: "Trừ lương",
      leave: "Trừ phép",
      warning: "Cảnh cáo",
      none: "Không trừ",
    };
    return labels[type] || type;
  };

  const getPeriodLabel = (type: string) => {
    const labels: Record<string, string> = {
      day: "ngày",
      week: "tuần",
      month: "tháng",
      quarter: "quý",
      year: "năm",
    };
    return labels[type] || type;
  };

  const handleToggleActive = (id: number, active: boolean) => {
    onToggleActive(id, active);
  };

  const handleEdit = (rule: LateEarlyRule) => {
    onEdit(rule);
  };

  const handleDelete = (rule: LateEarlyRule) => {
    onDelete(rule);
  };

  const handleMenuOpen = (
    event: React.MouseEvent<HTMLElement>,
    rule: LateEarlyRule
  ) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
    setSelectedRule(rule);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedRule(null);
  };

  const handleMenuDelete = () => {
    if (selectedRule) {
      handleDelete(selectedRule);
    }
    handleMenuClose();
  };

  // 🟪 Xử lý click vào row
  const handleRowClick = (row: LateEarlyRule) => {
    if (onSelectedRulesChange && row.id) {
      handleSelect(row.id);
    }
  };

  if (displayData.length === 0) {
    return (
      <Box className="late-early-empty" sx={{ textAlign: "center", py: 8 }}>
        <Typography variant="h6" color="text.secondary">
          Không có quy định nào
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Không tìm thấy quy định phù hợp với bộ lọc
        </Typography>
      </Box>
    );
  }

  const columns = [
    // 🟪 Cột chọn (checkbox)
    {
      id: "selection",
      label: (
        <Checkbox
          size="small"
          indeterminate={isIndeterminate}
          checked={isAllSelected}
          onChange={handleSelectAll}
          disabled={!onSelectedRulesChange}
          onClick={(e) => e.stopPropagation()}
        />
      ),
      minWidth: 60,
      align: "center" as const,
      render: (_: any, row: LateEarlyRule) => (
        <Checkbox
          size="small"
          checked={row.id ? isSelected(row.id) : false}
          onChange={() => row.id && handleSelect(row.id)}
          onClick={(e) => e.stopPropagation()}
          disabled={!onSelectedRulesChange || !row.id}
        />
      ),
    },
    // 🟪 Cột STT - tự tăng
    {
      id: "stt",
      label: "STT",
      minWidth: 60,
      align: "center" as const,
      render: (_: any, __: LateEarlyRule, index: number) => (
        <Typography variant="body2" color="text.secondary">
          {index + 1}
        </Typography>
      ),
    },
    {
      id: "name",
      label: "Tên quy định",
      minWidth: 180,
      render: (value: string, row: LateEarlyRule) => {
        const info = getRuleTypeInfo(row.ruleType);
        return (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Box
              sx={{
                width: 24,
                height: 24,
                borderRadius: "50%",
                backgroundColor: `${info.color}20`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: info.color,
                fontSize: 14,
              }}
            >
              {info.icon}
            </Box>
            <Box>
              <Typography variant="body2" fontWeight={500}>
                {value}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {info.label}
              </Typography>
            </Box>
          </Box>
        );
      },
    },
    {
      id: "applicableTo",
      label: "Đối tượng áp dụng",
      minWidth: 130,
      render: (value: string, row: LateEarlyRule) => {
        const info = getApplicableToInfo(value);
        let detail = "";

        switch (value) {
          case "department":
            detail = `Phòng ban ${row.departmentId}`;
            break;
          case "position":
            detail = `Chức vụ ${row.positionId}`;
            break;
          case "individual":
            detail = `NV ${row.employeeId}`;
            break;
          default:
            detail = "Toàn công ty";
        }

        return (
          <Box>
            <Chip
              label={info.label}
              size="small"
              sx={{
                bgcolor: info.color,
                color: "#fff",
                mb: 0.5,
              }}
            />
            <Typography
              variant="caption"
              display="block"
              color="text.secondary"
            >
              {detail}
            </Typography>
          </Box>
        );
      },
    },
    {
      id: "gracePeriod",
      label: "Thời gian cho phép",
      minWidth: 100,
      render: (value: number) => (
        <Typography variant="body2" fontWeight={500}>
          {value} phút
        </Typography>
      ),
    },
    {
      id: "deduction",
      label: "Hình thức xử lý",
      minWidth: 120,
      render: (_: any, row: LateEarlyRule) => (
        <Box>
          <Typography variant="body2">
            {getDeductionLabel(row.deductionType)}
          </Typography>
          {row.deductionType === "salary" && row.deductionAmount && (
            <Typography variant="caption" color="text.secondary">
              {formatCurrency(row.deductionAmount)}
            </Typography>
          )}
        </Box>
      ),
    },
    {
      id: "maxOccurrences",
      label: "Số lần cho phép",
      minWidth: 100,
      render: (value: number, row: LateEarlyRule) => (
        <Typography variant="body2">
          {value} lần/{getPeriodLabel(row.periodType)}
        </Typography>
      ),
    },
    {
      id: "effectiveFrom",
      label: "Hiệu lực từ",
      minWidth: 110,
      render: (value: string) => formatDate(value),
    },
    {
      id: "effectiveTo",
      label: "Hiệu lực đến",
      minWidth: 110,
      render: (value: string | null) => (value ? formatDate(value) : "—"),
    },
    {
      id: "isActive",
      label: "Trạng thái",
      minWidth: 100,
      align: "center" as const,
      render: (_: any, row: LateEarlyRule) => (
        <FormControlLabel
          control={
            <Switch
              size="small"
              checked={row.isActive}
              onChange={(_, checked) =>
                row.id && handleToggleActive(row.id, checked)
              }
              onClick={(e) => e.stopPropagation()}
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
      minWidth: 80,
      align: "center" as const,
      render: (_: any, row: LateEarlyRule) => (
        <Box sx={{ display: "flex", gap: 0.5 }}>
          <Tooltip title="Sửa">
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                handleEdit(row);
              }}
              color="primary"
            >
              <Edit />
            </IconButton>
          </Tooltip>
          <Tooltip title="Tùy chọn">
            <IconButton
              size="small"
              onClick={(e) => handleMenuOpen(e, row)}
              color="default"
            >
              <MoreVert />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ];

  return (
    <>
      <TableComponent
        columns={columns}
        data={displayData}
        style={{ minHeight: 400 }}
        className="late-early-table"
        onRowClick={handleRowClick}
      />

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        onClick={(e) => e.stopPropagation()}
      >
        <MenuItem onClick={handleMenuDelete}>
          <Delete sx={{ mr: 1, fontSize: 20, color: "error.main" }} />
          Xóa quy định
        </MenuItem>
      </Menu>
    </>
  );
}

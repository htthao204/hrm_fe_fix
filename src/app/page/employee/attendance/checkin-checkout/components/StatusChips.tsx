// src/pages/employee/components/StatusChips.tsx
import React from "react";
import { Chip } from "@mui/material";

export const getActionChip = (action: string) => {
  const actionConfig = {
    CHECKIN: { label: "Check-in", color: "primary" as const },
    CHECKOUT: { label: "Check-out", color: "secondary" as const },
  };

  const config = actionConfig[action as keyof typeof actionConfig] || {
    label: action,
    color: "default" as const,
  };

  return (
    <Chip
      label={config.label}
      color={config.color}
      size="small"
      variant="filled"
    />
  );
};

export const getStatusChip = (status: string) => {
  const statusConfig = {
    present: { label: "Có mặt", color: "success" as const },
    absent: { label: "Vắng mặt", color: "error" as const },
    late: { label: "Đi trễ", color: "warning" as const },
    early_leave: { label: "Về sớm", color: "info" as const },
  };

  const config = statusConfig[status as keyof typeof statusConfig] || {
    label: status,
    color: "default" as const,
  };

  return (
    <Chip
      label={config.label}
      color={config.color}
      size="small"
      variant="filled"
    />
  );
};

// Export mặc định nếu cần
const StatusChips = {
  getActionChip,
  getStatusChip,
};

export default StatusChips;

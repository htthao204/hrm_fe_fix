import React, { useState } from "react";
import { Card, CardContent, Typography, Button, Box } from "@mui/material";
import { Add, Event } from "@mui/icons-material";
import RateConfigurationsTable from "./RateConfigurationsTable";
import EmptyRateConfigurations from "./EmptyRateConfigurations";

// Update types to match API response - multiplier is string from API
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

interface OvertimeRules {
  rateConfigurations: RateConfiguration[];
}

interface Props {
  rules: OvertimeRules;
  loading: boolean;
  actionLoading: number | null;
  onAddRate: () => void;
  onEditRate: (rate: RateConfiguration) => void;
  onDeleteRate: (rate: RateConfiguration) => void;
  getDayTypeLabel: (type: string) => string;
  getTimePeriodLabel: (period: string) => string;
  getDayTypeColor: (type: string) => any;
}

export default function RateConfigurations({
  rules,
  loading,
  actionLoading,
  onAddRate,
  onEditRate,
  onDeleteRate,
  getDayTypeLabel,
  getTimePeriodLabel,
  getDayTypeColor,
}: Props) {
  const rateConfigurations = rules.rateConfigurations || [];

  // State cho table
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  const [sortColumn, setSortColumn] = useState<string>("");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  // Handlers
  const handleSort = (columnId: string) => {
    setSortColumn(columnId);
    setSortDirection(
      sortColumn === columnId && sortDirection === "asc" ? "desc" : "asc"
    );
  };

  const handleRowClick = (rate: RateConfiguration) => {
    console.log("Click row:", rate);
    // Có thể mở modal xem chi tiết
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setPage(1);
  };

  // Hiển thị empty state nếu không có dữ liệu
  if (!loading && rateConfigurations.length === 0) {
    return (
      <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
        <CardContent>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 3,
            }}
          >
            <Typography
              variant="h6"
              sx={{
                display: "flex",
                alignItems: "center",
                fontWeight: "bold",
                color: "primary.main",
              }}
            >
              <Event sx={{ mr: 2 }} />
              Hệ số lương làm thêm
            </Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={onAddRate}
              sx={{ borderRadius: 2 }}
            >
              Thêm hệ số
            </Button>
          </Box>
          <EmptyRateConfigurations onAddRate={onAddRate} />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
      <CardContent>
        {/* Header */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 3,
          }}
        >
          <Typography
            variant="h6"
            sx={{
              display: "flex",
              alignItems: "center",
              fontWeight: "bold",
              color: "primary.main",
            }}
          >
            <Event sx={{ mr: 2 }} />
            Hệ số lương làm thêm
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={onAddRate}
            sx={{ borderRadius: 2 }}
          >
            Thêm hệ số
          </Button>
        </Box>

        <RateConfigurationsTable
          rateConfigurations={rateConfigurations}
          actionLoading={actionLoading}
          onEditRate={onEditRate}
          onDeleteRate={onDeleteRate}
          getDayTypeLabel={getDayTypeLabel}
          getTimePeriodLabel={getTimePeriodLabel}
          getDayTypeColor={getDayTypeColor}
          page={page}
          pageSize={pageSize}
          total={rateConfigurations.length}
          loading={loading}
          sortColumn={sortColumn}
          sortDirection={sortDirection}
          onSort={handleSort}
          onRowClick={handleRowClick}
          onPageSizeChange={handlePageSizeChange}
          selectedRows={selectedRows}
          onSelectedRowsChange={setSelectedRows}
        />
      </CardContent>
    </Card>
  );
}

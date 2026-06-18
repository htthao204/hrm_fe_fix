// src/pages/payroll/configuration/allowance/components/AllowanceGridView.tsx
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  Button,
} from "@mui/material";
import { MonetizationOn, MoneyOff, Edit, Delete } from "@mui/icons-material";
import PaginationComponent from "../../../../../components/pagination";
import type { SalaryTypeItem } from "../../../../../types/salaryTypeTypes";

interface AllowanceGridViewProps {
  data: SalaryTypeItem[];
  page: number;
  pageSize: number;
  total: number;
  onEdit: (row: SalaryTypeItem) => void;
  onDelete: (row: SalaryTypeItem) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export default function AllowanceGridView({
  data,
  page,
  pageSize,
  total,
  onEdit,
  onDelete,
  onPageChange,
  onPageSizeChange,
}: AllowanceGridViewProps) {
  return (
    <>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
          gap: 2,
          mb: 2,
        }}
      >
        {data.map((item) => (
          <Card
            key={item.id}
            sx={{
              border: "1px solid",
              borderColor: "divider",
              "&:hover": {
                boxShadow: 2,
                borderColor: "primary.main",
              },
            }}
          >
            <Box
              sx={{
                height: 4,
                backgroundColor:
                  item.category === "allowance" ? "success.main" : "error.main",
              }}
            />
            <CardContent>
              <Box>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: "bold",
                    mb: 1,
                    color:
                      item.category === "allowance"
                        ? "success.main"
                        : "error.main",
                  }}
                >
                  {item.name}
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 2 }}
                >
                  {item.code}
                </Typography>

                <Box sx={{ mb: 2 }}>
                  <Chip
                    icon={
                      item.category === "allowance" ? (
                        <MonetizationOn />
                      ) : (
                        <MoneyOff />
                      )
                    }
                    label={
                      item.category === "allowance" ? "Phụ cấp" : "Khấu trừ"
                    }
                    size="small"
                    color={item.category === "allowance" ? "success" : "error"}
                    sx={{ mb: 1 }}
                  />
                </Box>

                <Box sx={{ mb: 2 }}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      mb: 0.5,
                    }}
                  >
                    <Typography variant="body2" color="text.secondary">
                      Chịu thuế:
                    </Typography>
                    <Chip
                      label={item.is_taxable ? "Có" : "Không"}
                      size="small"
                      color={item.is_taxable ? "warning" : "success"}
                    />
                  </Box>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      mb: 0.5,
                    }}
                  >
                    <Typography variant="body2" color="text.secondary">
                      Trạng thái:
                    </Typography>
                    <Chip
                      label={item.is_active ? "Hoạt động" : "Tạm ngừng"}
                      size="small"
                      color={item.is_active ? "success" : "default"}
                    />
                  </Box>
                </Box>

                {item.description && (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      mb: 2,
                      fontStyle: "italic",
                      borderLeft: "3px solid",
                      borderColor: "divider",
                      pl: 1,
                    }}
                  >
                    {item.description}
                  </Typography>
                )}

                <Box sx={{ display: "flex", gap: 1 }}>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<Edit />}
                    onClick={() => onEdit(item)}
                    fullWidth
                  >
                    Sửa
                  </Button>
                  <Button
                    variant="outlined"
                    size="small"
                    color="error"
                    startIcon={<Delete />}
                    onClick={() => onDelete(item)}
                    fullWidth
                  >
                    Xóa
                  </Button>
                </Box>
              </Box>
            </CardContent>
          </Card>
        ))}
      </Box>

      <Box sx={{ mt: 2 }}>
        <PaginationComponent
          page={page}
          pageSize={pageSize}
          total={total}
          onChange={onPageChange}
        />
      </Box>
    </>
  );
}

import React from "react";
import {
  Box,
  Typography,
  Button,
  TableCell,
  TableRow,
  TableBody,
  Table,
  TableContainer,
} from "@mui/material";
import { Add, Event } from "@mui/icons-material";

interface Props {
  onAddRate: () => void;
}

export default function EmptyRateConfigurations({ onAddRate }: Props) {
  return (
    <TableContainer>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell sx={{ fontWeight: "bold", fontSize: "1rem" }}>
              Tên cấu hình
            </TableCell>
            <TableCell sx={{ fontWeight: "bold", fontSize: "1rem" }}>
              Loại ngày
            </TableCell>
            <TableCell sx={{ fontWeight: "bold", fontSize: "1rem" }}>
              Khung giờ
            </TableCell>
            <TableCell sx={{ fontWeight: "bold", fontSize: "1rem" }}>
              Thời gian
            </TableCell>
            <TableCell sx={{ fontWeight: "bold", fontSize: "1rem" }}>
              Hệ số lương
            </TableCell>
            <TableCell sx={{ fontWeight: "bold", fontSize: "1rem" }}>
              Giới hạn (giờ)
            </TableCell>
            <TableCell sx={{ fontWeight: "bold", fontSize: "1rem" }}>
              Trạng thái
            </TableCell>
            <TableCell sx={{ fontWeight: "bold", fontSize: "1rem" }}>
              Thao tác
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
              <Box sx={{ textAlign: "center" }}>
                <Event
                  sx={{
                    fontSize: 48,
                    color: "text.secondary",
                    mb: 2,
                  }}
                />
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  Chưa có cấu hình hệ số lương nào
                </Typography>
                <Button
                  variant="outlined"
                  startIcon={<Add />}
                  onClick={onAddRate}
                >
                  Thêm hệ số đầu tiên
                </Button>
              </Box>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </TableContainer>
  );
}

// Thêm TableHead component để sử dụng trong EmptyRateConfigurations
const TableHead = ({ children }: { children: React.ReactNode }) => (
  <thead>{children}</thead>
);

import React from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  Chip,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import { AccessTime } from "@mui/icons-material";
import { getActionChip, getStatusChip } from "./StatusChips";

interface AttendanceHistoryTableProps {
  historyLoading: boolean;
  attendanceHistory: any[];
  currentDate: string;
}

const AttendanceHistoryTable: React.FC<AttendanceHistoryTableProps> = ({
  historyLoading,
  attendanceHistory,
  currentDate,
}) => {
  const formatTime = (dateString: string): string => {
    try {
      return new Date(dateString).toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
    } catch {
      return "--:--";
    }
  };

  const formatDate = (dateString: string): string => {
    try {
      return new Date(dateString).toLocaleDateString("vi-VN");
    } catch {
      return "--/--/----";
    }
  };

  return (
    <Card className="glass-card mt-3" sx={{ flex: 1, width: "100%" }}>
      <CardContent>
        <Box className="section-header">
          <Typography
            variant="h6"
            className="flex-align-center"
            sx={{ fontWeight: "bold" }}
          >
            <AccessTime sx={{ mr: 1 }} />
            Lịch sử điểm danh hôm nay ({currentDate})
          </Typography>
          <Typography variant="body2" color="textSecondary" sx={{ mt: 0.5 }}>
            Tổng cộng: {attendanceHistory.length} bản ghi
          </Typography>
        </Box>

        {historyLoading ? (
          <Box className="text-center py-4">
            <CircularProgress />
            <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
              Đang tải lịch sử điểm danh...
            </Typography>
          </Box>
        ) : attendanceHistory.length > 0 ? (
          <TableContainer component={Paper} variant="outlined" sx={{ mt: 2 }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>
                    <strong>Thời gian</strong>
                  </TableCell>
                  <TableCell>
                    <strong>Hành động</strong>
                  </TableCell>
                  <TableCell>
                    <strong>Trạng thái</strong>
                  </TableCell>
                  <TableCell>
                    <strong>Độ tin cậy</strong>
                  </TableCell>
                  <TableCell>
                    <strong>Nguồn</strong>
                  </TableCell>
                  <TableCell>
                    <strong>Ghi chú</strong>
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {attendanceHistory.map((record, index) => (
                  <TableRow key={record.id || index} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight="medium">
                        {formatTime(record.timestamp)}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {formatDate(record.timestamp)}
                      </Typography>
                    </TableCell>
                    <TableCell>{getActionChip(record.action)}</TableCell>
                    <TableCell>{getStatusChip(record.status)}</TableCell>
                    <TableCell>
                      <Chip
                        label={`${record.confidence}%`}
                        color={record.confidence > 80 ? "success" : "warning"}
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {record.source === "FACE_RECOGNITION"
                          ? "Nhận diện khuôn mặt"
                          : record.source}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="textSecondary">
                        {record.notes || "Không có ghi chú"}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <Box className="text-center py-4">
            <Typography variant="body1" color="textSecondary">
              📊 Chưa có lịch sử điểm danh nào hôm nay
            </Typography>
            <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
              Hãy sử dụng nút "Điểm danh bằng khuôn mặt" để điểm danh lần đầu
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default AttendanceHistoryTable;

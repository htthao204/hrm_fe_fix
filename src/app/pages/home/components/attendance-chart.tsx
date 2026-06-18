import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Box, Typography, useTheme } from "@mui/material";
import { TrendingUp } from "@mui/icons-material";
import { attendanceData, barConfig } from "../data-tmpl/data";

export default function AttendanceChart() {
  const theme = useTheme();

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <Box
          sx={{
            backgroundColor: "white",
            p: 2,
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
            boxShadow: 2,
          }}
        >
          <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
            {label}
          </Typography>
          {payload.map((entry: any, index: number) => (
            <Typography key={index} variant="body2" sx={{ color: entry.color }}>
              {entry.name}: {entry.value} người
            </Typography>
          ))}
        </Box>
      );
    }
    return null;
  };

  return (
    <Box sx={{ width: "100%", height: "100%", p: 2 }}>
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Typography
          variant="h6"
          sx={{
            fontWeight: 600,
            color: "primary.main",
            display: "flex",
            fontSize: "18px",
            alignItems: "center",
            gap: 1,
          }}
        >
          <TrendingUp />
          Thống kê điểm danh
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Tuần này
        </Typography>
      </Box>

      {/* Chart */}
      <ResponsiveContainer width="100%" height="80%">
        <BarChart
          data={attendanceData}
          margin={{ top: 10, right: 10, left: 10, bottom: 10 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke={theme.palette.divider}
            vertical={false}
          />
          <XAxis
            dataKey="day"
            axisLine={false}
            tickLine={false}
            tick={{ fill: theme.palette.text.secondary, fontSize: 12 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: theme.palette.text.secondary, fontSize: 12 }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            verticalAlign="top"
            height={36}
            iconType="circle"
            iconSize={8}
            wrapperStyle={{
              fontSize: "12px",
            }}
          />
          {barConfig.map((bar) => (
            <Bar
              key={bar.dataKey}
              dataKey={bar.dataKey}
              fill={bar.fill}
              name={bar.name}
              radius={[4, 4, 0, 0]}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>

      {/* Footer Stats */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",

          pt: 2,
          borderTop: "1px solid",
          borderColor: "divider",
        }}
      >
        <Box sx={{ textAlign: "center" }}>
          <Typography variant="body2" color="text.secondary">
            Tổng điểm danh
          </Typography>
          <Typography variant="h6" color="primary.main" fontWeight="bold">
            {attendanceData.reduce((sum, day) => sum + (day.present || 0), 0)}
          </Typography>
        </Box>
        <Box sx={{ textAlign: "center" }}>
          <Typography variant="body2" color="text.secondary">
            Trung bình/ngày
          </Typography>
          <Typography variant="h6" color="success.main" fontWeight="bold">
            {Math.round(
              attendanceData.reduce((sum, day) => sum + (day.present || 0), 0) /
                attendanceData.length
            )}
          </Typography>
        </Box>
        <Box sx={{ textAlign: "center" }}>
          <Typography variant="body2" color="text.secondary">
            Tỷ lệ có mặt
          </Typography>
          <Typography variant="h6" color="info.main" fontWeight="bold">
            {Math.round(
              (attendanceData.reduce(
                (sum, day) => sum + (day.present || 0),
                0
              ) /
                attendanceData.reduce(
                  (sum, day) => sum + (day.total || 0),
                  0
                )) *
                100
            )}
            %
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

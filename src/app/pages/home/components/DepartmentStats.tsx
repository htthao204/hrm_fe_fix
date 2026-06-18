// components/department-stats.tsx
import { Box, Typography, LinearProgress, Chip } from "@mui/material";
import { Groups, Person } from "@mui/icons-material";

interface DepartmentStatsProps {
  department: string;
  employeeCount: number;
  attendanceRate: number;
  todayPresent: number;
}

export default function DepartmentStats() {
  const departments: DepartmentStatsProps[] = [
    {
      department: "Phòng Kỹ thuật",
      employeeCount: 24,
      attendanceRate: 92,
      todayPresent: 22,
    },
    {
      department: "Phòng Kinh doanh",
      employeeCount: 18,
      attendanceRate: 88,
      todayPresent: 16,
    },
    {
      department: "Phòng Nhân sự",
      employeeCount: 8,
      attendanceRate: 95,
      todayPresent: 8,
    },
    {
      department: "Phòng Kế toán",
      employeeCount: 6,
      attendanceRate: 83,
      todayPresent: 5,
    },
  ];

  const getProgressColor = (rate: number) => {
    if (rate >= 90) return "success";
    if (rate >= 80) return "warning";
    return "error";
  };

  return (
    <Box sx={{ p: 2 }}>
      <Typography
        variant="h6"
        sx={{
          mb: 2,
          display: "flex",
          alignItems: "center",
          gap: 1,
          color: "primary.main",
          fontWeight: "bold",
          fontSize: "18px",
        }}
      >
        <Groups /> Thống kê theo phòng ban
      </Typography>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {departments.map((dept, index) => (
          <Box
            key={index}
            sx={{ p: 2, border: "1px solid #e0e0e0", borderRadius: 2 }}
          >
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 1,
              }}
            >
              <Typography variant="subtitle1" fontWeight="bold">
                {dept.department}
              </Typography>
              <Chip
                label={`${dept.attendanceRate}%`}
                color={getProgressColor(dept.attendanceRate)}
                size="small"
              />
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
              <Person fontSize="small" color="action" />
              <Typography variant="body2" color="text.secondary">
                {dept.todayPresent}/{dept.employeeCount} nhân viên có mặt
              </Typography>
            </Box>

            <LinearProgress
              variant="determinate"
              value={dept.attendanceRate}
              color={getProgressColor(dept.attendanceRate)}
              sx={{ height: 8, borderRadius: 4 }}
            />
          </Box>
        ))}
      </Box>
    </Box>
  );
}

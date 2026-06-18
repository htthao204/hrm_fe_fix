import React from "react";
import {
  Card,
  CardContent,
  Typography,
  Grid,
  Paper,
  Chip,
  Tooltip,
  Box,
} from "@mui/material";
import type { WorkTimeRulesProps } from "../types/workTimeTypes";

const WorkingDaysSection: React.FC<WorkTimeRulesProps> = ({
  rules,
  onRulesChange,
}) => {
  const daysOfWeek = [
    { id: 1, name: "CN", fullName: "Chủ nhật" },
    { id: 2, name: "T2", fullName: "Thứ 2" },
    { id: 3, name: "T3", fullName: "Thứ 3" },
    { id: 4, name: "T4", fullName: "Thứ 4" },
    { id: 5, name: "T5", fullName: "Thứ 5" },
    { id: 6, name: "T6", fullName: "Thứ 6" },
    { id: 7, name: "T7", fullName: "Thứ 7" },
  ];

  const handleWorkingDayChange = (day: number) => {
    const newWorkingDays = rules.workingDays.includes(day)
      ? rules.workingDays.filter((d) => d !== day)
      : [...rules.workingDays, day];

    onRulesChange({ workingDays: newWorkingDays });
  };

  const getDayColor = (dayId: number) => {
    return rules.workingDays.includes(dayId) ? "primary" : "default";
  };

  return (
    <Grid item xs={12} md={6} sx={{ width: "100%" }}>
      <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Typography
            variant="h6"
            gutterBottom
            sx={{ fontWeight: "bold", color: "primary.main" }}
          >
            Ngày làm việc trong tuần
          </Typography>

          <Box sx={{ mt: 3, mb: 2 }}>
            <Grid container spacing={1}>
              {daysOfWeek.map((day) => (
                <Grid item xs key={day.id}>
                  <Tooltip title={day.fullName}>
                    <Chip
                      label={day.name}
                      onClick={() => handleWorkingDayChange(day.id)}
                      color={getDayColor(day.id)}
                      variant={
                        rules.workingDays.includes(day.id)
                          ? "filled"
                          : "outlined"
                      }
                      sx={{
                        width: "100%",
                        height: 48,
                        fontSize: "1rem",
                        fontWeight: "bold",
                        cursor: "pointer",
                        transition: "all 0.3s",
                        "&:hover": {
                          transform: "scale(1.05)",
                        },
                      }}
                    />
                  </Tooltip>
                </Grid>
              ))}
            </Grid>
          </Box>

          <Paper
            sx={{
              p: 2,
              bgcolor: "success.light",
              color: "white",
              borderRadius: 2,
            }}
          >
            <Typography variant="body2" align="center">
              Tổng số ngày làm việc:
              <Typography
                variant="h6"
                component="span"
                sx={{ ml: 1, fontWeight: "bold" }}
              >
                {rules.workingDays.length} ngày/tuần
              </Typography>
            </Typography>
          </Paper>
        </CardContent>
      </Card>
    </Grid>
  );
};

export default WorkingDaysSection;

import React from "react";
import {
  Card,
  CardContent,
  Typography,
  Grid,
  Paper,
  LinearProgress,
} from "@mui/material";
import { Schedule, WbSunny, NightsStay } from "@mui/icons-material";
import type { WorkTimeRulesProps } from "../types/workTimeTypes";

interface BasicWorkTimeSectionProps extends WorkTimeRulesProps {
  workingHours: number;
}

const BasicWorkTimeSection: React.FC<BasicWorkTimeSectionProps> = ({
  rules,
  onRulesChange,
  workingHours,
}) => {
  return (
    <Grid item xs={12} md={6} sx={{ width: "100%" }}>
      <Card
        sx={{
          borderRadius: 3,
          boxShadow: 3,
          display: "flex",
          height: "100%",
        }}
      >
        <CardContent
          sx={{
            p: 3,
            width: "100%",
            display: "flex",
            flexDirection: "column",
            flex: 1,
          }}
        >
          <Typography
            variant="h6"
            gutterBottom
            sx={{
              display: "flex",

              alignItems: "center",
              fontWeight: "bold",
              color: "primary.main",
            }}
          >
            <Schedule sx={{ mr: 2 }} />
            Giờ làm việc cơ bản
          </Typography>

          <Grid container spacing={3} sx={{ mt: 1, display: "flex", flex: 1 }}>
            <Grid item xs={12} md={6} sx={{ flex: 1 }}>
              <Typography
                variant="subtitle2"
                gutterBottom
                sx={{ fontWeight: "bold" }}
              >
                <WbSunny sx={{ fontSize: 16, mr: 1 }} />
                Giờ bắt đầu
              </Typography>
              <input
                type="time"
                value={rules.startTime}
                onChange={(e) => onRulesChange({ startTime: e.target.value })}
                className="time-input modern"
              />
            </Grid>

            <Grid item xs={12} md={6} sx={{ flex: 1 }}>
              <Typography
                variant="subtitle2"
                gutterBottom
                sx={{ fontWeight: "bold" }}
              >
                <NightsStay sx={{ fontSize: 16, mr: 1 }} />
                Giờ kết thúc
              </Typography>
              <input
                type="time"
                value={rules.endTime}
                onChange={(e) => onRulesChange({ endTime: e.target.value })}
                className="time-input modern"
              />
            </Grid>

            <Grid item xs={12} md={6} sx={{ flex: 1 }}>
              <Paper
                sx={{
                  p: 3,
                  bgcolor: "primary.light",
                  color: "white",
                  borderRadius: 2,
                }}
              >
                <Typography variant="body2" gutterBottom>
                  Tổng thời gian làm việc thực tế
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: "bold" }}>
                  {workingHours.toFixed(1)} giờ/ngày
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={(workingHours / 8) * 100}
                  sx={{ mt: 2, height: 8, borderRadius: 4 }}
                  color="inherit"
                />
              </Paper>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Grid>
  );
};

export default BasicWorkTimeSection;

import React from "react";
import {
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Paper,
  Grid,
  FormControlLabel,
  Switch,
  IconButton,
  Tooltip,
} from "@mui/material";
import { Add, Delete } from "@mui/icons-material";
import type { WorkTimeRulesProps } from "../types/workTimeTypes";

const BreakTimesSection: React.FC<WorkTimeRulesProps> = ({
  rules,
  onRulesChange,
}) => {
  const handleBreakTimeChange = (index: number, field: string, value: any) => {
    const newBreakTimes = [...rules.breakTimes];
    newBreakTimes[index] = { ...newBreakTimes[index], [field]: value };

    // Tự động tính duration nếu startTime hoặc endTime thay đổi
    if (field === "startTime" || field === "endTime") {
      const start = new Date(`1970-01-01T${newBreakTimes[index].startTime}`);
      const end = new Date(`1970-01-01T${newBreakTimes[index].endTime}`);
      const diffMs = end.getTime() - start.getTime();
      newBreakTimes[index].duration = Math.max(0, diffMs / (1000 * 60));
    }

    onRulesChange({ breakTimes: newBreakTimes });
  };

  const addBreakTime = () => {
    const newBreakTimes = [
      ...rules.breakTimes,
      {
        name: "Nghỉ giải lao",
        startTime: "15:00",
        endTime: "15:15",
        duration: 15,
        isPaid: false,
      },
    ];
    onRulesChange({ breakTimes: newBreakTimes });
  };

  const removeBreakTime = (index: number) => {
    const newBreakTimes = rules.breakTimes.filter((_, i) => i !== index);
    onRulesChange({ breakTimes: newBreakTimes });
  };

  return (
    <Grid item xs={12} sx={{ width: "100%" }}>
      <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
        <CardContent sx={{ p: 3 }}>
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
              sx={{ fontWeight: "bold", color: "primary.main" }}
            >
              Thời gian nghỉ trong ngày
            </Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={addBreakTime}
              sx={{ borderRadius: 2 }}
            >
              Thêm giờ nghỉ
            </Button>
          </Box>

          {rules.breakTimes.map((breakTime, index) => (
            <Paper
              key={index}
              sx={{
                p: 3,
                mb: 2,
                border: "2px solid",
                borderColor: "grey.200",
                borderRadius: 2,
                transition: "all 0.3s",
                "&:hover": {
                  borderColor: "primary.light",
                  boxShadow: 2,
                },
              }}
            >
              <Grid container spacing={3} alignItems="center">
                <Grid item xs={12} md={3}>
                  <Typography
                    variant="body2"
                    gutterBottom
                    sx={{ fontWeight: "bold" }}
                  >
                    Tên giờ nghỉ
                  </Typography>
                  <input
                    type="text"
                    value={breakTime.name}
                    onChange={(e) =>
                      handleBreakTimeChange(index, "name", e.target.value)
                    }
                    className="text-input modern"
                    placeholder="VD: Nghỉ trưa, Nghỉ giải lao..."
                  />
                </Grid>

                <Grid item xs={6} md={2}>
                  <Typography
                    variant="body2"
                    gutterBottom
                    sx={{ fontWeight: "bold" }}
                  >
                    Bắt đầu
                  </Typography>
                  <input
                    type="time"
                    value={breakTime.startTime}
                    onChange={(e) =>
                      handleBreakTimeChange(index, "startTime", e.target.value)
                    }
                    className="time-input modern"
                  />
                </Grid>

                <Grid item xs={6} md={2}>
                  <Typography
                    variant="body2"
                    gutterBottom
                    sx={{ fontWeight: "bold" }}
                  >
                    Kết thúc
                  </Typography>
                  <input
                    type="time"
                    value={breakTime.endTime}
                    onChange={(e) =>
                      handleBreakTimeChange(index, "endTime", e.target.value)
                    }
                    className="time-input modern"
                  />
                </Grid>

                <Grid item xs={6} md={2}>
                  <Typography
                    variant="body2"
                    gutterBottom
                    sx={{ fontWeight: "bold" }}
                  >
                    Thời gian (phút)
                  </Typography>
                  <input
                    type="number"
                    value={breakTime.duration}
                    onChange={(e) =>
                      handleBreakTimeChange(
                        index,
                        "duration",
                        parseInt(e.target.value) || 0
                      )
                    }
                    className="number-input modern"
                    min="1"
                  />
                </Grid>

                <Grid item xs={4} md={2}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={breakTime.isPaid}
                        onChange={(e) =>
                          handleBreakTimeChange(
                            index,
                            "isPaid",
                            e.target.checked
                          )
                        }
                        color="primary"
                      />
                    }
                    label={
                      <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                        {breakTime.isPaid ? "Có lương" : "Không lương"}
                      </Typography>
                    }
                  />
                </Grid>

                <Grid item xs={2} md={1}>
                  <Tooltip title="Xóa giờ nghỉ">
                    <IconButton
                      color="error"
                      onClick={() => removeBreakTime(index)}
                      sx={{
                        "&:hover": {
                          bgcolor: "error.light",
                          color: "white",
                        },
                      }}
                    >
                      <Delete />
                    </IconButton>
                  </Tooltip>
                </Grid>
              </Grid>
            </Paper>
          ))}

          {rules.breakTimes.length === 0 && (
            <Paper sx={{ p: 4, textAlign: "center", bgcolor: "grey.50" }}>
              <Typography variant="body1" color="text.secondary">
                Chưa có giờ nghỉ nào được thiết lập
              </Typography>
              <Button startIcon={<Add />} onClick={addBreakTime} sx={{ mt: 2 }}>
                Thêm giờ nghỉ đầu tiên
              </Button>
            </Paper>
          )}
        </CardContent>
      </Card>
    </Grid>
  );
};

export default BreakTimesSection;

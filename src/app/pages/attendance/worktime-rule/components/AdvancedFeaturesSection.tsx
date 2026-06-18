import React from "react";
import {
  Card,
  CardContent,
  Typography,
  Box,
  Paper,
  FormControlLabel,
  Switch,
  Grid,
} from "@mui/material";
import { NightsStay } from "@mui/icons-material";
import type { WorkTimeRulesProps } from "../types/workTimeTypes";

const AdvancedFeaturesSection: React.FC<WorkTimeRulesProps> = ({
  rules,
  onRulesChange,
}) => {
  return (
    <Grid item xs={12} md={6} sx={{ width: "100%" }}>
      <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Typography
            variant="h6"
            gutterBottom
            sx={{ fontWeight: "bold", color: "primary.main" }}
          >
            Tính năng bổ sung
          </Typography>

          <Box sx={{ mt: 2, flexDirection: "row", display: "flex", gap: 2 }}>
            {/* Giờ làm việc linh hoạt */}
            <Paper
              sx={{
                p: 2,
                mb: 2,
                border: "2px solid",
                borderColor: "primary.light",
                borderRadius: 2,
                flex: 1,
              }}
            >
              <FormControlLabel
                control={
                  <Switch
                    checked={rules.isFlexibleTime}
                    onChange={(e) =>
                      onRulesChange({ isFlexibleTime: e.target.checked })
                    }
                    color="primary"
                  />
                }
                label={
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
                      Giờ làm việc linh hoạt
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Cho phép nhân viên linh hoạt thời gian đến và về
                    </Typography>
                  </Box>
                }
                sx={{ width: "100%", m: 0 }}
              />

              {rules.isFlexibleTime && (
                <Box sx={{ mt: 2, pl: 4 }}>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Typography
                        variant="body2"
                        gutterBottom
                        sx={{ fontWeight: "bold" }}
                      >
                        Bắt đầu linh hoạt
                      </Typography>
                      <input
                        type="time"
                        value={rules.flexibleStart}
                        onChange={(e) =>
                          onRulesChange({ flexibleStart: e.target.value })
                        }
                        className="time-input modern"
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <Typography
                        variant="body2"
                        gutterBottom
                        sx={{ fontWeight: "bold" }}
                      >
                        Kết thúc linh hoạt
                      </Typography>
                      <input
                        type="time"
                        value={rules.flexibleEnd}
                        onChange={(e) =>
                          onRulesChange({ flexibleEnd: e.target.value })
                        }
                        className="time-input modern"
                      />
                    </Grid>
                  </Grid>
                </Box>
              )}
            </Paper>

            {/* Làm thêm giờ */}
            <Paper
              sx={{
                p: 2,
                mb: 2,
                flex: 1,
                border: "2px solid",
                borderColor: "warning.light",
                borderRadius: 2,
              }}
            >
              <FormControlLabel
                control={
                  <Switch
                    checked={rules.overtimeEnabled}
                    onChange={(e) =>
                      onRulesChange({ overtimeEnabled: e.target.checked })
                    }
                    color="warning"
                  />
                }
                label={
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
                      Làm thêm giờ
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Cho phép nhân viên đăng ký làm thêm giờ
                    </Typography>
                  </Box>
                }
                sx={{ width: "100%", m: 0 }}
              />
            </Paper>

            {/* Ca đêm */}
            <Paper
              sx={{
                p: 2,
                mb: 2,
                flex: 1,
                border: "2px solid",
                borderColor: "secondary.light",
                borderRadius: 2,
              }}
            >
              <FormControlLabel
                control={
                  <Switch
                    checked={rules.nightShiftEnabled}
                    onChange={(e) =>
                      onRulesChange({ nightShiftEnabled: e.target.checked })
                    }
                    color="secondary"
                  />
                }
                label={
                  <Box sx={{ display: "flex", alignItems: "center" }}>
                    <NightsStay sx={{ mr: 1 }} />
                    <Box>
                      <Typography
                        variant="subtitle1"
                        sx={{ fontWeight: "bold" }}
                      >
                        Ca đêm
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Áp dụng chế độ làm việc ca đêm
                      </Typography>
                    </Box>
                  </Box>
                }
                sx={{ width: "100%", m: 0 }}
              />

              {rules.nightShiftEnabled && (
                <Box sx={{ mt: 2, pl: 4 }}>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Typography
                        variant="body2"
                        gutterBottom
                        sx={{ fontWeight: "bold" }}
                      >
                        Bắt đầu ca đêm
                      </Typography>
                      <input
                        type="time"
                        value={rules.nightShiftStart}
                        onChange={(e) =>
                          onRulesChange({ nightShiftStart: e.target.value })
                        }
                        className="time-input modern"
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <Typography
                        variant="body2"
                        gutterBottom
                        sx={{ fontWeight: "bold" }}
                      >
                        Kết thúc ca đêm
                      </Typography>
                      <input
                        type="time"
                        value={rules.nightShiftEnd}
                        onChange={(e) =>
                          onRulesChange({ nightShiftEnd: e.target.value })
                        }
                        className="time-input modern"
                      />
                    </Grid>
                  </Grid>
                </Box>
              )}
            </Paper>
          </Box>
        </CardContent>
      </Card>
    </Grid>
  );
};

export default AdvancedFeaturesSection;

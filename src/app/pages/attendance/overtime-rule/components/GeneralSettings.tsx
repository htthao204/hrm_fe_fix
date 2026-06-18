import React from "react";
import {
  Card,
  CardContent,
  Typography,
  Grid,
  Paper,
  FormControlLabel,
  Switch,
  TextField,
  Divider,
  Box,
} from "@mui/material";
import { Settings } from "@mui/icons-material";
import type { OvertimeRules } from "../../services/overtimeRulesApi";

interface Props {
  rules: OvertimeRules;
  onRulesChange: (rules: OvertimeRules) => void;
}

export default function GeneralSettings({ rules, onRulesChange }: Props) {
  const handleToggle = (field: keyof OvertimeRules, value: boolean) => {
    onRulesChange({ ...rules, [field]: value });
  };

  const handleNumberChange = (field: keyof OvertimeRules, value: number) => {
    onRulesChange({ ...rules, [field]: value });
  };

  return (
    <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
      <CardContent sx={{ p: 3 }}>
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
          <Settings sx={{ mr: 2 }} />
          Cài đặt chung
        </Typography>

        <Grid container spacing={3} sx={{ mt: 1, width: "100%", flex: 1 }}>
          <Grid item xs={12} md={6} sx={{ flex: 1 }}>
            <Paper
              sx={{
                p: 2,
                border: "2px solid",
                borderColor: "primary.light",
                borderRadius: 2,
              }}
            >
              <FormControlLabel
                control={
                  <Switch
                    checked={rules.enabled}
                    onChange={(e) => handleToggle("enabled", e.target.checked)}
                    color="primary"
                  />
                }
                label={
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
                      Cho phép làm thêm giờ
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Kích hoạt tính năng làm thêm giờ trong hệ thống
                    </Typography>
                  </Box>
                }
                sx={{ width: "100%", m: 0 }}
              />
            </Paper>
          </Grid>

          <Grid item xs={12} md={6} sx={{ flex: 1 }}>
            <Paper
              sx={{
                p: 2,
                border: "2px solid",
                borderColor: "warning.light",
                borderRadius: 2,
              }}
            >
              <FormControlLabel
                control={
                  <Switch
                    checked={rules.requireApproval}
                    onChange={(e) =>
                      handleToggle("requireApproval", e.target.checked)
                    }
                    color="warning"
                  />
                }
                label={
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
                      Yêu cầu phê duyệt
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Tất cả đơn làm thêm cần được phê duyệt
                    </Typography>
                  </Box>
                }
                sx={{ width: "100%", m: 0 }}
              />
            </Paper>
          </Grid>
        </Grid>

        <Divider sx={{ my: 3 }} />

        <Typography
          variant="h6"
          gutterBottom
          sx={{ fontWeight: "bold", color: "primary.main" }}
        >
          Giới hạn làm thêm giờ
        </Typography>

        <Grid container spacing={4}>
          <Grid item xs={12} md={4} sx={{ flex: 1 }}>
            <Paper
              sx={{
                p: 2,
                textAlign: "center",
                bgcolor: "primary.light",
                color: "white",
                borderRadius: 2,
              }}
            >
              <Typography variant="body2" gutterBottom>
                Tối đa mỗi ngày
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: "bold" }}>
                {rules.maxDailyHours}h
              </Typography>
              <TextField
                type="number"
                value={rules.maxDailyHours}
                onChange={(e) =>
                  handleNumberChange(
                    "maxDailyHours",
                    parseInt(e.target.value) || 0
                  )
                }
                size="small"
                sx={{ mt: 1, bgcolor: "white", borderRadius: 1 }}
                InputProps={{ inputProps: { min: 1, max: 12 } }}
              />
            </Paper>
          </Grid>

          <Grid item xs={12} md={4} sx={{ flex: 1 }}>
            <Paper
              sx={{
                p: 2,
                textAlign: "center",
                bgcolor: "warning.light",
                color: "white",
                borderRadius: 2,
              }}
            >
              <Typography variant="body2" gutterBottom>
                Tối đa mỗi tuần
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: "bold" }}>
                {rules.maxWeeklyHours}h
              </Typography>
              <TextField
                type="number"
                value={rules.maxWeeklyHours}
                onChange={(e) =>
                  handleNumberChange(
                    "maxWeeklyHours",
                    parseInt(e.target.value) || 0
                  )
                }
                size="small"
                sx={{ mt: 1, bgcolor: "white", borderRadius: 1 }}
                InputProps={{ inputProps: { min: 1, max: 40 } }}
              />
            </Paper>
          </Grid>

          <Grid item xs={12} md={4} sx={{ flex: 1 }}>
            <Paper
              sx={{
                p: 2,
                textAlign: "center",
                bgcolor: "error.light",
                color: "white",
                borderRadius: 2,
              }}
            >
              <Typography variant="body2" gutterBottom>
                Tối đa mỗi tháng
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: "bold" }}>
                {rules.maxMonthlyHours}h
              </Typography>
              <TextField
                type="number"
                value={rules.maxMonthlyHours}
                onChange={(e) =>
                  handleNumberChange(
                    "maxMonthlyHours",
                    parseInt(e.target.value) || 0
                  )
                }
                size="small"
                sx={{ mt: 1, bgcolor: "white", borderRadius: 1 }}
                InputProps={{ inputProps: { min: 1, max: 100 } }}
              />
            </Paper>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
}

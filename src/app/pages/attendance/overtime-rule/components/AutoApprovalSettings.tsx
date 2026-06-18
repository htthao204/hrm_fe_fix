import React from "react";
import {
  Card,
  CardContent,
  Typography,
  Paper,
  FormControlLabel,
  Switch,
  Box,
} from "@mui/material";
import { AutoAwesome } from "@mui/icons-material";
import type { OvertimeRules } from "../../../../../types/overtimeRulesType";

interface Props {
  rules: OvertimeRules;
  onRulesChange: (rules: OvertimeRules) => void;
}

export default function AutoApprovalSettings({ rules, onRulesChange }: Props) {
  const autoApprovalSettings = rules.autoApprovalSettings || [];

  const handleSettingChange = (index: number, field: string, value: any) => {
    const newSettings = [...autoApprovalSettings];
    newSettings[index] = { ...newSettings[index], [field]: value };
    onRulesChange({ ...rules, autoApprovalSettings: newSettings });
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
          <AutoAwesome sx={{ mr: 2 }} />
          Phê duyệt tự động
        </Typography>

        {autoApprovalSettings.length === 0 ? (
          <Paper sx={{ p: 4, textAlign: "center", bgcolor: "grey.50" }}>
            <AutoAwesome
              sx={{ fontSize: 48, color: "text.secondary", mb: 2 }}
            />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Chưa có cài đặt phê duyệt tự động
            </Typography>
          </Paper>
        ) : (
          autoApprovalSettings.map((setting, index) => (
            <Paper
              key={index}
              sx={{
                p: 3,
                mb: 2,
                border: "2px solid",
                borderColor: "success.light",
                borderRadius: 2,
                transition: "all 0.3s",
                "&:hover": {
                  borderColor: "success.main",
                  boxShadow: 2,
                },
              }}
            >
              <FormControlLabel
                control={
                  <Switch
                    checked={setting.enabled}
                    onChange={(e) =>
                      handleSettingChange(index, "enabled", e.target.checked)
                    }
                    color="success"
                  />
                }
                label={
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
                      Tự động phê duyệt làm thêm dưới {setting.maxHours} giờ
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Hệ thống tự động phê duyệt mà không cần can thiệp thủ công
                    </Typography>
                  </Box>
                }
                sx={{ width: "100%", m: 0 }}
              />

              {setting.enabled && (
                <FormControlLabel
                  control={
                    <Switch
                      checked={setting.requireManagerCheck}
                      onChange={(e) =>
                        handleSettingChange(
                          index,
                          "requireManagerCheck",
                          e.target.checked
                        )
                      }
                      color="primary"
                    />
                  }
                  label="Yêu cầu quản lý xác nhận"
                  sx={{ mt: 2, ml: 0 }}
                />
              )}
            </Paper>
          ))
        )}
      </CardContent>
    </Card>
  );
}

import React from "react";
import {
  Card,
  CardContent,
  Typography,
  Paper,
  TextField,
  Box,
} from "@mui/material";
import { Warning } from "@mui/icons-material";
import type { OvertimeRules } from "../../../../../types/overtimeRulesType";

interface Props {
  rules: OvertimeRules;
  onRulesChange: (rules: OvertimeRules) => void;
}

export default function RestrictionsSettings({ rules, onRulesChange }: Props) {
  const restrictions = rules.restrictions || [];

  const handleRestrictionChange = (index: number, value: number) => {
    const newRestrictions = [...restrictions];
    newRestrictions[index].value = value;
    onRulesChange({ ...rules, restrictions: newRestrictions });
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
          <Warning sx={{ mr: 2 }} />
          Hạn chế và điều kiện
        </Typography>

        {restrictions.length === 0 ? (
          <Paper sx={{ p: 4, textAlign: "center", bgcolor: "grey.50" }}>
            <Warning sx={{ fontSize: 48, color: "text.secondary", mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Chưa có hạn chế nào
            </Typography>
          </Paper>
        ) : (
          restrictions.map((restriction, index) => (
            <Paper
              key={index}
              sx={{
                p: 3,
                mb: 2,
                border: "2px solid",
                borderColor: "warning.light",
                borderRadius: 2,
                transition: "all 0.3s",
                "&:hover": {
                  borderColor: "warning.main",
                  boxShadow: 2,
                },
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                <Warning color="warning" sx={{ mr: 1 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
                  {restriction.message}
                </Typography>
              </Box>
              <TextField
                label="Giá trị giới hạn"
                type="number"
                value={restriction.value}
                onChange={(e) =>
                  handleRestrictionChange(index, parseInt(e.target.value) || 0)
                }
                fullWidth
                InputProps={{
                  inputProps: { min: 1 },
                  endAdornment: (
                    <Typography variant="body2" color="text.secondary">
                      ngày/giờ
                    </Typography>
                  ),
                }}
              />
            </Paper>
          ))
        )}
      </CardContent>
    </Card>
  );
}

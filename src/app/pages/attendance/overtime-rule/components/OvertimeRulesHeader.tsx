import React from "react";
import { Box, Typography, Alert } from "@mui/material";
import { AccessTime } from "@mui/icons-material";

interface Props {
  saved: boolean;
}

export default function OvertimeRulesHeader({ saved }: Props) {
  return (
    <Box className="overtime-rules-header">
      <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
        <Box
          sx={{
            bgcolor: "warning.main",
            color: "white",
            p: 2,
            borderRadius: 2,
            mr: 3,
          }}
        >
          <AccessTime sx={{ fontSize: 32 }} />
        </Box>
        <Box>
          <Typography variant="h4" gutterBottom sx={{ fontWeight: "bold" }}>
            Quy định làm thêm giờ
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Thiết lập quy định về làm thêm giờ, hệ số lương và các điều kiện áp
            dụng
          </Typography>
        </Box>
      </Box>

      {saved && (
        <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }}>
          Đã lưu quy định thành công!
        </Alert>
      )}
    </Box>
  );
}

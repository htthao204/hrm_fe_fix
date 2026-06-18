// src/pages/employee/face-registration/components/InstructionsCard.tsx
import React from "react";
import { Card, CardContent, Typography, Box } from "@mui/material";

const InstructionsCard: React.FC = () => {
  return (
    <Card sx={{ width: "100%", background: "#eef7ff", autoFlow: "auto" }}>
      <CardContent sx={{ width: "100%" }}>
        <Typography variant="h6" gutterBottom>
          Hướng dẫn
        </Typography>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Typography variant="body2">• Đảm bảo ánh sáng đầy đủ</Typography>
          <Typography variant="body2">• Không đeo kính râm hoặc mũ</Typography>
          <Typography variant="body2">• Giữ khuôn mặt trong khung</Typography>
          <Typography variant="body2">• Chụp từ 3 góc độ khác nhau</Typography>
          <Typography variant="body2">
            • Dữ liệu khuôn mặt được mã hóa và bảo mật
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

export default InstructionsCard;

// src/pages/admin/face-training/AdminFaceTrainingPage.tsx
import React, { useState } from "react";
import { Box, Card, CardContent, Typography, Alert } from "@mui/material";
import { Face, Groups } from "@mui/icons-material";
import AdminTrainingTab from "../face-recognition/components/AdminTrainingTab";

const AdminFaceTrainingPage: React.FC = () => {
  const [message, setMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);

  return (
    <Box
      sx={{
        paddingLeft: "20px",
        paddingRight: "20px",
        display: "grid",
        gridAutoFlow: "row",
        gap: 3,
      }}
    >
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Box display="flex" alignItems="center" gap={2}>
            <Groups />
            <Box>
              <Typography variant="h6">Training Nhân Viên</Typography>
              <Typography variant="body2" color="textSecondary">
                Mỗi nhân viên cần chụp 5 ảnh: chính diện, nghiêng trái 15°,
                nghiêng phải 15°, nghiêng trái 30°, nghiêng phải 30°
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {message && (
        <Alert severity={message.type} sx={{ mb: 2 }}>
          {message.text}
        </Alert>
      )}

      <Box
        sx={{
          display: "grid",
          gridAutoFlow: "row",
          gap: 2,
        }}
      >
        <AdminTrainingTab message={message} setMessage={setMessage} />
      </Box>
    </Box>
  );
};

export default AdminFaceTrainingPage;

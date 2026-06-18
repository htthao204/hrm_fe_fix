// src/pages/employee/face-registration/EmployeeFaceRegistrationPage.tsx
import React, { useState } from "react";
import { Box, Card, CardContent, Typography, Alert } from "@mui/material";
import { Face, Person } from "@mui/icons-material";
import { useAuth } from "../../../../contexts/AuthContext";
import SelfRegistrationTab from "./components/SelfRegistrationTab";
import InstructionsCard from "./components/InstructionsCard";

const EmployeeFaceRegistrationPage: React.FC = () => {
  const { employee } = useAuth();
  const [message, setMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);

  return (
    <Box
      sx={{
        paddingLeft: "20px",
        paddingRight: "20px",
        overflow: "auto",
        gap: 3,
      }}
    >
      <Box sx={{ mb: 2, mt: 2, overflow: "auto" }}>
        <Typography
          variant="h4"
          gutterBottom
          sx={{ display: "flex", alignItems: "center", gap: 2 }}
        >
          <Face /> Đăng ký Khuôn Mặt
        </Typography>
        <Typography variant="body1" color="textSecondary">
          Chụp ảnh khuôn mặt để đăng ký nhận diện
        </Typography>
      </Box>

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Box display="flex" alignItems="center" gap={2}>
            <Person />
            <Typography variant="h6">Đăng ký khuôn mặt</Typography>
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
          gridTemplateColumns: {
            xs: "1fr",
            md: "1fr auto",
          },
          gap: 3,
          gridAutoFlow: { xs: "row", md: "row dense" },
          alignItems: "start",
        }}
      >
        <Box
          sx={{
            display: "grid",
            gridAutoFlow: "row",
            gap: 2,
          }}
        >
          <SelfRegistrationTab
            employee={employee}
            message={message}
            setMessage={setMessage}
          />
        </Box>

        <Box
          sx={{
            display: "grid",
            gridAutoFlow: "row",
            gap: 2,
            minWidth: { md: 300 },
          }}
        >
          <InstructionsCard />
        </Box>
      </Box>
    </Box>
  );
};

export default EmployeeFaceRegistrationPage;

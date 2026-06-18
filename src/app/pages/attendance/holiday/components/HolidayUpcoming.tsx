// src/pages/holiday/components/HolidayUpcoming.tsx
import {
  Card,
  CardContent,
  Grid,
  Paper,
  Typography,
  Chip,
  Box,
} from "@mui/material";
import { Event } from "@mui/icons-material";

interface Holiday {
  id?: number;
  name: string;
  date: string;
  type: string;
}

interface Props {
  upcoming: Holiday[];
  getTypeInfo: (type: string) => {
    label: string;
    icon: React.ReactNode;
    color: string;
  };
}

export default function HolidayUpcoming({ upcoming, getTypeInfo }: Props) {
  if (!upcoming.length) return null;

  const daysUntil = (d: string) =>
    Math.max(
      0,
      Math.ceil((new Date(d).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    );

  return (
    <Card className="upcoming-holiday-card">
      <CardContent>
        <Typography
          variant="h6"
          gutterBottom
          sx={{
            display: "flex",
            alignItems: "center",
            color: "#3b61bf",
            fontWeight: 600,
          }}
        >
          <Event sx={{ mr: 1 }} />
          Ngày lễ sắp tới
        </Typography>
        <Grid container spacing={2}>
          {upcoming.map((h) => {
            const info = getTypeInfo(h.type);
            const days = daysUntil(h.date);
            return (
              <Grid item xs={12} sm={6} md={4} key={h.id}>
                <Paper
                  elevation={2}
                  className="holiday-paper"
                  sx={{
                    borderLeftColor: info.color,
                    p: 2,
                    height: "100%",
                  }}
                >
                  <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                    {h.name}
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    gutterBottom
                  >
                    {new Date(h.date).toLocaleDateString("vi-VN", {
                      weekday: "long",
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                    })}
                  </Typography>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      mt: 2,
                    }}
                  >
                    <Chip
                      label={info.label}
                      size="small"
                      sx={{
                        bgcolor: info.color,
                        color: "#fff",
                        "& .MuiChip-icon": { color: "#fff" },
                      }}
                      icon={info.icon}
                    />
                    <Typography
                      variant="body2"
                      color="primary"
                      fontWeight={600}
                    >
                      {days === 0 ? "Hôm nay" : `Còn ${days} ngày`}
                    </Typography>
                  </Box>
                </Paper>
              </Grid>
            );
          })}
        </Grid>
      </CardContent>
    </Card>
  );
}

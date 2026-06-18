import { Box, Typography, Card, CardContent } from "@mui/material";
import { TrendingUp, TrendingDown } from "@mui/icons-material";
import "../Home.css";
interface StatsCardProps {
  title: string;
  value: string;
  change: string;
  trend: "up" | "down";
  icon: React.ReactNode;
  color: string;
}

export default function StatsCard({
  title,
  value,
  change,
  trend,
  icon,
  color,
}: StatsCardProps) {
  return (
    <CardContent className="stats-card-content">
      <Box className="stats-card-header">
        <Box
          className="stats-icon-container"
          sx={{ background: `${color}15`, color: color }}
        >
          {icon}
        </Box>
        <Box className="stats-trend">
          {trend === "up" ? (
            <TrendingUp sx={{ color: "#10b981", fontSize: 16 }} />
          ) : (
            <TrendingDown sx={{ color: "#ef4444", fontSize: 16 }} />
          )}
          <Typography
            className="stats-change"
            sx={{
              color: trend === "up" ? "#10b981" : "#ef4444",
            }}
          >
            {change}
          </Typography>
        </Box>
      </Box>
      <Typography className="stats-value">{value}</Typography>
      <Typography className="stats-title">{title}</Typography>
    </CardContent>
  );
}

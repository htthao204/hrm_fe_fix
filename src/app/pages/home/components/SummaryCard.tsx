import { Box, Typography } from "@mui/material";
import "../Home.css";
interface SummaryCardProps {
  number: number;
  numberColor: string;
  numberBg: string;
  title: string;
  cardBg: string;
  buttonText: string;
  icon?: React.ReactNode;
}

export default function SummaryCard({
  number,
  numberColor,
  numberBg,
  title,
  cardBg,
  buttonText,
  icon,
}: SummaryCardProps) {
  return (
    <>
      <Box className="summary-card-pattern" />
      <Box className="summary-card-content">
        <Box>
          <Typography className="summary-number" sx={{ color: numberColor }}>
            {number}
          </Typography>
          <Typography className="summary-title">{title}</Typography>
        </Box>
        <Box className="summary-icon">{icon}</Box>
      </Box>
      <button className="summary-button">{buttonText}</button>
    </>
  );
}

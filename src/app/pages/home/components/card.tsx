import { Box, Typography } from "@mui/material";
import { theme } from "../../../theme";

interface SummaryCardProps {
  number: number;
  numberColor: string;
  numberBg: string;
  title: string;
  cardBg: string;
  buttonText: string;
  onButtonClick?: () => void;
}

export default function SummaryCard({
  number,
  numberColor,
  numberBg,
  title,
  cardBg,
  buttonText,
  onButtonClick,
}: SummaryCardProps) {
  return (
    <Box
      sx={{
        display: "flex",
        flex: 1,
        alignItems: "center",
        justifyContent: "space-between",
        background: cardBg,
        padding: 2,
        borderRadius: 1.5,
        gap: 1,
        boxShadow: 1,
        transition: "transform 0.2s",
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: 2,
        },
      }}
    >
      {/* Ô số */}
      <Box
        sx={{
          background: numberBg,
          display: "flex",
          width: 80,
          height: 80,
          justifyContent: "center",
          alignItems: "center",
          borderRadius: 1,
        }}
      >
        <Typography
          sx={{
            fontWeight: "bold",
            color: numberColor,
            fontSize: 40,
          }}
        >
          {number}
        </Typography>
      </Box>

      {/* Tiêu đề */}
      <Typography
        sx={{
          fontWeight: "bold",
          fontSize: 18,
          color: theme.light.colors.main,
          flex: 1,
        }}
      >
        {title}
      </Typography>

      {/* Nút */}
      <Box
        sx={{
          background: theme.light.colors.main,
          width: "25%",
          color: "white",
          display: "flex",
          px: 2,
          py: 1,
          justifyContent: "center",
          alignItems: "center",
          borderRadius: 1,
          cursor: "pointer",
          transition: "background-color 0.2s",
          "&:hover": {
            backgroundColor: theme.light.colors.darkMain,
          },
        }}
        onClick={onButtonClick}
      >
        {buttonText}
      </Box>
    </Box>
  );
}

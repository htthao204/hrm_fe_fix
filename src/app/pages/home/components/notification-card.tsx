import { Box, Button, Typography, Card } from "@mui/material";
import { ErrorOutline, Warning, Info } from "@mui/icons-material";

type NotificationCardProps = {
  message: string;
  primaryAction?: { label: string; onClick?: () => void };
  secondaryAction?: { label: string; onClick?: () => void };
  type?: "info" | "warning" | "error";
};

export default function NotificationCard({
  message,
  primaryAction,
  secondaryAction,
  type = "info",
}: NotificationCardProps) {
  const getIcon = () => {
    switch (type) {
      case "error":
        return <ErrorOutline sx={{ color: "#ef4444" }} />;
      case "warning":
        return <Warning sx={{ color: "#f59e0b" }} />;
      default:
        return <Info sx={{ color: "#3b82f6" }} />;
    }
  };

  const getBorderColor = () => {
    switch (type) {
      case "error":
        return "#ef4444";
      case "warning":
        return "#f59e0b";
      default:
        return "#3b82f6";
    }
  };

  return (
    <Card
      sx={{
        background: "white",
        borderRadius: 3,
        p: 3,
        borderLeft: `4px solid ${getBorderColor()}`,
        boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
        display: "flex",
        alignItems: "center",
        gap: 2,
      }}
    >
      <Box sx={{ flexShrink: 0 }}>{getIcon()}</Box>

      <Typography
        variant="body1"
        sx={{
          flex: 1,
          fontWeight: 500,
          color: "text.primary",
        }}
      >
        {message}
      </Typography>

      <Box sx={{ display: "flex", gap: 1, flexShrink: 0 }}>
        {secondaryAction && (
          <Button
            variant="outlined"
            size="small"
            onClick={secondaryAction.onClick}
            sx={{ borderRadius: 2 }}
          >
            {secondaryAction.label}
          </Button>
        )}
        {primaryAction && (
          <Button
            variant="contained"
            size="small"
            onClick={primaryAction.onClick}
            sx={{ borderRadius: 2 }}
          >
            {primaryAction.label}
          </Button>
        )}
      </Box>
    </Card>
  );
}

import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Grid,
} from "@mui/material";
import {
  Add,
  Download,
  Upload,
  Schedule,
  Payment,
  Groups,
} from "@mui/icons-material";

const quickActions = [
  { icon: <Add />, label: "Thêm nhân viên", color: "#3b82f6" },
  { icon: <Schedule />, label: "Chấm công", color: "#10b981" },
  { icon: <Payment />, label: "Tính lương", color: "#f59e0b" },
  { icon: <Download />, label: "Xuất báo cáo", color: "#ef4444" },
  { icon: <Upload />, label: "Nhập dữ liệu", color: "#8b5cf6" },
  { icon: <Groups />, label: "Quản lý team", color: "#06b6d4" },
];

export default function QuickActions() {
  return (
    <Card
      sx={{
        background: "white",
        borderRadius: 3,
        boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
        border: "1px solid rgba(0,0,0,0.05)",
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Typography
          variant="h6"
          sx={{
            fontWeight: 600,
            mb: 3,
            color: "primary.main",
            fontSize: "18px",
          }}
        >
          Thao tác nhanh
        </Typography>
        <Grid container spacing={2}>
          {quickActions.map((action, index) => (
            <Grid item xs={6} key={index}>
              <Button
                fullWidth
                startIcon={action.icon}
                sx={{
                  justifyContent: "flex-start",
                  textTransform: "none",
                  p: 2,
                  borderRadius: 2,
                  border: "1px solid rgba(0,0,0,0.1)",
                  color: "text.primary",
                  "&:hover": {
                    background: `${action.color}10`,
                    borderColor: action.color,
                  },
                }}
              >
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {action.label}
                </Typography>
              </Button>
            </Grid>
          ))}
        </Grid>
      </CardContent>
    </Card>
  );
}

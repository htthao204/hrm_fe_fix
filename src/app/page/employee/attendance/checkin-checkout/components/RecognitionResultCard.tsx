import React from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Alert,
  Paper,
  Grid,
} from "@mui/material";
import { Celebration, Face } from "@mui/icons-material";

interface RecognitionResultCardProps {
  recognitionResult: any;
}

const RecognitionResultCard: React.FC<RecognitionResultCardProps> = ({
  recognitionResult,
}) => {
  if (!recognitionResult) return null;

  return (
    <Card className="glass-card mt-3">
      <CardContent>
        <Box className="section-header">
          <Typography
            variant="h6"
            className="flex-align-center"
            sx={{ fontWeight: "bold" }}
          >
            <Celebration sx={{ mr: 1 }} />
            Kết quả nhận diện
          </Typography>
        </Box>

        {recognitionResult.attendance_summary && (
          <Alert severity="success" sx={{ mb: 2 }} icon={<Celebration />}>
            <Typography variant="h6" sx={{ fontWeight: "bold", mb: 1 }}>
              {recognitionResult.attendance_summary.message}
            </Typography>
            {recognitionResult.attendance_summary.attendance_results &&
              Array.isArray(
                recognitionResult.attendance_summary.attendance_results
              ) &&
              recognitionResult.attendance_summary.attendance_results.map(
                (result, index) => (
                  <Typography
                    key={index}
                    variant="body1"
                    sx={{ fontWeight: "medium" }}
                  >
                    {result}
                  </Typography>
                )
              )}
          </Alert>
        )}

        {recognitionResult.recognized_faces &&
          recognitionResult.recognized_faces.length > 0 && (
            <Box sx={{ mb: 2 }}>
              <Typography
                variant="subtitle1"
                sx={{ fontWeight: "bold", mb: 1 }}
              >
                Chi tiết nhận diện:
              </Typography>
              {recognitionResult.recognized_faces.map((face, index) => (
                <Alert
                  key={index}
                  severity="success"
                  sx={{ mb: 1 }}
                  icon={<Face />}
                >
                  <Typography variant="body1" sx={{ fontWeight: "medium" }}>
                    👤 {face.name} ({face.employee_code})
                  </Typography>
                  <Typography variant="body2">
                    Độ tin cậy: <strong>{face.confidence.toFixed(1)}%</strong> •
                    Hành động: <strong>{face.action || "CHECKIN"}</strong>
                  </Typography>
                  {face.attendance_message && (
                    <Typography variant="body2" sx={{ mt: 0.5 }}>
                      📝 {face.attendance_message}
                    </Typography>
                  )}
                </Alert>
              ))}
            </Box>
          )}

        <Grid container spacing={2}>
          <Grid item xs={4}>
            <Paper
              sx={{
                p: 2,
                textAlign: "center",
                bgcolor: "success.light",
                color: "white",
              }}
            >
              <Typography
                variant="body2"
                sx={{ opacity: 0.9, fontWeight: "medium" }}
              >
                Đã nhận diện
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: "bold", mt: 1 }}>
                {recognitionResult.recognized_count}
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={4}>
            <Paper
              sx={{
                p: 2,
                textAlign: "center",
                bgcolor: "primary.light",
                color: "white",
              }}
            >
              <Typography
                variant="body2"
                sx={{ opacity: 0.9, fontWeight: "medium" }}
              >
                Điểm danh thành công
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: "bold", mt: 1 }}>
                {recognitionResult.attendance_summary?.total_attendance ||
                  recognitionResult.recognized_count}
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={4}>
            <Paper
              sx={{
                p: 2,
                textAlign: "center",
                bgcolor: "warning.light",
                color: "white",
              }}
            >
              <Typography
                variant="body2"
                sx={{ opacity: 0.9, fontWeight: "medium" }}
              >
                Không xác định
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: "bold", mt: 1 }}>
                {recognitionResult.unknown_count}
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {recognitionResult.timestamp && (
          <Box sx={{ mt: 2, textAlign: "center" }}>
            <Typography variant="body2" color="textSecondary">
              ⏰ Thời gian nhận diện:{" "}
              {new Date(recognitionResult.timestamp).toLocaleString("vi-VN")}
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default RecognitionResultCard;

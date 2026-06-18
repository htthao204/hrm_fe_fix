// src/components/face-recognition/DatasetManagement.tsx
import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Alert,
  CircularProgress,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
} from "@mui/material";
import {
  Delete,
  CameraAlt,
  Psychology,
  CloudUpload,
  Storage,
} from "@mui/icons-material";
import {
  faceRecognitionApi,
  handleCaptureFace,
  handleGetCloudinaryUsage,
  handleGetDatasetInfo,
} from "../../../../../api/faceRecognitionApi";

interface DatasetInfo {
  employee_id: string;
  employee_code: string;
  full_name: string;
  image_count: number;
  last_updated: string;
  has_dataset: boolean;
}

interface CloudinaryUsage {
  usage: {
    usage: number;
    limit: number;
    percent_used: number;
  };
  plan: string;
}

const DatasetManagement: React.FC = () => {
  const [datasetInfo, setDatasetInfo] = useState<DatasetInfo | null>(null);
  const [usageInfo, setUsageInfo] = useState<CloudinaryUsage | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [captureDialogOpen, setCaptureDialogOpen] = useState(false);

  // Lấy thông tin dataset
  const loadDatasetInfo = async () => {
    const employeeId = "current_user_id";
    try {
      const info = await handleGetDatasetInfo(employeeId);
      setDatasetInfo(info);
    } catch (error) {
      console.error("Error loading dataset info:", error);
    }
  };

  // Lấy thông tin Cloudinary usage
  const loadUsageInfo = async () => {
    try {
      const usage = await handleGetCloudinaryUsage();
      setUsageInfo(usage);
    } catch (error) {
      console.error("Error loading usage info:", error);
    }
  };

  useEffect(() => {
    loadDatasetInfo();
    loadUsageInfo();
  }, []);

  const handleCaptureImages = async () => {
    setLoading(true);
    setMessage(null);

    try {
      const result = await handleCaptureFace("current_user_id", {
        max_images: 30,
        auto_delete_old: true,
      });

      setMessage({ type: "success", text: result.message });
      loadDatasetInfo();
    } catch (error: any) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setLoading(false);
      setCaptureDialogOpen(false);
    }
  };
  const handleDeleteDataset = async () => {
    if (!datasetInfo) return;

    setLoading(true);
    try {
      const response = await faceRecognitionApi.deleteDataset(
        datasetInfo.employee_code
      );

      if (response.success) {
        setMessage({ type: "success", text: response.message });
        loadDatasetInfo(); // Reload info
      } else {
        setMessage({ type: "error", text: response.message });
      }
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Lỗi khi xóa dataset",
      });
    } finally {
      setLoading(false);
      setDeleteDialogOpen(false);
    }
  };

  const handleTrainModel = async () => {
    setLoading(true);
    setMessage(null);

    try {
      const response = await faceRecognitionApi.trainModel();
      setMessage({ type: "success", text: response.message });
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Lỗi khi train model",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Typography
        variant="h5"
        gutterBottom
        sx={{ display: "flex", alignItems: "center", gap: 1 }}
      >
        <Storage /> Quản lý Dataset Khuôn Mặt
      </Typography>

      {message && (
        <Alert
          severity={message.type}
          sx={{ mb: 2 }}
          onClose={() => setMessage(null)}
        >
          {message.text}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Thông tin dataset */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Thông tin Dataset
              </Typography>

              {datasetInfo ? (
                <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <Box
                    sx={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <Typography variant="body2">Trạng thái:</Typography>
                    <Chip
                      label={
                        datasetInfo.has_dataset
                          ? "Đã có dataset"
                          : "Chưa có dataset"
                      }
                      color={datasetInfo.has_dataset ? "success" : "warning"}
                      size="small"
                    />
                  </Box>

                  <Box
                    sx={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <Typography variant="body2">Số ảnh:</Typography>
                    <Typography variant="body2" fontWeight="bold">
                      {datasetInfo.image_count}
                    </Typography>
                  </Box>

                  <Box
                    sx={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <Typography variant="body2">Cập nhật cuối:</Typography>
                    <Typography variant="body2">
                      {datasetInfo.last_updated
                        ? new Date(datasetInfo.last_updated).toLocaleDateString(
                            "vi-VN"
                          )
                        : "Chưa cập nhật"}
                    </Typography>
                  </Box>
                </Box>
              ) : (
                <Typography variant="body2">Đang tải thông tin...</Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Thông tin lưu trữ */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Lưu trữ Cloudinary
              </Typography>

              {usageInfo ? (
                <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <Box
                    sx={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <Typography variant="body2">Sử dụng:</Typography>
                    <Typography variant="body2" fontWeight="bold">
                      {usageInfo.usage.percent_used}%
                    </Typography>
                  </Box>

                  <Box
                    sx={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <Typography variant="body2">Kế hoạch:</Typography>
                    <Typography variant="body2">{usageInfo.plan}</Typography>
                  </Box>
                </Box>
              ) : (
                <Typography variant="body2">Đang tải thông tin...</Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Actions */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Thao tác
              </Typography>

              <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
                <Button
                  variant="contained"
                  startIcon={
                    loading ? <CircularProgress size={20} /> : <CameraAlt />
                  }
                  onClick={() => setCaptureDialogOpen(true)}
                  disabled={loading}
                >
                  Chụp Ảnh Mới
                </Button>

                <Button
                  variant="outlined"
                  startIcon={<Psychology />}
                  onClick={handleTrainModel}
                  disabled={loading}
                >
                  Train Model
                </Button>

                {datasetInfo?.has_dataset && (
                  <Button
                    variant="outlined"
                    color="error"
                    startIcon={<Delete />}
                    onClick={() => setDeleteDialogOpen(true)}
                    disabled={loading}
                  >
                    Xóa Dataset
                  </Button>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Dialog chụp ảnh */}
      <Dialog
        open={captureDialogOpen}
        onClose={() => setCaptureDialogOpen(false)}
      >
        <DialogTitle>Chụp Ảnh Khuôn Mặt Mới</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="textSecondary">
            Hệ thống sẽ chụp 30 ảnh khuôn mặt của bạn từ các góc độ khác nhau.
            Dataset cũ sẽ được tự động xóa.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCaptureDialogOpen(false)}>Hủy</Button>
          <Button
            onClick={handleCaptureImages}
            variant="contained"
            disabled={loading}
          >
            {loading ? <CircularProgress size={20} /> : "Bắt đầu chụp"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog xóa dataset */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Xác nhận xóa Dataset</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            Bạn có chắc chắn muốn xóa toàn bộ dataset khuôn mặt? Hành động này
            không thể hoàn tác.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Hủy</Button>
          <Button
            onClick={handleDeleteDataset}
            color="error"
            variant="contained"
            disabled={loading}
          >
            {loading ? <CircularProgress size={20} /> : "Xóa"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DatasetManagement;

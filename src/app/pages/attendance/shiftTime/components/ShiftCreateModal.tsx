import React, { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  FormControlLabel,
  Switch,
  Grid,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Typography,
} from "@mui/material";
import { AccessTime, ColorLens, Description } from "@mui/icons-material";
import { shiftApi } from "../../services/shiftApi";

interface ShiftCreateModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  onReload: () => void;
}

const colorOptions = [
  "#3b61bf",
  "#059669",
  "#d97706",
  "#dc2626",
  "#7c3aed",
  "#db2777",
  "#0891b2",
  "#65a30d",
  "#ca8a04",
  "#475569",
];

const ShiftCreateModal: React.FC<ShiftCreateModalProps> = ({
  open,
  setOpen,
  onReload,
}) => {
  const [formData, setFormData] = useState({
    name: "",
    startTime: "08:00",
    endTime: "17:00",
    breakTime: 60,
    description: "",
    color: "#3b61bf",
    isActive: true,
  });
  const [loading, setLoading] = useState(false);

  const handleClose = () => {
    setOpen(false);
    setFormData({
      name: "",
      startTime: "08:00",
      endTime: "17:00",
      breakTime: 60,
      description: "",
      color: "#3b61bf",
      isActive: true,
    });
  };

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      alert("Vui lòng nhập tên ca làm việc");
      return;
    }

    setLoading(true);
    try {
      await shiftApi.create(formData);
      alert("Tạo ca làm việc thành công!");
      handleClose();
      onReload();
    } catch (error) {
      console.error("Lỗi khi tạo ca làm việc:", error);
      alert("Không thể tạo ca làm việc. Vui lòng thử lại!");
    } finally {
      setLoading(false);
    }
  };

  const calculateTotalHours = () => {
    const start = new Date(`1970-01-01T${formData.startTime}`);
    const end = new Date(`1970-01-01T${formData.endTime}`);
    const diffMs = end.getTime() - start.getTime();
    const totalMinutes = diffMs / (1000 * 60) - formData.breakTime;
    return (totalMinutes / 60).toFixed(2);
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      className="shift-modal"
    >
      <DialogTitle className="shift-modal-title">
        <AccessTime sx={{ mr: 1 }} />
        Thêm ca làm việc mới
      </DialogTitle>

      <DialogContent>
        <Grid container spacing={3} sx={{ mt: 1 }}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Tên ca làm việc *"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder="VD: Ca sáng, Ca chiều..."
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>Màu sắc</InputLabel>
              <Select
                value={formData.color}
                label="Màu sắc"
                onChange={(e) =>
                  setFormData({ ...formData, color: e.target.value })
                }
                startAdornment={
                  <InputAdornment position="start">
                    <ColorLens
                      fontSize="small"
                      sx={{ color: formData.color }}
                    />
                  </InputAdornment>
                }
              >
                {colorOptions.map((color) => (
                  <MenuItem key={color} value={color}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Box
                        sx={{
                          width: 20,
                          height: 20,
                          backgroundColor: color,
                          borderRadius: "4px",
                        }}
                      />
                      <Typography variant="body2">{color}</Typography>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Giờ bắt đầu *"
              type="time"
              value={formData.startTime}
              onChange={(e) =>
                setFormData({ ...formData, startTime: e.target.value })
              }
              InputLabelProps={{ shrink: true }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <AccessTime fontSize="small" color="action" />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Giờ kết thúc *"
              type="time"
              value={formData.endTime}
              onChange={(e) =>
                setFormData({ ...formData, endTime: e.target.value })
              }
              InputLabelProps={{ shrink: true }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <AccessTime fontSize="small" color="action" />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Thời gian nghỉ (phút)"
              type="number"
              value={formData.breakTime}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  breakTime: parseInt(e.target.value) || 0,
                })
              }
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">phút</InputAdornment>
                ),
              }}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <Box sx={{ p: 2, bgcolor: "grey.50", borderRadius: 1 }}>
              <Typography variant="body2" color="text.secondary">
                Tổng thời gian làm việc
              </Typography>
              <Typography variant="h6" color="primary">
                {calculateTotalHours()} giờ
              </Typography>
            </Box>
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Mô tả"
              multiline
              rows={3}
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Description fontSize="small" color="action" />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>

          <Grid item xs={12}>
            <FormControlLabel
              control={
                <Switch
                  checked={formData.isActive}
                  onChange={(e) =>
                    setFormData({ ...formData, isActive: e.target.checked })
                  }
                  color="primary"
                />
              }
              label="Ca làm việc đang hoạt động"
            />
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions sx={{ p: 3 }}>
        <Button onClick={handleClose} disabled={loading}>
          Hủy
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={loading || !formData.name.trim()}
          startIcon={<AccessTime />}
        >
          {loading ? "Đang tạo..." : "Tạo ca làm việc"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ShiftCreateModal;

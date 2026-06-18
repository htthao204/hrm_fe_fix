import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import type { RateConfiguration } from "../../../../../types/overtimeRulesType";

interface Props {
  open: boolean;
  editingRate: RateConfiguration | null;
  onClose: () => void;
  onSave: () => void;
  onRateChange: (rate: RateConfiguration) => void;
}

export default function RateConfigurationForm({
  open,
  editingRate,
  onClose,
  onSave,
  onRateChange,
}: Props) {
  if (!editingRate) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle
        sx={{
          bgcolor: "primary.main",
          color: "white",
          fontWeight: "bold",
        }}
      >
        {editingRate?.id ? "Chỉnh sửa" : "Thêm"} hệ số lương
      </DialogTitle>
      <DialogContent sx={{ mt: 2 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <TextField
              label="Tên cấu hình"
              value={editingRate?.name}
              onChange={(e) =>
                onRateChange({ ...editingRate!, name: e.target.value })
              }
              fullWidth
              placeholder="VD: Ngày thường - Giờ hành chính"
              sx={{ mb: 2 }}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Loại ngày</InputLabel>
              <Select
                value={editingRate?.dayType}
                label="Loại ngày"
                onChange={(e) =>
                  onRateChange({
                    ...editingRate!,
                    dayType: e.target.value as any,
                  })
                }
              >
                <MenuItem value="normal">Ngày thường</MenuItem>
                <MenuItem value="weekend">Cuối tuần</MenuItem>
                <MenuItem value="holiday">Ngày lễ</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} md={6}>
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Khung giờ</InputLabel>
              <Select
                value={editingRate?.timePeriod}
                label="Khung giờ"
                onChange={(e) =>
                  onRateChange({
                    ...editingRate!,
                    timePeriod: e.target.value as any,
                  })
                }
              >
                <MenuItem value="normal">Giờ hành chính</MenuItem>
                <MenuItem value="night">Ban đêm</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              label="Hệ số lương"
              type="number"
              value={editingRate?.rate}
              onChange={(e) =>
                onRateChange({
                  ...editingRate!,
                  rate: parseFloat(e.target.value) || 1.5,
                })
              }
              fullWidth
              sx={{ mb: 2 }}
              InputProps={{ inputProps: { min: 1, max: 5, step: 0.1 } }}
            />
          </Grid>

          {editingRate?.dayType === "normal" && (
            <>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Giờ bắt đầu"
                  type="time"
                  value={editingRate?.startTime}
                  onChange={(e) =>
                    onRateChange({
                      ...editingRate!,
                      startTime: e.target.value,
                    })
                  }
                  fullWidth
                  sx={{ mb: 2 }}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Giờ kết thúc"
                  type="time"
                  value={editingRate?.endTime}
                  onChange={(e) =>
                    onRateChange({
                      ...editingRate!,
                      endTime: e.target.value,
                    })
                  }
                  fullWidth
                  sx={{ mb: 2 }}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
            </>
          )}

          <Grid item xs={12} md={6}>
            <TextField
              label="Số giờ tối thiểu"
              type="number"
              value={editingRate?.minHours}
              onChange={(e) =>
                onRateChange({
                  ...editingRate!,
                  minHours: parseInt(e.target.value) || 1,
                })
              }
              fullWidth
              sx={{ mb: 2 }}
              InputProps={{
                inputProps: { min: 0.5, max: 8, step: 0.5 },
              }}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              label="Số giờ tối đa"
              type="number"
              value={editingRate?.maxHours}
              onChange={(e) =>
                onRateChange({
                  ...editingRate!,
                  maxHours: parseInt(e.target.value) || 4,
                })
              }
              fullWidth
              sx={{ mb: 2 }}
              InputProps={{ inputProps: { min: 1, max: 12 } }}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ p: 3 }}>
        <Button onClick={onClose} variant="outlined">
          Hủy
        </Button>
        <Button
          onClick={onSave}
          variant="contained"
          disabled={!editingRate?.name}
        >
          Lưu cấu hình
        </Button>
      </DialogActions>
    </Dialog>
  );
}

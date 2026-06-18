// src/pages/payroll/configuration/allowance/components/AllowanceUpdateModal.tsx
import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Switch,
} from "@mui/material";
import { Edit } from "@mui/icons-material";
import salaryTypeApi from "../../../../../../api/salaryTypeApi";
import type { SalaryTypeItem } from "../../../../../../types/salaryTypeTypes";

interface AllowanceUpdateModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  item: SalaryTypeItem | null;
  onReload: () => void;
}

const AllowanceUpdateModal: React.FC<AllowanceUpdateModalProps> = ({
  open,
  setOpen,
  item,
  onReload,
}) => {
  const [formData, setFormData] = useState(item || {});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (item) setFormData(item);
  }, [item]);

  const handleClose = () => {
    setOpen(false);
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.code) {
      alert("Vui lòng nhập đầy đủ thông tin");
      return;
    }

    setLoading(true);
    try {
      await salaryTypeApi.update(formData.id, formData);
      alert("Cập nhật thành công!");
      handleClose();
      onReload();
    } catch (error: any) {
      alert("Lỗi: " + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  if (!item) return null;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      className="allowance-modal"
    >
      <DialogTitle className="allowance-modal-title">
        <Edit sx={{ mr: 1 }} />
        Chỉnh sửa loại lương
      </DialogTitle>

      <DialogContent>
        <Grid container spacing={3} sx={{ mt: 1 }}>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Mã" value={formData.code} disabled />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Tên"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth>
              <InputLabel>Nhóm</InputLabel>
              <Select
                value={formData.category}
                label="Nhóm"
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value as any })
                }
              >
                <MenuItem value="allowance">Phụ cấp</MenuItem>
                <MenuItem value="deduction">Khấu trừ</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControlLabel
              control={
                <Switch
                  checked={formData.is_taxable}
                  onChange={(e) =>
                    setFormData({ ...formData, is_taxable: e.target.checked })
                  }
                />
              }
              label="Chịu thuế"
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Mô tả"
              multiline
              rows={3}
              value={formData.description || ""}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
            />
          </Grid>
          <Grid item xs={12}>
            <FormControlLabel
              control={
                <Switch
                  checked={formData.is_active}
                  onChange={(e) =>
                    setFormData({ ...formData, is_active: e.target.checked })
                  }
                  color="success"
                />
              }
              label="Đang hoạt động"
            />
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions sx={{ p: 3 }}>
        <Button onClick={handleClose} disabled={loading}>
          Hủy
        </Button>
        <Button onClick={handleSubmit} variant="contained" disabled={loading}>
          {loading ? "Đang lưu..." : "Cập nhật"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AllowanceUpdateModal;

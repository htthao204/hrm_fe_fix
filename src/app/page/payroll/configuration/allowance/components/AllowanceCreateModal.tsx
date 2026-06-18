// src/pages/payroll/configuration/allowance/components/AllowanceCreateModal.tsx
import React, { useState } from "react";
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
import { AddCircleOutline } from "@mui/icons-material";
import salaryTypeApi from "../../../../../../api/salaryTypeApi";

interface AllowanceCreateModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  onReload: () => void;
}

const AllowanceCreateModal: React.FC<AllowanceCreateModalProps> = ({
  open,
  setOpen,
  onReload,
}) => {
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    category: "allowance" as "allowance" | "deduction",
    description: "",
    is_taxable: true,
    is_active: true,
  });
  const [loading, setLoading] = useState(false);

  const handleClose = () => {
    setOpen(false);
    setFormData({
      name: "",
      code: "",
      category: "allowance",
      description: "",
      is_taxable: true,
      is_active: true,
    });
  };

  const handleSubmit = async () => {
    if (!formData.name.trim() || !formData.code.trim()) {
      alert("Vui lòng nhập đầy đủ mã và tên");
      return;
    }

    setLoading(true);
    try {
      await salaryTypeApi.create(formData);
      alert("Thêm mới thành công!");
      handleClose();
      onReload();
    } catch (error: any) {
      alert("Lỗi: " + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      className="allowance-modal"
    >
      <DialogTitle className="allowance-modal-title">
        <AddCircleOutline sx={{ mr: 1 }} />
        Thêm loại lương mới
      </DialogTitle>

      <DialogContent>
        <Grid container spacing={3} sx={{ mt: 1 }}>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Mã *"
              value={formData.code}
              onChange={(e) =>
                setFormData({ ...formData, code: e.target.value.toUpperCase() })
              }
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Tên *"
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
              value={formData.description}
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
              label="Kích hoạt ngay"
            />
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions sx={{ p: 3 }}>
        <Button onClick={handleClose} disabled={loading}>
          Hủy
        </Button>
        <Button onClick={handleSubmit} variant="contained" disabled={loading}>
          {loading ? "Đang tạo..." : "Thêm mới"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AllowanceCreateModal;

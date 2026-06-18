// src/pages/payroll/configuration/allowance/components/AllowanceModal.tsx
import React, { useState, useEffect } from "react";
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
  FormControlLabel,
  Switch,
} from "@mui/material";
import type { SalaryTypeItem } from "../../../../../types/salaryTypeTypes";

interface AllowanceModalProps {
  open: boolean;
  editingItem: SalaryTypeItem | null;
  onClose: () => void;
  onSubmit: (formData: any) => void;
}

const AllowanceModal: React.FC<AllowanceModalProps> = ({
  open,
  editingItem,
  onClose,
  onSubmit,
}) => {
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    category: "allowance" as "allowance" | "deduction",
    is_taxable: true,
    is_active: true,
    description: "",
  });

  useEffect(() => {
    if (editingItem) {
      setFormData({
        name: editingItem.name,
        code: editingItem.code,
        category: editingItem.category,
        is_taxable: editingItem.is_taxable,
        is_active: editingItem.is_active,
        description: editingItem.description || "",
      });
    } else {
      setFormData({
        name: "",
        code: "",
        category: "allowance",
        is_taxable: true,
        is_active: true,
        description: "",
      });
    }
  }, [editingItem, open]);

  const handleSubmit = () => {
    if (!formData.name.trim() || !formData.code.trim()) {
      alert("Vui lòng nhập đầy đủ thông tin bắt buộc");
      return;
    }
    onSubmit(formData);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{editingItem ? "Sửa" : "Thêm"} Loại Lương</DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Mã *"
              value={formData.code}
              onChange={(e) =>
                setFormData({ ...formData, code: e.target.value })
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
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    category: e.target.value as any,
                  })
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
              rows={2}
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Hủy</Button>
        <Button variant="contained" onClick={handleSubmit}>
          {editingItem ? "Cập nhật" : "Thêm mới"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AllowanceModal;

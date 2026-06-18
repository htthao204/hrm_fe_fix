import React, { useEffect, useState } from "react";
import {
  Box,
  InputLabel,
  MenuItem,
  Select,
  Avatar,
  Paper,
  Typography,
  Grid,
} from "@mui/material";
import { Groups, Person, Description, Business } from "@mui/icons-material";

import { departmentApi } from "../../../../api/departmentApi";
import { employeeApi } from "../../../../api/employeeApi";
import AddModal from "../../../components/modal-add";
import TextInputIcon from "../../../components/textinput-icon";
import { theme } from "../../../theme";

type DepartmentEditModalProps = {
  open: boolean;
  setOpen: (open: boolean) => void;
  onReload: () => void;
  department: any;
};

export default function DepartmentEditModal({
  open,
  setOpen,
  onReload,
  department,
}: DepartmentEditModalProps) {
  const [manager, setManager] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [code, setCode] = useState("");
  const [employees, setEmployees] = useState<
    { id: number; fullName: string }[]
  >([]);

  useEffect(() => {
    if (department) {
      setName(department.name || "");
      setDescription(department.description || "");
      setManager(department.manager?.id?.toString() || "");
      setCode(department.code || "");
    }
  }, [department]);

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const res = await employeeApi.getAll();
        setEmployees(res.data.data || []);
      } catch (err) {
        console.error("Lỗi tải danh sách nhân viên:", err);
      }
    };
    if (open) {
      fetchEmployees();
    }
  }, [open]);

  const handleSave = async () => {
    if (!name.trim()) {
      alert("Vui lòng nhập tên phòng ban!");
      return;
    }

    try {
      await departmentApi.update(department.id, {
        name,
        description,
        managerId: manager ? Number(manager) : null,
        code,
      });

      alert("Cập nhật phòng ban thành công!");
      setOpen(false);
      onReload();
    } catch (error) {
      console.error("Lỗi cập nhật phòng ban:", error);
      alert("Cập nhật phòng ban thất bại!");
    }
  };

  return (
    <AddModal
      open={open}
      title="Chỉnh sửa phòng ban"
      onClose={() => setOpen(false)}
      onSubmit={handleSave}
      submitLabel="Cập nhật"
      cancelLabel="Hủy"
    >
      {/* Header */}
      <Box sx={{ textAlign: "center", mb: 3 }}>
        <Avatar
          sx={{
            width: 60,
            height: 60,
            fontSize: "1.5rem",
            bgcolor: theme.light.colors.primary,
            mx: "auto",
            mb: 2,
          }}
        >
          <Business />
        </Avatar>
        <Typography variant="h5" fontWeight="bold" gutterBottom>
          {department?.name || "Phòng ban"}
        </Typography>
        <Typography variant="body2" color="textSecondary">
          Chỉnh sửa thông tin phòng ban
        </Typography>
      </Box>

      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Box sx={{ mb: 2 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 600 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Groups fontSize="small" /> Tên phòng ban *
              </Box>
            </InputLabel>
            <TextInputIcon
              value={name}
              onChange={(e: any) => setName(e.target.value)}
              placeholder="Nhập tên phòng ban..."
            />
          </Box>

          <Box sx={{ mb: 2 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 600 }}>
              Mã phòng ban
            </InputLabel>
            <TextInputIcon
              value={code}
              onChange={(e: any) => setCode(e.target.value)}
              placeholder="Nhập mã phòng ban..."
            />
          </Box>
        </Grid>

        <Grid item xs={12} md={6}>
          <Box sx={{ mb: 2 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 600 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Person fontSize="small" /> Trưởng phòng
              </Box>
            </InputLabel>
            <Select
              value={manager}
              onChange={(e) => setManager(e.target.value)}
              displayEmpty
              sx={{
                height: 50,
                background: theme.light.colors.bgWhite,
                borderRadius: 2,
                width: "100%",
              }}
            >
              <MenuItem value="">Chọn nhân viên...</MenuItem>
              {employees.map((emp) => (
                <MenuItem key={emp.id} value={emp.id.toString()}>
                  {emp.fullName}
                </MenuItem>
              ))}
            </Select>
          </Box>
        </Grid>

        <Grid item xs={12}>
          <Box sx={{ mb: 2 }}>
            <InputLabel sx={{ mb: 1, fontWeight: 600 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Description fontSize="small" /> Mô tả
              </Box>
            </InputLabel>
            <TextInputIcon
              multiline
              rows={3}
              value={description}
              onChange={(e: any) => setDescription(e.target.value)}
              placeholder="Nhập mô tả về phòng ban..."
            />
          </Box>
        </Grid>
      </Grid>
    </AddModal>
  );
}

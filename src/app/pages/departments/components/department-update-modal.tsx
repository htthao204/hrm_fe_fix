import React, { useEffect, useState } from "react";

import { Box, InputLabel, MenuItem, Select } from "@mui/material";

import { departmentApi } from "../../../../api/departmentApi";
import { employeeApi } from "../../../../api/employeeApi";
import AddModal from "../../../components/modal-add";
import TextInputIcon from "../../../components/textinput-icon";
import { theme } from "../../../theme";

type DepartmentUpdateModalProps = {
  open: boolean;
  setOpen: (open: boolean) => void;
  onReload: () => void;
  department: any; // Dữ liệu phòng ban cần cập nhật
};

export default function DepartmentUpdateModal({
  open,
  setOpen,
  onReload,
  department,
}: DepartmentUpdateModalProps) {
  const [manager, setManager] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [employees, setEmployees] = useState<
    { id: number; fullName: string }[]
  >([]);

  // Khi modal mở -> set giá trị cũ
  useEffect(() => {
    if (department) {
      setName(department.name || "");
      setDescription(department.description || "");
      setManager(department.managerId ? String(department.managerId) : "");
    }
  }, [department, open]);

  //  Lấy danh sách nhân viên
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const res = await employeeApi.getAll();

        setEmployees(res.data.data.data || []);
      } catch (err) {
        console.error("Lỗi tải danh sách nhân viên:", err);
      }
    };
    fetchEmployees();
  }, []);

  //  Hàm cập nhật
  const handleUpdate = async () => {
    if (!name.trim()) {
      alert("Vui lòng nhập tên phòng ban!");
      return;
    }

    try {
      await departmentApi.update(department.id, {
        name,
        description,
        managerId: Number(manager) || null,
      });

      alert("Cập nhật phòng ban thành công!");
      setOpen(false);
      onReload();
    } catch (error) {
      console.error("Lỗi cập nhật phòng ban:", error);
      alert("Cập nhật phòng ban thất bại!");
    }
  };

  const rowStyle = {
    display: "flex",
    alignItems: "center",
    mb: 2,
    gap: 2,
  };

  const labelStyle = {
    flex: "0 0 200px",
    color: theme.light.colors.black,
  };

  const inputBoxStyle = {
    flex: 1,
  };

  return (
    <AddModal
      open={open}
      title="Cập nhật phòng ban"
      onClose={() => setOpen(false)}
      onSubmit={handleUpdate}
      submitLabel="Lưu thay đổi"
      cancelLabel="Hủy"
    >
      <Box
        sx={{
          p: 2,
          background: theme.light.colors.white,
          borderRadius: 2,
        }}
      >
        {/*  Tên phòng ban */}
        <Box sx={rowStyle}>
          <InputLabel sx={labelStyle}>Tên phòng ban</InputLabel>
          <Box sx={inputBoxStyle}>
            <TextInputIcon
              value={name}
              onChange={(e: any) => setName(e.target.value)}
            />
          </Box>
        </Box>

        {/*  Trưởng phòng */}
        <Box sx={rowStyle}>
          <InputLabel sx={labelStyle}>Trưởng phòng</InputLabel>
          <Box sx={inputBoxStyle}>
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
              <MenuItem value="">Chọn nhân viên</MenuItem>
              {employees.map((emp) => (
                <MenuItem key={emp.id} value={emp.id}>
                  {emp.fullName}
                </MenuItem>
              ))}
            </Select>
          </Box>
        </Box>

        {/* Mô tả */}
        <Box sx={rowStyle}>
          <InputLabel sx={labelStyle}>Mô tả phòng ban</InputLabel>
          <Box sx={inputBoxStyle}>
            <TextInputIcon
              multiline
              rows={3}
              value={description}
              onChange={(e: any) => setDescription(e.target.value)}
            />
          </Box>
        </Box>
      </Box>
    </AddModal>
  );
}

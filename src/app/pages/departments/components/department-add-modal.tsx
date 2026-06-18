import React, { useEffect, useState } from "react";

import { Box, InputLabel, MenuItem, Select } from "@mui/material";

import { departmentApi } from "../../../../api/departmentApi";
import { employeeApi } from "../../../../api/employeeApi";
import AddModal from "../../../components/modal-add";
import TextInputIcon from "../../../components/textinput-icon";
import { theme } from "../../../theme";

type DepartmentAddModalProps = {
  open: boolean;
  setOpen: (open: boolean) => void;
  onReload: () => void;
};

export default function DepartmentAddModal({
  open,
  setOpen,
  onReload,
}: DepartmentAddModalProps) {
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [manager, setManager] = useState("");
  const [parentId, setParentId] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [employees, setEmployees] = useState<
    { id: number; fullName: string }[]
  >([]);
  const [departments, setDepartments] = useState<
    { id: number; name: string }[]
  >([]);

  // Lấy danh sách nhân viên từ API
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Lấy danh sách nhân viên
        const empRes = await employeeApi.getAll();
        setEmployees(empRes.data.data.data || []);

        // Lấy danh sách phòng ban (cho phòng ban cha)
        const deptRes = await departmentApi.getAllSimple();
        setDepartments(deptRes.data || []);
      } catch (err) {
        console.error("Lỗi tải dữ liệu:", err);
      }
    };

    if (open) {
      fetchData();
    }
  }, [open]);

  // Reset form khi mở modal
  useEffect(() => {
    if (open) {
      setCode("");
      setName("");
      setDescription("");
      setManager("");
      setParentId("");
      setIsActive(true);
    }
  }, [open]);

  // Hàm lưu phòng ban
  const handleSave = async () => {
    if (!code.trim()) {
      alert("Vui lòng nhập mã phòng ban!");
      return;
    }

    if (!name.trim()) {
      alert("Vui lòng nhập tên phòng ban!");
      return;
    }

    try {
      await departmentApi.create({
        code: code.trim(),
        name: name.trim(),
        description: description.trim(),
        managerId: manager ? Number(manager) : undefined,
        parentId: parentId ? Number(parentId) : undefined,
        isActive: isActive,
      });

      alert("Thêm phòng ban thành công!");
      setOpen(false);
      onReload();
    } catch (error: any) {
      console.error("Lỗi thêm phòng ban:", error);
      if (error.response?.data?.message) {
        alert(`Thêm phòng ban thất bại: ${error.response.data.message}`);
      } else {
        alert("Thêm phòng ban thất bại!");
      }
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
      title="Thêm phòng ban mới"
      onClose={() => setOpen(false)}
      onSubmit={handleSave}
      submitLabel="Lưu"
      cancelLabel="Hủy"
    >
      <Box
        sx={{
          p: 2,
          background: theme.light.colors.white,
          borderRadius: 2,
        }}
      >
        {/* Mã phòng ban */}
        <Box sx={rowStyle}>
          <InputLabel sx={labelStyle}>Mã phòng ban *</InputLabel>
          <Box sx={inputBoxStyle}>
            <TextInputIcon
              value={code}
              onChange={(e: any) => setCode(e.target.value)}
              placeholder="Nhập mã phòng ban"
            />
          </Box>
        </Box>

        {/* Tên phòng ban */}
        <Box sx={rowStyle}>
          <InputLabel sx={labelStyle}>Tên phòng ban *</InputLabel>
          <Box sx={inputBoxStyle}>
            <TextInputIcon
              value={name}
              onChange={(e: any) => setName(e.target.value)}
              placeholder="Nhập tên phòng ban"
            />
          </Box>
        </Box>

        {/* Trưởng phòng */}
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

        {/* Trạng thái */}
        <Box sx={rowStyle}>
          <InputLabel sx={labelStyle}>Trạng thái</InputLabel>
          <Box sx={inputBoxStyle}>
            <Select
              value={isActive ? "active" : "inactive"}
              onChange={(e) => setIsActive(e.target.value === "active")}
              sx={{
                height: 50,
                background: theme.light.colors.bgWhite,
                borderRadius: 2,
                width: "100%",
              }}
            >
              <MenuItem value="active">Hoạt động</MenuItem>
              <MenuItem value="inactive">Ngừng hoạt động</MenuItem>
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
              placeholder="Nhập mô tả phòng ban"
            />
          </Box>
        </Box>
      </Box>
    </AddModal>
  );
}

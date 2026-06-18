// src/pages/employees/components/ContractAddModal.tsx
import { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  MenuItem,
  Box,
  Typography,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  Alert,
  Autocomplete,
} from "@mui/material";
import { Close, Save } from "@mui/icons-material";

import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { vi } from "date-fns/locale";
import {
  contractTypeApi,
  employeeContractApi,
} from "../../../../../api/employeeContractApi";
import { employeeApi } from "../../../../../api/employeeApi";
import { departmentApi } from "../../../../../api/departmentApi";
import { positionApi } from "../../../../../api/positionApi";

import "./ContractModals.css";

interface ContractAddModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  onReload: () => void;
}

interface FormData {
  employeeId: string;
  contractTypeId: string;
  departmentId: string;
  positionId: string;
  startDate: Date | null;
  endDate: Date | null;
  baseSalary: string;
  signDate: Date | null;
  description: string;
  signedByEmployee: boolean;
  signedByCompany: boolean;
}

interface EmployeeOption {
  id: number;
  employeeCode: string;
  fullName: string;
}

interface DepartmentOption {
  id: number;
  name: string;
}

interface PositionOption {
  id: number;
  name: string;
}

interface ContractTypeOption {
  id: number;
  name: string;
}

export default function ContractAddModal({
  open,
  setOpen,
  onReload,
}: ContractAddModalProps) {
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Options data
  const [employees, setEmployees] = useState<EmployeeOption[]>([]);
  const [departments, setDepartments] = useState<DepartmentOption[]>([]);
  const [positions, setPositions] = useState<PositionOption[]>([]);
  const [contractTypes, setContractTypes] = useState<ContractTypeOption[]>([]);

  const [formData, setFormData] = useState<FormData>({
    employeeId: "",
    contractTypeId: "",
    departmentId: "",
    positionId: "",
    startDate: null,
    endDate: null,
    baseSalary: "",
    signDate: null,
    description: "",
    signedByEmployee: false,
    signedByCompany: false,
  });

  useEffect(() => {
    if (open) {
      fetchOptions();
      resetForm();
    }
  }, [open]);

  const fetchOptions = async () => {
    setLoading(true);
    try {
      // Fetch employees
      const empRes = await employeeApi.getAll();
      if (empRes.data.success) {
        setEmployees(empRes.data.data || []);
      }

      // Fetch departments
      const deptRes = await departmentApi.getAll();
      if (deptRes.data.success) {
        setDepartments(deptRes.data.data || []);
      }

      // Fetch positions
      const posRes = await positionApi.getAll();
      if (posRes.data.success) {
        setPositions(posRes.data.data || []);
      }

      // Fetch contract types
      const typeRes = await contractTypeApi.getAll();
      if (typeRes.data.success) {
        setContractTypes(typeRes.data.data || []);
      }
    } catch (error) {
      console.error("Error fetching options:", error);
      setError("Không thể tải dữ liệu. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      employeeId: "",
      contractTypeId: "",
      departmentId: "",
      positionId: "",
      startDate: null,
      endDate: null,
      baseSalary: "",
      signDate: null,
      description: "",
      signedByEmployee: false,
      signedByCompany: false,
    });
    setError(null);
    setSuccess(false);
  };

  const handleInputChange = (field: keyof FormData, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const validateForm = (): boolean => {
    const requiredFields: (keyof FormData)[] = [
      "employeeId",
      "contractTypeId",
      "departmentId",
      "positionId",
      "startDate",
      "baseSalary",
    ];

    for (const field of requiredFields) {
      if (!formData[field]) {
        setError(`Vui lòng nhập ${getFieldLabel(field)}`);
        return false;
      }
    }

    // Validate dates
    if (formData.startDate && formData.endDate) {
      if (formData.endDate <= formData.startDate) {
        setError("Ngày kết thúc phải sau ngày bắt đầu");
        return false;
      }
    }

    // Validate salary
    const salary = parseFloat(formData.baseSalary);
    if (isNaN(salary) || salary <= 0) {
      setError("Lương cơ bản phải là số dương");
      return false;
    }

    return true;
  };

  const getFieldLabel = (field: keyof FormData): string => {
    const labels: Record<keyof FormData, string> = {
      employeeId: "nhân viên",
      contractTypeId: "loại hợp đồng",
      departmentId: "phòng ban",
      positionId: "vị trí",
      startDate: "ngày bắt đầu",
      endDate: "ngày kết thúc",
      baseSalary: "lương cơ bản",
      signDate: "ngày ký",
      description: "mô tả",
      signedByEmployee: "đã ký bởi nhân viên",
      signedByCompany: "đã ký bởi công ty",
    };
    return labels[field];
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setSubmitting(true);
    setError(null);

    try {
      const payload = {
        employeeId: parseInt(formData.employeeId),
        contractTypeId: parseInt(formData.contractTypeId),
        departmentId: parseInt(formData.departmentId),
        positionId: parseInt(formData.positionId),
        startDate: formData.startDate?.toISOString().split("T")[0],
        endDate: formData.endDate?.toISOString().split("T")[0],
        baseSalary: parseFloat(formData.baseSalary),
        signDate: formData.signDate?.toISOString().split("T")[0],
        description: formData.description,
        signedByEmployee: formData.signedByEmployee,
        signedByCompany: formData.signedByCompany,
      };

      const response = await employeeContractApi.create(payload);

      if (response.data.success) {
        setSuccess(true);
        setTimeout(() => {
          handleClose();
          onReload();
        }, 1500);
      } else {
        setError(response.data.message || "Có lỗi xảy ra khi tạo hợp đồng");
      }
    } catch (error: any) {
      console.error("Error creating contract:", error);
      setError(error.message || "Có lỗi xảy ra khi tạo hợp đồng");
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!submitting && !loading) {
      setOpen(false);
      resetForm();
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      className="contract-modal"
    >
      <DialogTitle className="modal-header">
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6" className="modal-title">
            Thêm hợp đồng mới
          </Typography>
          <IconButton
            onClick={handleClose}
            size="small"
            disabled={submitting || loading}
          >
            <Close />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent dividers className="modal-content">
        {loading ? (
          <Box className="loading-container">
            <Typography>Đang tải dữ liệu...</Typography>
          </Box>
        ) : (
          <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={vi}>
            <Grid container spacing={3}>
              {error && (
                <Grid item xs={12}>
                  <Alert severity="error">{error}</Alert>
                </Grid>
              )}

              {success && (
                <Grid item xs={12}>
                  <Alert severity="success">
                    Tạo hợp đồng thành công! Đang chuyển hướng...
                  </Alert>
                </Grid>
              )}

              {/* Thông tin nhân viên */}
              <Grid item xs={12}>
                <Typography variant="subtitle1" className="section-title">
                  Thông tin nhân viên
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <Autocomplete
                      options={employees}
                      getOptionLabel={(option) =>
                        `${option.employeeCode} - ${option.fullName}`
                      }
                      value={
                        employees.find(
                          (e) => e.id.toString() === formData.employeeId
                        ) || null
                      }
                      onChange={(_, newValue) => {
                        handleInputChange(
                          "employeeId",
                          newValue?.id.toString() || ""
                        );
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Nhân viên *"
                          variant="outlined"
                          size="small"
                          fullWidth
                          required
                          disabled={submitting}
                        />
                      )}
                      disabled={submitting}
                    />
                  </Grid>
                </Grid>
              </Grid>

              {/* Thông tin hợp đồng */}
              <Grid item xs={12}>
                <Typography variant="subtitle1" className="section-title">
                  Thông tin hợp đồng
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <FormControl fullWidth size="small" required>
                      <InputLabel>Loại hợp đồng *</InputLabel>
                      <Select
                        value={formData.contractTypeId}
                        label="Loại hợp đồng *"
                        onChange={(e) =>
                          handleInputChange("contractTypeId", e.target.value)
                        }
                        disabled={submitting}
                      >
                        <MenuItem value="">Chọn loại hợp đồng</MenuItem>
                        {contractTypes.map((type) => (
                          <MenuItem key={type.id} value={type.id.toString()}>
                            {type.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <FormControl fullWidth size="small" required>
                      <InputLabel>Phòng ban *</InputLabel>
                      <Select
                        value={formData.departmentId}
                        label="Phòng ban *"
                        onChange={(e) =>
                          handleInputChange("departmentId", e.target.value)
                        }
                        disabled={submitting}
                      >
                        <MenuItem value="">Chọn phòng ban</MenuItem>
                        {departments.map((dept) => (
                          <MenuItem key={dept.id} value={dept.id.toString()}>
                            {dept.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <FormControl fullWidth size="small" required>
                      <InputLabel>Vị trí *</InputLabel>
                      <Select
                        value={formData.positionId}
                        label="Vị trí *"
                        onChange={(e) =>
                          handleInputChange("positionId", e.target.value)
                        }
                        disabled={submitting}
                      >
                        <MenuItem value="">Chọn vị trí</MenuItem>
                        {positions.map((pos) => (
                          <MenuItem key={pos.id} value={pos.id.toString()}>
                            {pos.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <TextField
                      label="Lương cơ bản *"
                      variant="outlined"
                      size="small"
                      fullWidth
                      value={formData.baseSalary}
                      onChange={(e) =>
                        handleInputChange("baseSalary", e.target.value)
                      }
                      required
                      disabled={submitting}
                      InputProps={{
                        endAdornment: "VND",
                      }}
                    />
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <TextField
                      label="Ngày bắt đầu *"
                      type="date"
                      variant="outlined"
                      size="small"
                      fullWidth
                      value={
                        formData.startDate
                          ? formData.startDate.toISOString().split("T")[0]
                          : ""
                      }
                      onChange={(e) =>
                        handleInputChange(
                          "startDate",
                          e.target.value ? new Date(e.target.value) : null
                        )
                      }
                      required
                      disabled={submitting}
                      InputLabelProps={{
                        shrink: true,
                      }}
                    />
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <TextField
                      label="Ngày kết thúc"
                      type="date"
                      variant="outlined"
                      size="small"
                      fullWidth
                      value={
                        formData.endDate
                          ? formData.endDate.toISOString().split("T")[0]
                          : ""
                      }
                      onChange={(e) =>
                        handleInputChange(
                          "endDate",
                          e.target.value ? new Date(e.target.value) : null
                        )
                      }
                      disabled={submitting}
                      InputLabelProps={{
                        shrink: true,
                      }}
                    />
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <TextField
                      label="Ngày ký"
                      type="date"
                      variant="outlined"
                      size="small"
                      fullWidth
                      value={
                        formData.signDate
                          ? formData.signDate.toISOString().split("T")[0]
                          : ""
                      }
                      onChange={(e) =>
                        handleInputChange(
                          "signDate",
                          e.target.value ? new Date(e.target.value) : null
                        )
                      }
                      disabled={submitting}
                      InputLabelProps={{
                        shrink: true,
                      }}
                    />
                  </Grid>
                </Grid>
              </Grid>

              {/* Thông tin bổ sung */}
              <Grid item xs={12}>
                <Typography variant="subtitle1" className="section-title">
                  Thông tin bổ sung
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      label="Mô tả"
                      variant="outlined"
                      size="small"
                      fullWidth
                      multiline
                      rows={3}
                      value={formData.description}
                      onChange={(e) =>
                        handleInputChange("description", e.target.value)
                      }
                      disabled={submitting}
                    />
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <FormControl fullWidth size="small">
                      <InputLabel>Trạng thái ký</InputLabel>
                      <Select
                        value={[
                          formData.signedByEmployee ? "employee" : "",
                          formData.signedByCompany ? "company" : "",
                        ].filter(Boolean)}
                        label="Trạng thái ký"
                        multiple
                        onChange={(e) => {
                          const values = e.target.value as string[];
                          handleInputChange(
                            "signedByEmployee",
                            values.includes("employee")
                          );
                          handleInputChange(
                            "signedByCompany",
                            values.includes("company")
                          );
                        }}
                        disabled={submitting}
                      >
                        <MenuItem value="employee">
                          Đã ký bởi nhân viên
                        </MenuItem>
                        <MenuItem value="company">Đã ký bởi công ty</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </LocalizationProvider>
        )}
      </DialogContent>

      <DialogActions className="modal-actions">
        <Button
          onClick={handleClose}
          color="inherit"
          disabled={submitting || loading}
        >
          Hủy
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          startIcon={<Save />}
          disabled={submitting || success || loading}
        >
          {submitting ? "Đang lưu..." : "Lưu hợp đồng"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// src/pages/employees/components/ContractEditModal.tsx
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
  Switch,
  FormControlLabel,
  CircularProgress,
} from "@mui/material";
import { Close, Save } from "@mui/icons-material";
import { employeeContractApi } from "../../../../../api/employeeContractApi";
import { employeeApi } from "../../../../../api/employeeApi";
import { departmentApi } from "../../../../../api/departmentApi";
import { positionApi } from "../../../../../api/positionApi";
import { contractTypeApi } from "../../../../../api/contractTypeApi";
import "./ContractModals.css";

interface ContractEditModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  contract: any;
  onReload: () => void;
}

interface FormData {
  contractNumber: string;
  employeeId: string;
  contractTypeId: string;
  departmentId: string;
  positionId: string;
  startDate: string;
  endDate: string;
  baseSalary: string;
  signDate: string;
  description: string;
  signedByEmployee: boolean;
  signedByCompany: boolean;
}

export default function ContractEditModal({
  open,
  setOpen,
  contract,
  onReload,
}: ContractEditModalProps) {
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [originalContract, setOriginalContract] = useState<any>(null);

  // Options data
  const [employees, setEmployees] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [positions, setPositions] = useState<any[]>([]);
  const [contractTypes, setContractTypes] = useState<any[]>([]);

  const [formData, setFormData] = useState<FormData>({
    contractNumber: "",
    employeeId: "",
    contractTypeId: "",
    departmentId: "",
    positionId: "",
    startDate: "",
    endDate: "",
    baseSalary: "",
    signDate: "",
    description: "",
    signedByEmployee: false,
    signedByCompany: false,
  });

  useEffect(() => {
    if (open && contract) {
      fetchOptions();
      fetchContractDetails();
    }
  }, [open, contract]);

  const fetchOptions = async () => {
    try {
      // Fetch all options
      const [empRes, deptRes, posRes, typeRes] = await Promise.all([
        employeeApi.getAll(),
        departmentApi.getAll(),
        positionApi.getAllWithoutPagination(),
        contractTypeApi.getAll(),
      ]);

      if (empRes.data.success) setEmployees(empRes.data.data || []);
      if (deptRes.data.success) setDepartments(deptRes.data.data || []);
      if (posRes.data.success) setPositions(posRes.data.data || []);
      if (typeRes.data.success) setContractTypes(typeRes.data.data || []);
    } catch (error) {
      console.error("Error fetching options:", error);
      setError("Không thể tải dữ liệu. Vui lòng thử lại.");
    }
  };

  const fetchContractDetails = async () => {
    if (!contract) return;

    setLoading(true);
    try {
      const contractId =
        contract.originalData?.id ||
        parseInt(contract.contractId.replace("HD", ""));
      const response = await employeeContractApi.getById(contractId);

      if (response.data.success) {
        const data = response.data.data;
        setOriginalContract(data);

        // Format dates for input type="date"
        const formatDateForInput = (dateString: string | null) => {
          if (!dateString) return "";
          const date = new Date(dateString);
          return isNaN(date.getTime()) ? "" : date.toISOString().split("T")[0];
        };

        setFormData({
          contractNumber: data.contractNumber || "",
          employeeId: data.employeeId?.toString() || "",
          contractTypeId: data.contractTypeId?.toString() || "",
          departmentId: data.departmentId?.toString() || "",
          positionId: data.positionId?.toString() || "",
          startDate: formatDateForInput(data.startDate),
          endDate: formatDateForInput(data.endDate),
          baseSalary: data.baseSalary?.toString() || "",
          signDate: formatDateForInput(data.signDate),
          description: data.description || "",
          signedByEmployee: data.signedByEmployee || false,
          signedByCompany: data.signedByCompany || false,
        });
      }
    } catch (error) {
      console.error("Error fetching contract details:", error);
      setError("Không thể tải thông tin hợp đồng");
    } finally {
      setLoading(false);
    }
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
      const start = new Date(formData.startDate);
      const end = new Date(formData.endDate);
      if (end <= start) {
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
      contractNumber: "số hợp đồng",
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

  const hasChanges = (): boolean => {
    if (!originalContract) return true;

    const formatDateForComparison = (dateString: string) => {
      if (!dateString) return "";
      return new Date(dateString).toISOString().split("T")[0];
    };

    const changes = {
      contractNumber:
        formData.contractNumber !== originalContract.contractNumber,
      employeeId:
        formData.employeeId !== originalContract.employeeId?.toString(),
      contractTypeId:
        formData.contractTypeId !== originalContract.contractTypeId?.toString(),
      departmentId:
        formData.departmentId !== originalContract.departmentId?.toString(),
      positionId:
        formData.positionId !== originalContract.positionId?.toString(),
      startDate:
        formData.startDate !==
        formatDateForComparison(originalContract.startDate),
      endDate:
        formData.endDate !== formatDateForComparison(originalContract.endDate),
      baseSalary:
        parseFloat(formData.baseSalary) !== originalContract.baseSalary,
      signDate:
        formData.signDate !==
        formatDateForComparison(originalContract.signDate),
      description: formData.description !== originalContract.description,
      signedByEmployee:
        formData.signedByEmployee !== originalContract.signedByEmployee,
      signedByCompany:
        formData.signedByCompany !== originalContract.signedByCompany,
    };

    return Object.values(changes).some((change) => change);
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setSubmitting(true);
    setError(null);

    try {
      const contractId =
        contract.originalData?.id ||
        parseInt(contract.contractId.replace("HD", ""));

      const payload = {
        contractNumber: formData.contractNumber,
        employeeId: parseInt(formData.employeeId),
        contractTypeId: parseInt(formData.contractTypeId),
        departmentId: parseInt(formData.departmentId),
        positionId: parseInt(formData.positionId),
        startDate: formData.startDate || null,
        endDate: formData.endDate || null,
        baseSalary: parseFloat(formData.baseSalary),
        signDate: formData.signDate || null,
        description: formData.description,
        signedByEmployee: formData.signedByEmployee,
        signedByCompany: formData.signedByCompany,
      };

      const response = await employeeContractApi.update(contractId, payload);

      if (response.data.success) {
        setSuccess(true);
        setTimeout(() => {
          handleClose();
          onReload();
        }, 1500);
      } else {
        setError(
          response.data.message || "Có lỗi xảy ra khi cập nhật hợp đồng"
        );
      }
    } catch (error: any) {
      console.error("Error updating contract:", error);
      setError(error.message || "Có lỗi xảy ra khi cập nhật hợp đồng");
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!submitting && !loading) {
      setOpen(false);
      setFormData({
        contractNumber: "",
        employeeId: "",
        contractTypeId: "",
        departmentId: "",
        positionId: "",
        startDate: "",
        endDate: "",
        baseSalary: "",
        signDate: "",
        description: "",
        signedByEmployee: false,
        signedByCompany: false,
      });
      setError(null);
      setSuccess(false);
      setOriginalContract(null);
    }
  };

  if (!contract) return null;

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
            Chỉnh sửa hợp đồng: {contract.contractId}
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
          <Box className="loading-container" sx={{ py: 4 }}>
            <CircularProgress />
            <Typography sx={{ mt: 2 }}>Đang tải dữ liệu...</Typography>
          </Box>
        ) : (
          <Grid container spacing={3}>
            {error && (
              <Grid item xs={12}>
                <Alert severity="error">{error}</Alert>
              </Grid>
            )}

            {success && (
              <Grid item xs={12}>
                <Alert severity="success">
                  Cập nhật hợp đồng thành công! Đang chuyển hướng...
                </Alert>
              </Grid>
            )}

            <Grid item xs={12}>
              <TextField
                label="Số hợp đồng"
                variant="outlined"
                size="small"
                fullWidth
                value={formData.contractNumber}
                onChange={(e) =>
                  handleInputChange("contractNumber", e.target.value)
                }
                disabled={submitting}
                helperText="Mã hợp đồng tự động nếu để trống"
              />
            </Grid>

            {/* Thông tin nhân viên */}
            <Grid item xs={12} md={6}>
              <FormControl fullWidth size="small" required>
                <InputLabel>Nhân viên *</InputLabel>
                <Select
                  value={formData.employeeId}
                  label="Nhân viên *"
                  onChange={(e) =>
                    handleInputChange("employeeId", e.target.value)
                  }
                  disabled={submitting}
                >
                  <MenuItem value="">Chọn nhân viên</MenuItem>
                  {employees.map((emp) => (
                    <MenuItem key={emp.id} value={emp.id.toString()}>
                      {emp.employeeCode} - {emp.fullName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Thông tin hợp đồng */}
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
                label="Ngày bắt đầu *"
                variant="outlined"
                size="small"
                fullWidth
                type="date"
                value={formData.startDate}
                onChange={(e) => handleInputChange("startDate", e.target.value)}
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
                variant="outlined"
                size="small"
                fullWidth
                type="date"
                value={formData.endDate}
                onChange={(e) => handleInputChange("endDate", e.target.value)}
                disabled={submitting}
                InputLabelProps={{
                  shrink: true,
                }}
              />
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
                label="Ngày ký"
                variant="outlined"
                size="small"
                fullWidth
                type="date"
                value={formData.signDate}
                onChange={(e) => handleInputChange("signDate", e.target.value)}
                disabled={submitting}
                InputLabelProps={{
                  shrink: true,
                }}
              />
            </Grid>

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

            <Grid item xs={12}>
              <Box display="flex" gap={4}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.signedByEmployee}
                      onChange={(e) =>
                        handleInputChange("signedByEmployee", e.target.checked)
                      }
                      disabled={submitting}
                    />
                  }
                  label="Đã ký bởi nhân viên"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.signedByCompany}
                      onChange={(e) =>
                        handleInputChange("signedByCompany", e.target.checked)
                      }
                      disabled={submitting}
                    />
                  }
                  label="Đã ký bởi công ty"
                />
              </Box>
            </Grid>
          </Grid>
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
          disabled={submitting || success || loading || !hasChanges()}
        >
          {submitting ? "Đang lưu..." : "Cập nhật hợp đồng"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

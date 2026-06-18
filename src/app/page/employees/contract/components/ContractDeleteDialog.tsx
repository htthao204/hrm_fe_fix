// src/pages/employees/components/ContractDeleteModal.tsx
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Alert,
  CircularProgress,
} from "@mui/material";
import { Warning } from "@mui/icons-material";
import { employeeContractApi } from "../../../../../api/employeeContractApi";
import "./ContractModals.css";
import { useState } from "react";

interface ContractDeleteModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  contract: any;
  onSuccess: () => void;
}

export default function ContractDeleteModal({
  open,
  setOpen,
  contract,
  onSuccess,
}: ContractDeleteModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    if (!contract) return;

    setLoading(true);
    setError(null);

    try {
      const contractId =
        contract.originalData?.id ||
        parseInt(contract.contractId.replace("HD", ""));
      const response = await employeeContractApi.delete(contractId);

      if (response.data.success) {
        onSuccess();
        handleClose();
      } else {
        setError(response.data.message || "Có lỗi xảy ra khi xóa hợp đồng");
      }
    } catch (error: any) {
      console.error("Error deleting contract:", error);
      setError(error.message || "Có lỗi xảy ra khi xóa hợp đồng");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      setOpen(false);
      setError(null);
    }
  };

  if (!contract) return null;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      className="delete-modal"
    >
      <DialogTitle className="modal-header">
        <Box display="flex" alignItems="center" gap={1}>
          <Warning color="warning" />
          <Typography variant="h6" className="modal-title">
            Xác nhận xóa hợp đồng
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent dividers className="modal-content">
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Typography variant="body1" paragraph>
          Bạn có chắc chắn muốn xóa hợp đồng này không?
        </Typography>

        <Box className="delete-info">
          <Typography variant="subtitle2" color="text.secondary">
            Mã hợp đồng:
          </Typography>
          <Typography variant="body1" fontWeight="medium">
            {contract.contractId}
          </Typography>

          <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 1 }}>
            Nhân viên:
          </Typography>
          <Typography variant="body1" fontWeight="medium">
            {contract.fullName} ({contract.employeeId})
          </Typography>

          <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 1 }}>
            Loại hợp đồng:
          </Typography>
          <Typography variant="body1" fontWeight="medium">
            {contract.contractType}
          </Typography>

          <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 1 }}>
            Thời hạn:
          </Typography>
          <Typography variant="body1" fontWeight="medium">
            {contract.startDate} - {contract.endDate}
          </Typography>
        </Box>

        <Alert severity="warning" sx={{ mt: 2 }}>
          Hành động này không thể hoàn tác. Tất cả dữ liệu liên quan đến hợp
          đồng này sẽ bị xóa vĩnh viễn.
        </Alert>
      </DialogContent>

      <DialogActions className="modal-actions">
        <Button onClick={handleClose} color="inherit" disabled={loading}>
          Hủy
        </Button>
        <Button
          onClick={handleDelete}
          color="error"
          variant="contained"
          disabled={loading}
          startIcon={loading ? <CircularProgress size={20} /> : null}
        >
          {loading ? "Đang xóa..." : "Xóa hợp đồng"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

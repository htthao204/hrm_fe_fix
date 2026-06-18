// src/pages/employees/components/ContractDetailModal.tsx
import { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Chip,
  Divider,
  IconButton,
  Grid,
  Paper,
  CircularProgress,
} from "@mui/material";
import {
  Close,
  Edit,
  Delete,
  Download,
  Person,
  Work,
  AttachMoney,
  CalendarToday,
  Description,
} from "@mui/icons-material";
import { employeeContractApi } from "../../../../../api/employeeContractApi";
import "./ContractModals.css";

interface ContractDetailModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  contract: any;
  onEdit?: (contract: any) => void;
  onDelete?: (contract: any) => void;
  onReload?: () => void;
}

export default function ContractDetailModal({
  open,
  setOpen,
  contract,
  onEdit,
  onDelete,
  onReload,
}: ContractDetailModalProps) {
  const [loading, setLoading] = useState(false);
  const [contractDetails, setContractDetails] = useState<any>(null);
  const [documentUrl, setDocumentUrl] = useState<string | null>(null);

  useEffect(() => {
    if (open && contract?.contractId) {
      fetchContractDetails();
    }
  }, [open, contract]);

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
        setContractDetails(data);

        // Fetch document if exists
        if (data.documentUrl) {
          try {
            const docResponse = await employeeContractApi.downloadDocument(
              contractId
            );
            if (docResponse.data) {
              const url = window.URL.createObjectURL(
                new Blob([docResponse.data])
              );
              setDocumentUrl(url);
            }
          } catch (error) {
            console.error("Error downloading document:", error);
          }
        }
      }
    } catch (error) {
      console.error("Error fetching contract details:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Đang hiệu lực":
        return "success";
      case "Sắp hết hạn":
        return "warning";
      case "Đã hết hạn":
        return "error";
      case "Chưa ký":
        return "default";
      case "Chưa hiệu lực":
        return "info";
      default:
        return "default";
    }
  };

  const handleDownloadDocument = () => {
    if (documentUrl) {
      const link = document.createElement("a");
      link.href = documentUrl;
      link.setAttribute("download", `hop-dong-${contract.contractId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    }
  };

  const handleClose = () => {
    if (!loading) {
      setOpen(false);
      setContractDetails(null);
      setDocumentUrl(null);
    }
  };

  const handleEditClick = () => {
    if (onEdit && contract) {
      onEdit(contract);
    }
  };

  const handleDeleteClick = () => {
    if (onDelete && contract) {
      onDelete(contract);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString || dateString === "Chưa cập nhật") return dateString;
    return new Date(dateString).toLocaleDateString("vi-VN");
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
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
            <Description sx={{ mr: 1, verticalAlign: "middle" }} />
            Chi tiết hợp đồng: {contract.contractId}
          </Typography>
          <IconButton onClick={handleClose} size="small" disabled={loading}>
            <Close />
          </IconButton>
        </Box>
        <Chip
          label={contract.status}
          color={getStatusColor(contract.status) as any}
          size="small"
          sx={{ mt: 1 }}
        />
      </DialogTitle>

      <DialogContent dividers className="modal-content">
        {loading ? (
          <Box className="loading-container" sx={{ py: 4 }}>
            <CircularProgress />
            <Typography sx={{ mt: 2 }}>Đang tải thông tin...</Typography>
          </Box>
        ) : (
          <Grid container spacing={3}>
            {/* Thông tin hợp đồng */}
            <Grid item xs={12}>
              <Paper elevation={0} className="info-section">
                <Typography variant="subtitle1" className="section-title">
                  <Work sx={{ mr: 1, fontSize: 18 }} />
                  Thông tin hợp đồng
                </Typography>
                <Divider sx={{ my: 1 }} />
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Mã hợp đồng
                    </Typography>
                    <Typography variant="body1" fontWeight="medium">
                      {contract.contractId}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Loại hợp đồng
                    </Typography>
                    <Typography variant="body1" fontWeight="medium">
                      {contract.contractType}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Ngày bắt đầu
                    </Typography>
                    <Typography variant="body1" fontWeight="medium">
                      <CalendarToday
                        sx={{
                          fontSize: 14,
                          mr: 0.5,
                          verticalAlign: "text-bottom",
                        }}
                      />
                      {contract.startDate}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Ngày kết thúc
                    </Typography>
                    <Typography variant="body1" fontWeight="medium">
                      <CalendarToday
                        sx={{
                          fontSize: 14,
                          mr: 0.5,
                          verticalAlign: "text-bottom",
                        }}
                      />
                      {contract.endDate}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Ngày ký
                    </Typography>
                    <Typography variant="body1" fontWeight="medium">
                      <CalendarToday
                        sx={{
                          fontSize: 14,
                          mr: 0.5,
                          verticalAlign: "text-bottom",
                        }}
                      />
                      {contract.signedDate}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Số ngày còn lại
                    </Typography>
                    <Typography
                      variant="body1"
                      fontWeight="medium"
                      color={
                        contract.remainingDays <= 30
                          ? "warning.main"
                          : "inherit"
                      }
                    >
                      {contract.remainingDays} ngày
                    </Typography>
                  </Grid>
                </Grid>
              </Paper>
            </Grid>

            {/* Thông tin nhân viên */}
            <Grid item xs={12}>
              <Paper elevation={0} className="info-section">
                <Typography variant="subtitle1" className="section-title">
                  <Person sx={{ mr: 1, fontSize: 18 }} />
                  Thông tin nhân viên
                </Typography>
                <Divider sx={{ my: 1 }} />
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Mã nhân viên
                    </Typography>
                    <Typography variant="body1" fontWeight="medium">
                      {contract.employeeId}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Họ và tên
                    </Typography>
                    <Typography variant="body1" fontWeight="medium">
                      {contract.fullName}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Phòng ban
                    </Typography>
                    <Typography variant="body1" fontWeight="medium">
                      {contract.department}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Vị trí
                    </Typography>
                    <Typography variant="body1" fontWeight="medium">
                      {contract.position}
                    </Typography>
                  </Grid>
                </Grid>
              </Paper>
            </Grid>

            {/* Thông tin lương */}
            <Grid item xs={12}>
              <Paper elevation={0} className="info-section">
                <Typography variant="subtitle1" className="section-title">
                  <AttachMoney sx={{ mr: 1, fontSize: 18 }} />
                  Thông tin lương
                </Typography>
                <Divider sx={{ my: 1 }} />
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Lương cơ bản
                    </Typography>
                    <Typography variant="body1" fontWeight="medium">
                      {contract.salary}
                    </Typography>
                  </Grid>
                  {contractDetails?.additionalSalaryInfo && (
                    <Grid item xs={12}>
                      <Typography variant="body2" color="text.secondary">
                        Thông tin lương bổ sung
                      </Typography>
                      <Typography variant="body1">
                        {contractDetails.additionalSalaryInfo}
                      </Typography>
                    </Grid>
                  )}
                </Grid>
              </Paper>
            </Grid>

            {/* Thông tin bổ sung */}
            {contractDetails && (
              <Grid item xs={12}>
                <Paper elevation={0} className="info-section">
                  <Typography variant="subtitle1" className="section-title">
                    <Description sx={{ mr: 1, fontSize: 18 }} />
                    Thông tin bổ sung
                  </Typography>
                  <Divider sx={{ my: 1 }} />
                  <Grid container spacing={2}>
                    {contractDetails.description && (
                      <Grid item xs={12}>
                        <Typography variant="body2" color="text.secondary">
                          Mô tả
                        </Typography>
                        <Typography variant="body1">
                          {contractDetails.description}
                        </Typography>
                      </Grid>
                    )}
                    {contractDetails.notes && (
                      <Grid item xs={12}>
                        <Typography variant="body2" color="text.secondary">
                          Ghi chú
                        </Typography>
                        <Typography variant="body1">
                          {contractDetails.notes}
                        </Typography>
                      </Grid>
                    )}
                    {documentUrl && (
                      <Grid item xs={12}>
                        <Typography variant="body2" color="text.secondary">
                          Tệp đính kèm
                        </Typography>
                        <Button
                          variant="outlined"
                          startIcon={<Download />}
                          onClick={handleDownloadDocument}
                          size="small"
                        >
                          Tải hợp đồng
                        </Button>
                      </Grid>
                    )}
                  </Grid>
                </Paper>
              </Grid>
            )}
          </Grid>
        )}
      </DialogContent>

      <DialogActions className="modal-actions">
        <Button onClick={handleClose} color="inherit" disabled={loading}>
          Đóng
        </Button>
        <Box flex={1} />
        {onDelete && (
          <Button
            onClick={handleDeleteClick}
            color="error"
            startIcon={<Delete />}
            disabled={loading}
          >
            Xóa
          </Button>
        )}
        {onEdit && (
          <Button
            onClick={handleEditClick}
            variant="contained"
            startIcon={<Edit />}
            disabled={loading}
          >
            Chỉnh sửa
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}

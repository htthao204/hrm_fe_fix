// components/ConfirmDialog.tsx
import * as React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  IconButton,
  styled,
} from "@mui/material";
import { Logout, Close, Warning } from "@mui/icons-material";

// Styled components for better customization
const StyledDialog = styled(Dialog)(({ theme }) => ({
  "& .MuiDialog-paper": {
    borderRadius: 16,
    boxShadow: "0 20px 60px rgba(0, 0, 0, 0.2)",
    background: "linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)",
    minWidth: 400,
    maxWidth: 500,
  },
}));

const DialogHeader = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: theme.spacing(2, 3, 1, 3),
  borderBottom: `1px solid ${theme.palette.divider}`,
}));

const DialogIcon = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  width: 60,
  height: 60,
  borderRadius: "50%",
  background: "linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%)",
  marginRight: theme.spacing(2),
  "& .MuiSvgIcon-root": {
    fontSize: 32,
    color: "white",
  },
}));

const DialogContentWrapper = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "flex-start",
  padding: theme.spacing(3),
}));

const DialogText = styled(Box)(({ theme }) => ({
  flex: 1,
}));

const StyledDialogActions = styled(DialogActions)(({ theme }) => ({
  padding: theme.spacing(2, 3, 3, 3),
  gap: theme.spacing(1),
  "& .MuiButton-root": {
    borderRadius: 8,
    fontWeight: 600,
    textTransform: "none",
    padding: theme.spacing(1, 3),
    minWidth: 100,
    transition: "all 0.2s ease-in-out",
    "&:hover": {
      transform: "translateY(-1px)",
      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
    },
  },
}));

const CancelButton = styled(Button)(({ theme }) => ({
  border: `2px solid ${theme.palette.grey[300]}`,
  color: theme.palette.text.primary,
  "&:hover": {
    borderColor: theme.palette.grey[400],
    backgroundColor: theme.palette.grey[50],
  },
}));

const LogoutButton = styled(Button)(({ theme }) => ({
  background: "#3b61bf",
  color: "white",
  "&:hover": {
    background: "#2c5fdfff",
    boxShadow: "0 4px 12px rgba(255, 107, 107, 0.3)",
  },
}));

type ConfirmDialogProps = {
  isVisible: boolean;
  title?: string;
  content?: string;
  acceptButton?: string;
  cancelButton?: string;
  handleClose: () => void;
  handleAccept: () => void;
};

export default function ConfirmDialog({
  isVisible,
  title = "Xác nhận đăng xuất",
  content = "Bạn có chắc chắn muốn đăng xuất khỏi hệ thống?",
  acceptButton = "Đăng xuất",
  cancelButton = "Hủy",
  handleClose,
  handleAccept,
}: ConfirmDialogProps) {
  return (
    <StyledDialog
      open={isVisible}
      onClose={handleClose}
      aria-labelledby="logout-dialog-title"
      aria-describedby="logout-dialog-description"
    >
      <DialogHeader>
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <Typography
            variant="h5"
            sx={{
              fontWeight: 700,
              background: "#3b61bf",
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            {title}
          </Typography>
        </Box>
        <IconButton
          onClick={handleClose}
          size="small"
          sx={{
            color: "grey.500",
            "&:hover": {
              backgroundColor: "grey.100",
              color: "grey.700",
            },
          }}
        >
          <Close />
        </IconButton>
      </DialogHeader>

      <DialogContentWrapper>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 40,
            height: 40,
            borderRadius: "50%",
            backgroundColor: "warning.light",
            marginRight: 2,
            flexShrink: 0,
          }}
        >
          <Warning sx={{ color: "warning.main", fontSize: 24 }} />
        </Box>
        <DialogText>
          <Typography
            variant="body1"
            sx={{
              color: "text.primary",
              fontWeight: 500,
              lineHeight: 1.6,
              mb: 1,
            }}
          >
            {content}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              color: "text.secondary",
              lineHeight: 1.5,
            }}
          >
            Sau khi đăng xuất, bạn sẽ cần đăng nhập lại để tiếp tục sử dụng hệ
            thống.
          </Typography>
        </DialogText>
      </DialogContentWrapper>

      <StyledDialogActions>
        <CancelButton onClick={handleClose} variant="outlined" size="large">
          {cancelButton}
        </CancelButton>
        <LogoutButton
          onClick={handleAccept}
          variant="contained"
          size="large"
          startIcon={<Logout sx={{ fontSize: 20 }} />}
          autoFocus
        >
          {acceptButton}
        </LogoutButton>
      </StyledDialogActions>
    </StyledDialog>
  );
}

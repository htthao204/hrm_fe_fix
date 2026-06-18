import React from "react";
import CloseIcon from "@mui/icons-material/Close";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  IconButton,
} from "@mui/material";
import { theme } from "../theme";

type AddModalProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  onSubmit: () => void;
  children?: React.ReactNode;
  submitLabel?: string;
  cancelLabel?: string;
};

export default function AddModal({
  open,
  title,
  onClose,
  onSubmit,
  children,
  submitLabel = "Lưu",
  cancelLabel = "Hủy",
}: AddModalProps) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle
        sx={{
          m: 0,

          display: "flex",
          justifyContent: "space-between",
          background: theme.light.colors.main,
          color: theme.light.colors.textWhite,
        }}
      >
        <Typography variant="h6">{title}</Typography>
        <IconButton
          onClick={onClose}
          style={{ fontSize: 25, color: theme.light.colors.textWhite }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {children}
        </Box>
      </DialogContent>

      <DialogActions>
        <Button
          variant="outlined"
          onClick={onClose}
          style={{ color: theme.light.colors.main, height: 40, width: 100 }}
        >
          {cancelLabel}
        </Button>
        <Button
          variant="contained"
          style={{
            background: theme.light.colors.main,
          }}
          onClick={onSubmit}
        >
          {submitLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

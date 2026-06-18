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

type DetailModalProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  children?: React.ReactNode;
};

export default function DetailModal({
  open,
  title,
  onClose,
  children,
}: DetailModalProps) {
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
          aria-label="close"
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
          style={{
            color: theme.light.colors.main,
            height: 40,
            width: 100,
          }}
        >
          Đóng
        </Button>
      </DialogActions>
    </Dialog>
  );
}

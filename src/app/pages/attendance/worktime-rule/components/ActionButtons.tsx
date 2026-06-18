import React from "react";
import { Paper, Box, Button } from "@mui/material";
import { Save, Restore } from "@mui/icons-material";

interface ActionButtonsProps {
  loading: boolean;
  onReset: () => void;
  onSave: () => void;
}

const ActionButtons: React.FC<ActionButtonsProps> = ({
  loading,
  onReset,
  onSave,
}) => {
  return (
    <Paper sx={{ mt: 4, p: 3, borderRadius: 3, bgcolor: "grey.50" }}>
      <Box sx={{ display: "flex", gap: 2, justifyContent: "flex-end" }}>
        <Button
          variant="outlined"
          startIcon={<Restore />}
          onClick={onReset}
          disabled={loading}
          sx={{ borderRadius: 2, px: 4 }}
        >
          Khôi phục mặc định
        </Button>
        <Button
          variant="contained"
          startIcon={<Save />}
          onClick={onSave}
          disabled={loading}
          sx={{ borderRadius: 2, px: 4 }}
        >
          {loading ? "Đang lưu..." : "Lưu quy định"}
        </Button>
      </Box>
    </Paper>
  );
};

export default ActionButtons;

import React from "react";
import { Paper, Button, Box } from "@mui/material";
import { Save, Restore } from "@mui/icons-material";

interface Props {
  loading: boolean;
  onSave: () => void;
  onReset: () => void;
}

export default function ActionButtons({ loading, onSave, onReset }: Props) {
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
}

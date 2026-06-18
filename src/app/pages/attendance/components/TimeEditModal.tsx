import React from 'react';
import ReactDOM from 'react-dom';

import CloseIcon from '@mui/icons-material/Close';
import {
  Avatar,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';

import minhChung from '../../../assets/images/minhchung.png';
import { theme } from '../../../theme';

export default function TimeEditModal({ open, onClose }) {
  if (!open) return null;

  return ReactDOM.createPortal(
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      {/* HEADER */}
      <DialogTitle
        sx={{
          backgroundColor: theme.light.colors.main,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "2px solid #eee",
        }}
      >
        <Typography variant="h6" sx={{ color: theme.light.colors.white }}>
          Yêu cầu chỉnh sửa thời gian
        </Typography>
        <IconButton
          onClick={onClose}
          sx={{
            color: theme.light.colors.white,
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {/* Thông tin nhân viên */}
        <Typography
          sx={{
            color: theme.light.colors.main,
            fontWeight: 600,
            borderBottom: "2px solid #eee",
            pb: 1,
            mb: 2,
          }}
        >
          Thông tin nhân viên
        </Typography>
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            alignItems: { xs: "center", sm: "flex-start" },
            pb: 2,
            mb: 2,
            gap: 2,
          }}
        >
          <Avatar
            src="https://images.careerviet.vn/content/images/nu-nhan-vien-hoan-hao-careerbuilder.jpg"
            alt="avatar"
            sx={{ width: 120, height: 120, marginRight: 6 }}
          />
          <Box>
            <Typography variant="h6" sx={{ paddingBottom: 1 }}>Nguyễn Bích Thủy</Typography>
            <Typography sx={{ paddingBottom: 1 }}>Chức vụ: Nhân viên</Typography>
            <Typography sx={{ paddingBottom: 1 }}>Email: thuyrangdep@gmail.com</Typography>
            <Typography>Số điện thoại: 0987 654 321</Typography>
          </Box>
        </Box>

        <Typography
          sx={{
            color: theme.light.colors.main,
            fontWeight: 600,
            borderBottom: "2px solid #eee",
            pb: 1,
            mb: 2,
          }}
        >
          Thời gian đề xuất
        </Typography>
        {/* Bảng so sánh */}
        <TableContainer component={Paper} sx={{ mb: 2 }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ backgroundColor: "#f7f7f7" }}>
                <TableCell align="center" sx={{ fontWeight: "bold", }}>
                  So sánh thời gian
                </TableCell>
                <TableCell align="center" sx={{ fontWeight: "bold" }}>
                  Hệ thống gốc
                </TableCell>
                <TableCell align="center" sx={{ fontWeight: "bold" }}>
                  Nhân viên đề xuất
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell align="center">Giờ check in:</TableCell>
                <TableCell align="center">7:50:00</TableCell>
                <TableCell align="center">7:50:00</TableCell>
              </TableRow>
              <TableRow>
                <TableCell align="center">Giờ check out:</TableCell>
                <TableCell align="center">00:00:00</TableCell>
                <TableCell align="center">16:50:00</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>

        {/* Ghi chú */}
        <Box sx={{ mb: 2 }}>
          <Typography
            sx={{
              color: theme.light.colors.main,
              fontWeight: 600,
              borderBottom: "2px solid #eee",
              pb: 1,
              mb: 2,
            }}
          >
            Ghi chú
          </Typography>
          <Typography>Tôi quên check-out lúc 16:50</Typography>
        </Box>

        {/* Bằng chứng */}
        <Box sx={{ mb: 2 }}>
          <Typography
            sx={{
              color: theme.light.colors.main,
              fontWeight: 600,
              borderBottom: "2px solid #eee",
              pb: 1,
              mb: 2,
            }}
          >
            Chứng cớ
          </Typography>
          <Box
            sx={{
              background: "#f5f5f5",
              border: "1px solid #ccc",
              borderRadius: 1,
              p: 1,
              mt: 1,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <Box
              component="img"
              src={minhChung}
              alt="Bằng chứng kết thúc công việc"
              sx={{
                width: "100%",
                maxWidth: 400,
                borderRadius: 1,
                objectFit: "cover",
              }}
            />
          </Box>
        </Box>
      </DialogContent>

      {/* ACTIONS */}
      <DialogActions sx={{ justifyContent: "flex-end" }}>
        <Button
          variant="contained"
          sx={{
            background: theme.light.colors.main,
            "&:hover": { background: "#304fa3" },
            textTransform: "none",
          }}
        >
          Xác nhận
        </Button>
        <Button
          variant="outlined"
          onClick={onClose}
          sx={{
            color: theme.light.colors.main,
            borderColor: theme.light.colors.main,
            textTransform: "none",
          }}
        >
          Từ chối
        </Button>
      </DialogActions>
    </Dialog>,
    document.body
  );
}

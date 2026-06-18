import React, { useState } from 'react';

import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import FullCalendar from '@fullcalendar/react';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from '@mui/material';

import { theme } from '../../theme';
import { holidayEvents } from './data-tmpl/data';

export default function HolidayPage() {
  const [events, setEvents] = useState(holidayEvents);
  const [openModal, setOpenModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [holidayTitle, setHolidayTitle] = useState("");

  const handleDateClick = (info) => {
    setSelectedDate(info.dateStr);
    setOpenModal(true);
  };

  const handleAddHoliday = () => {
    if (holidayTitle.trim() !== "") {
      setEvents([...events, { title: holidayTitle, start: selectedDate }]);
      setOpenModal(false);
      setHolidayTitle("");
    }
  };

  return (
    <Box
      sx={{
        padding: 3,
        backgroundColor: theme.light.colors.white,
        minHeight: "100vh",
      }}
    >
      <Typography
        variant="h6"
        sx={{ fontWeight: "bold", mb: 2, color: theme.light.colors.main }}
      >
        Lịch kỳ nghỉ
      </Typography>

      <Box
        sx={{
          backgroundColor: theme.light.colors.iYellow,
          color: theme.light.colors.white,
          padding: "8px 12px",
          borderRadius: "4px 4px 0 0",
          fontWeight: "bold",
          display: "flex",
          alignItems: "center",
          gap: 1,
        }}
      >
        <CalendarMonthIcon /> Navigation
      </Box>

      <Box
        sx={{
          backgroundColor: theme.light.colors.white,
          padding: 1,
          border: `1px solid ${theme.light.colors.white}`,
          borderTop: "none",
          borderRadius: "0 0 6px 6px",
          boxShadow: "0 1px 3px rgba(0,0,0,0.1)",

          "& .fc-button": {
            backgroundColor: theme.light.colors.main,
            color: theme.light.colors.white,
            border: "none",
            fontWeight: "bold",
            textTransform: "capitalize",
          },
          "& .fc-button:hover": {
            backgroundColor: theme.light.colors.darkBlue,
          },
        }}
      >
        <FullCalendar
          plugins={[dayGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          events={events}
          dateClick={handleDateClick}
          height="auto"
          headerToolbar={{
            left: "prev,next today",
            center: "title",
            right: "dayGridMonth,dayGridWeek,dayGridDay",
          }}
          titleFormat={{ year: "numeric", month: "long" }}
        />
      </Box>

      {/* Modal thêm kỳ nghỉ */}
      <Dialog open={openModal} onClose={() => setOpenModal(false)}>
        <DialogTitle>Thêm kỳ nghỉ</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 1 }}>
            Ngày: <strong>{selectedDate}</strong>
          </Typography>
          <TextField
            autoFocus
            label="Tên kỳ nghỉ"
            fullWidth
            variant="outlined"
            value={holidayTitle}
            onChange={(e) => setHolidayTitle(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenModal(false)}>Huỷ</Button>
          <Button
            onClick={handleAddHoliday}
            variant="contained"
            color="primary"
          >
            Thêm
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

// data-tmpl/data.ts
export const attendanceData = [
  { day: "Thứ 2", present: 45, absent: 5, late: 3, total: 50 },
  { day: "Thứ 3", present: 48, absent: 2, late: 2, total: 50 },
  { day: "Thứ 4", present: 42, absent: 6, late: 4, total: 50 },
  { day: "Thứ 5", present: 47, absent: 1, late: 5, total: 50 },
  { day: "Thứ 6", present: 46, absent: 3, late: 3, total: 50 },
  { day: "Thứ 7", present: 44, absent: 4, late: 2, total: 50 },
  { day: "Chủ nhật", present: 40, absent: 8, late: 2, total: 50 },
];

export const barConfig = [
  {
    dataKey: "present",
    fill: "#4CAF50",
    name: "Có mặt",
  },
  {
    dataKey: "late",
    fill: "#FF9800",
    name: "Đi muộn",
  },
  {
    dataKey: "absent",
    fill: "#F44336",
    name: "Vắng mặt",
  },
];
export const days = [
  { date: "T2 15/07/2025", isToday: true, employees: ["a.jpg"] },
  { date: "T3 16/07/2025", employees: ["a.jpg", "b.jpg", "c.jpg"] },
  { date: "T4 17/07/2025", employees: ["a.jpg"] },
  { date: "T5 18/07/2025", employees: ["a.jpg", "M"] },
  { date: "T6 19/07/2025", employees: ["b.jpg"] },
  { date: "T7 20/07/2025", employees: ["c.jpg", "d.jpg"] },
];

// Hàm tách các ngày giữa start và end thành từng event 1 ngày
const expandMultiDayEvents = (events) => {
  const expanded = [];
  events.forEach((event) => {
    const start = new Date(event.start);
    const end = event.end ? new Date(event.end) : start;

    // Lặp từ start đến end, tạo event riêng cho mỗi ngày
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      expanded.push({
        title: event.title,
        start: d.toISOString().split("T")[0],
        allDay: true,
      });
    }
  });
  return expanded;
};

const baseEvents = [
  { title: "National Day", start: "2025-09-01", end: "2025-09-02" },
  { title: "New Year Holiday", start: "2025-01-01" },
  { title: "Company Trip", start: "2025-10-07", end: "2025-10-09" },
  { title: "Mid-Autumn Festival", start: "2025-09-15" },
];

export const holidayEvents = expandMultiDayEvents(baseEvents);

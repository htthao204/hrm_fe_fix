// src/pages/department/data-tmpl/data.ts
export const columns = [
  { id: "code", label: "Mã phòng ban", minWidth: 80 },
  { id: "name", label: "Tên phòng ban", minWidth: 180 },
  { id: "managerName", label: "Trưởng phòng", minWidth: 180 },
  { id: "employeeCount", label: "Số nhân viên", minWidth: 120 },
  { id: "statusText", label: "Trạng thái", minWidth: 120 },
  {
    id: "actions",
    label: "Thao tác",
    minWidth: 150,
    align: "center",
    sortable: false,
  },
];

// src/pages/employee/data-tmpl/data.ts
import type { Column } from "../../../components/table-header";

export const columns: Column[] = [
  { id: "employeeId", label: "Mã NV", sortable: true, minWidth: 100 },
  { id: "fullName", label: "Họ và tên", sortable: true, minWidth: 200 },
  { id: "email", label: "Email", minWidth: 200 },
  { id: "phone", label: "SĐT", minWidth: 120 },
  { id: "department", label: "Phòng ban", sortable: true, minWidth: 150 },
  { id: "position", label: "Chức vụ", minWidth: 150 },
  { id: "hireDate", label: "Ngày vào công ty", sortable: true, minWidth: 250 },
  { id: "status", label: "Trạng thái", minWidth: 100 },
  { id: "actions", label: "Hành động", minWidth: 100 },
];

export const filterCategories = [
  { key: "fullName", label: "Họ và tên", type: "text" },
  { key: "email", label: "Email", type: "text" },
  { key: "phone", label: "Số điện thoại", type: "text" },
  {
    key: "department",
    label: "Phòng ban",
    type: "select",
    options: [
      { value: "all", label: "Tất cả phòng ban" },
      { value: "1", label: "Phòng Nhân sự" },
      { value: "2", label: "Phòng Kế toán" },
      { value: "3", label: "Phòng Kinh doanh" },
      { value: "4", label: "Phòng Marketing" },
      { value: "5", label: "Phòng IT" },
      { value: "6", label: "Phòng Hành chính" },
      { value: "7", label: "Phòng Chăm sóc khách hàng" },
    ],
  },
  {
    key: "position",
    label: "Chức vụ",
    type: "select",
    options: [
      { value: "all", label: "Tất cả chức vụ" },
      { value: "1", label: "Developer" },
      { value: "2", label: "Designer" },
      { value: "3", label: "Manager" },
      { value: "4", label: "HR" },
      { value: "5", label: "Tester" },
    ],
  },
  {
    key: "status",
    label: "Trạng thái",
    type: "select",
    options: [
      { value: "all", label: "Tất cả trạng thái" },
      { value: "active", label: "Đang làm việc" },
      { value: "inactive", label: "Ngừng làm việc" },
      { value: "suspended", label: "Tạm ngừng" },
    ],
  },
  { key: "hireDateFrom", label: "Ngày vào từ", type: "date" },
  { key: "hireDateTo", label: "Ngày vào đến", type: "date" },
];

export const departmentList = [
  { id: 1, name: "Phòng Nhân sự" },
  { id: 2, name: "Phòng Kế toán" },
  { id: 3, name: "Phòng Kinh doanh" },
  { id: 4, name: "Phòng Marketing" },
  { id: 5, name: "Phòng IT" },
  { id: 6, name: "Phòng Hành chính" },
  { id: 7, name: "Phòng Chăm sóc khách hàng" },
];

// Thêm danh sách chức vụ
export const positionList = [
  { id: 1, name: "Developer" },
  { id: 2, name: "Designer" },
  { id: 3, name: "Manager" },
  { id: 4, name: "HR" },
  { id: 5, name: "Tester" },
  { id: 6, name: "Team Lead" },
  { id: 7, name: "Senior Developer" },
];

// Thêm danh sách trạng thái làm việc
export const statusList = [
  { id: "active", name: "Đang làm việc" },
  { id: "inactive", name: "Ngừng làm việc" },
  { id: "suspended", name: "Tạm ngừng" },
  { id: "terminated", name: "Đã nghỉ việc" },
];

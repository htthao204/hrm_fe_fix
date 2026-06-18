// // src/app/pages/approval/components/ApprovalTable.tsx
// import { useMemo, useState } from "react";
// import {
//   Box,
//   Chip,
//   IconButton,
//   Tooltip,
//   Typography,
//   Checkbox,
// } from "@mui/material";
// import { Visibility, Check, Close, Schedule } from "@mui/icons-material";

// import TableComponent from "../../../../components/table";
// import EnhancedPagination from "../../../../components/EnhancedPagination";
// import type { AttendanceRecord } from "../../../../../types/attendanceTypes";
// import type { Column } from "../../../../components/table-header";
// import "./ApprovalTable.css";

// interface ApprovalTableProps {
//   data: AttendanceRecord[];
//   page: number;
//   pageSize: number;
//   total: number;
//   onApprove: (row: AttendanceRecord) => void;
//   onReject: (row: AttendanceRecord) => void;
//   onViewDetail: (row: AttendanceRecord) => void;
//   onPageChange: (page: number) => void;
//   onPageSizeChange: (size: number) => void;
//   selectedRows?: string[];
//   onSelectedRowsChange?: (rows: string[]) => void;
//   sortColumn?: string;
//   sortDirection: "asc" | "desc";
//   onSort: (columnId: string) => void;
// }

// export default function ApprovalTable({
//   data,
//   page,
//   pageSize,
//   total,
//   onApprove,
//   onReject,
//   onViewDetail,
//   onPageChange,
//   onPageSizeChange,
//   selectedRows = [],
//   onSelectedRowsChange,
//   sortColumn,
//   sortDirection,
//   onSort,
// }: ApprovalTableProps) {
//   // Thêm STT vào data
//   const dataWithSTT = useMemo(() => {
//     return data.map((item, index) => ({
//       ...item,
//       stt: (page - 1) * pageSize + index + 1,
//     }));
//   }, [data, page, pageSize]);

//   // Xử lý chọn tất cả
//   const handleSelectAll = (checked: boolean): void => {
//     if (onSelectedRowsChange) {
//       if (checked) {
//         const allIds = dataWithSTT.map((row) => row.id);
//         onSelectedRowsChange(allIds);
//       } else {
//         onSelectedRowsChange([]);
//       }
//     }
//   };

//   // Xử lý chọn một hàng
//   const handleSelectRow = (id: string, checked: boolean): void => {
//     if (onSelectedRowsChange) {
//       if (checked) {
//         onSelectedRowsChange([...selectedRows, id]);
//       } else {
//         onSelectedRowsChange(selectedRows.filter((rowId) => rowId !== id));
//       }
//     }
//   };

//   // Kiểm tra xem tất cả có được chọn không
//   const isAllSelected =
//     dataWithSTT.length > 0 && selectedRows.length === dataWithSTT.length;

//   // Kiểm tra xem một hàng có được chọn không
//   const isRowSelected = (id: string): boolean => {
//     return selectedRows.includes(id);
//   };

//   // 🟪 CẬP NHẬT: Xử lý thay đổi trang và kích thước trang với EnhancedPagination
//   const handleEnhancedPageChange = (newPage: number, newPageSize?: number) => {
//     onPageChange(newPage);
//     if (newPageSize && newPageSize !== pageSize) {
//       onPageSizeChange(newPageSize);
//     }
//   };

//   // 🟪 CẬP NHẬT: Xử lý thay đổi kích thước trang
//   const handleShowSizeChange = (current: number, size: number) => {
//     onPageSizeChange(size);
//   };

//   const enhancedColumns = useMemo(() => {
//     const selectionColumn = {
//       id: "selection",
//       label: (
//         <Checkbox
//           checked={isAllSelected}
//           indeterminate={!isAllSelected && selectedRows.length > 0}
//           onChange={(e) => handleSelectAll(e.target.checked)}
//           color="primary"
//           disabled={!onSelectedRowsChange}
//         />
//       ),
//       minWidth: 60,
//       align: "center" as const,
//       sortable: false,
//       render: (_: any, row: AttendanceRecord) => (
//         <Checkbox
//           checked={isRowSelected(row.id)}
//           onChange={(e) => handleSelectRow(row.id, e.target.checked)}
//           color="primary"
//           onClick={(e) => e.stopPropagation()}
//           disabled={!onSelectedRowsChange}
//         />
//       ),
//     };

//     const sttColumn = {
//       id: "stt",
//       label: "STT",
//       minWidth: 60,
//       align: "center" as const,
//       sortable: true,
//       render: (value: number) => (
//         <Typography variant="body2" color="text.secondary">
//           {value}
//         </Typography>
//       ),
//     };

//     const actionColumn = {
//       id: "actions",
//       label: "Thao tác",
//       minWidth: 150,
//       align: "center" as const,
//       render: (value: any, row: AttendanceRecord) => (
//         <Box sx={{ display: "flex", gap: 1, justifyContent: "center" }}>
//           {/* Icon Xem chi tiết */}
//           <Tooltip title="Xem chi tiết">
//             <IconButton
//               size="small"
//               color="info"
//               onClick={(e) => {
//                 e.stopPropagation();
//                 onViewDetail(row);
//               }}
//               sx={{
//                 "&:hover": {
//                   backgroundColor: "rgba(59, 130, 246, 0.2)",
//                 },
//               }}
//             >
//               <Visibility fontSize="small" />
//             </IconButton>
//           </Tooltip>

//           {row.status === "pending" && (
//             <>
//               {/* Icon Phê duyệt */}
//               <Tooltip title="Phê duyệt">
//                 <IconButton
//                   size="small"
//                   color="success"
//                   onClick={(e) => {
//                     e.stopPropagation();
//                     onApprove(row);
//                   }}
//                   sx={{
//                     "&:hover": {
//                       backgroundColor: "rgba(34, 197, 94, 0.2)",
//                     },
//                   }}
//                 >
//                   <Check fontSize="small" />
//                 </IconButton>
//               </Tooltip>

//               {/* Icon Từ chối */}
//               <Tooltip title="Từ chối">
//                 <IconButton
//                   size="small"
//                   color="error"
//                   onClick={(e) => {
//                     e.stopPropagation();
//                     onReject(row);
//                   }}
//                   sx={{
//                     "&:hover": {
//                       backgroundColor: "rgba(239, 68, 68, 0.2)",
//                     },
//                   }}
//                 >
//                   <Close fontSize="small" />
//                 </IconButton>
//               </Tooltip>
//             </>
//           )}
//         </Box>
//       ),
//     };

//     // Các columns cơ bản
//     const baseColumns: Column[] = [
//       {
//         id: "employeeCode",
//         label: "Mã NV",
//         minWidth: 100,
//         sortable: true,
//       },
//       {
//         id: "employeeName",
//         label: "Tên nhân viên",
//         minWidth: 150,
//         sortable: true,
//       },
//       {
//         id: "workDate",
//         label: "Ngày làm việc",
//         minWidth: 120,
//         sortable: true,
//         render: (value: string) => new Date(value).toLocaleDateString("vi-VN"),
//       },
//       {
//         id: "checkIn",
//         label: "Giờ vào",
//         minWidth: 100,
//         sortable: true,
//         render: (value: string) => value || "—",
//       },
//       {
//         id: "totalHours",
//         label: "Tổng giờ",
//         minWidth: 100,
//         sortable: true,
//         render: (value: number) => `${value}h`,
//       },
//       {
//         id: "overtimeHours",
//         label: "OT",
//         minWidth: 80,
//         sortable: true,
//         render: (value: number) => (value > 0 ? `${value}h` : "—"),
//       },
//       {
//         id: "approvalType",
//         label: "Loại yêu cầu",
//         minWidth: 120,
//         sortable: true,
//         render: (value: string) => {
//           let typeText = "";
//           let color: "primary" | "warning" | "info" | "default" = "default";

//           switch (value) {
//             case "regular":
//               typeText = "Điều chỉnh";
//               color = "primary";
//               break;
//             case "overtime":
//               typeText = "Làm thêm";
//               color = "warning";
//               break;
//             case "adjustment":
//               typeText = "Điều chỉnh";
//               color = "info";
//               break;
//             default:
//               typeText = value;
//               color = "default";
//           }

//           return (
//             <Chip
//               label={typeText}
//               size="small"
//               color={color}
//               variant="outlined"
//             />
//           );
//         },
//       },
//       {
//         id: "status",
//         label: "Trạng thái",
//         minWidth: 130,
//         sortable: true,
//         render: (value: string) => {
//           let color: "warning" | "success" | "error" | "default" = "default";
//           let statusText = "";

//           switch (value) {
//             case "pending":
//               color = "warning";
//               statusText = "Chờ duyệt";
//               break;
//             case "approved":
//               color = "success";
//               statusText = "Đã duyệt";
//               break;
//             case "rejected":
//               color = "error";
//               statusText = "Từ chối";
//               break;
//             default:
//               color = "default";
//               statusText = "Chờ duyệt";
//           }

//           return <Chip label={statusText} size="small" color={color} />;
//         },
//       },
//       {
//         id: "requestDate",
//         label: "Ngày yêu cầu",
//         minWidth: 120,
//         sortable: true,
//         render: (value: string) => new Date(value).toLocaleDateString("vi-VN"),
//       },
//       {
//         id: "comments",
//         label: "Lý do",
//         minWidth: 200,
//         render: (value: string) => (
//           <Typography
//             variant="body2"
//             sx={{
//               display: "-webkit-box",
//               WebkitLineClamp: 2,
//               WebkitBoxOrient: "vertical",
//               overflow: "hidden",
//               textOverflow: "ellipsis",
//               lineHeight: 1.4,
//             }}
//           >
//             {value || "—"}
//           </Typography>
//         ),
//       },
//     ];

//     return [selectionColumn, sttColumn, ...baseColumns, actionColumn];
//   }, [
//     isAllSelected,
//     selectedRows.length,
//     onSelectedRowsChange,
//     onViewDetail,
//     onApprove,
//     onReject,
//   ]);

//   // Hiển thị trạng thái empty khi không có dữ liệu
//   if (data.length === 0) {
//     return (
//       <Box className="approval-table-wrapper">
//         <Box
//           sx={{
//             textAlign: "center",
//             py: 8,
//             color: "text.secondary",
//           }}
//         >
//           <Schedule sx={{ fontSize: 64, mb: 2, opacity: 0.5 }} />
//           <Typography variant="h6" gutterBottom>
//             Không có dữ liệu phê duyệt
//           </Typography>
//           <Typography variant="body2">
//             Không tìm thấy yêu cầu chấm công nào cần phê duyệt
//           </Typography>
//         </Box>
//       </Box>
//     );
//   }

//   return (
//     <Box className="approval-table-wrapper">
//       {/* Table Header */}
//       <Box
//         sx={{
//           justifyContent: "space-between",
//           alignItems: "center",
//           backgroundColor: "background.paper",
//           borderRadius: 1,
//           border: "1px solid",
//           borderColor: "divider",
//         }}
//       >
//         <TableComponent
//           columns={enhancedColumns}
//           data={dataWithSTT}
//           sortColumn={sortColumn}
//           sortDirection={sortDirection}
//           onSort={onSort}
//           onRowClick={onViewDetail}
//           style={{ minWidth: "1200px" }}
//           emptyMessage="Không có dữ liệu phê duyệt"
//         />
//       </Box>

//       <Box
//         sx={{
//           display: "flex",

//           justifyContent: "flex-end",
//           pr: 2,
//           borderColor: "divider",
//         }}
//       >
//         <EnhancedPagination
//           current={page}
//           pageSize={pageSize}
//           total={total}
//           onPageChange={handleEnhancedPageChange}
//           onShowSizeChange={handleShowSizeChange}
//           theme="default"
//         />
//       </Box>
//     </Box>
//   );
// }

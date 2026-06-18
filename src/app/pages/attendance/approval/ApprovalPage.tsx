// import { useEffect, useState } from "react";
// import { Box, Button } from "@mui/material";
// import { Check, Close, Download, Upload } from "@mui/icons-material";

// import "./ApprovalPage.css";
// import type { AttendanceRecord } from "../../../../types/attendanceTypes";
// import { approvalApi } from "../services/approvalApi";
// import ApprovalToolbar from "./components/ApprovalToolbar";
// import ApprovalSearchFilter from "./components/ApprovalSearchFilter";
// import ApprovalTable from "./components/ApprovalTable";
// import ApprovalGridView from "./components/ApprovalGridView";

// interface SearchFilters {
//   employeeName: string;
//   department: string;
//   status: string;
//   dateRange: string;
//   shift: string;
// }

// export default function ApprovalPage() {
//   const [data, setData] = useState<AttendanceRecord[]>([]);
//   const [total, setTotal] = useState<number>(0);
//   const [view, setView] = useState<"list" | "module">("list");
//   const [selectedRecord, setSelectedRecord] = useState<AttendanceRecord | null>(
//     null
//   );
//   const [page, setPage] = useState<number>(1);
//   const [pageSize, setPageSize] = useState<number>(10);
//   const [searchFilters, setSearchFilters] = useState<SearchFilters>({
//     employeeName: "",
//     department: "",
//     status: "",
//     dateRange: "",
//     shift: "",
//   });
//   const [searchLoading, setSearchLoading] = useState<boolean>(false);

//   const statuses = ["Chờ phê duyệt", "Đã phê duyệt", "Từ chối"];
//   const departments = ["Kinh doanh", "Kỹ thuật", "Nhân sự", "Kế toán"];
//   const shifts = ["Ca sáng", "Ca chiều", "Ca tối", "Ca đêm"];

//   const fetchRecords = async (
//     filters: Partial<SearchFilters> = {}
//   ): Promise<void> => {
//     try {
//       const res = await approvalApi.getAllPaging(page, pageSize);

//       if (res.data.success) {
//         const { data: records, totalItems } = res.data;
//         console.log("attendance records fetched:", records);

//         let filteredData = records;

//         if (filters.employeeName) {
//           filteredData = filteredData.filter((record: AttendanceRecord) =>
//             record.employeeName
//               .toLowerCase()
//               .includes(filters.employeeName!.toLowerCase())
//           );
//         }

//         if (filters.department) {
//           filteredData = filteredData.filter(
//             (record: AttendanceRecord) =>
//               record.department === filters.department
//           );
//         }

//         if (filters.status) {
//           filteredData = filteredData.filter(
//             (record: AttendanceRecord) => record.status === filters.status
//           );
//         }

//         if (filters.shift) {
//           filteredData = filteredData.filter(
//             (record: AttendanceRecord) => record.shiftName === filters.shift
//           );
//         }

//         if (filters.dateRange) {
//           filteredData = filteredData.filter((record: AttendanceRecord) => {
//             const recordDate = new Date(record.workDate);
//             return isDateInRange(recordDate, filters.dateRange!);
//           });
//         }

//         setData(filteredData);
//         setTotal(totalItems);
//       } else {
//         console.error("Lỗi từ server:", res.data.message);
//         setData([]);
//         setTotal(0);
//       }
//     } catch (error) {
//       console.error("Lỗi tải danh sách chấm công:", error);
//       setData([]);
//       setTotal(0);
//     }
//   };

//   const isDateInRange = (date: Date, range: string): boolean => {
//     const today = new Date();
//     const startDate = new Date(date);

//     switch (range) {
//       case "Hôm nay":
//         return startDate.toDateString() === today.toDateString();
//       case "Tuần này":
//         const startOfWeek = new Date(today);
//         startOfWeek.setDate(today.getDate() - today.getDay());
//         const endOfWeek = new Date(today);
//         endOfWeek.setDate(today.getDate() + (6 - today.getDay()));
//         return startDate >= startOfWeek && startDate <= endOfWeek;
//       case "Tháng này":
//         return (
//           startDate.getMonth() === today.getMonth() &&
//           startDate.getFullYear() === today.getFullYear()
//         );
//       default:
//         return true;
//     }
//   };

//   useEffect(() => {
//     fetchRecords(searchFilters);
//   }, [page, pageSize]);

//   const handleSearch = async (): Promise<void> => {
//     setSearchLoading(true);
//     setPage(1);
//     await fetchRecords(searchFilters);
//     setSearchLoading(false);
//   };

//   const handleFilterChange = (newFilters: Record<string, any>): void => {
//     setSearchFilters(newFilters as SearchFilters);
//   };

//   const handleApprove = async (record: AttendanceRecord): Promise<void> => {
//     if (
//       window.confirm(
//         `Bạn có chắc muốn phê duyệt bản ghi chấm công của "${record.employeeName}"?`
//       )
//     ) {
//       try {
//         await approvalApi.approve(record.id);
//         alert("Phê duyệt thành công!");
//         fetchRecords(searchFilters);
//       } catch (error) {
//         console.error("Lỗi khi phê duyệt:", error);
//         alert("Không thể phê duyệt. Vui lòng thử lại!");
//       }
//     }
//   };

//   const handleReject = async (record: AttendanceRecord): Promise<void> => {
//     const reason = window.prompt(
//       `Nhập lý do từ chối bản ghi chấm công của "${record.employeeName}":`
//     );
//     if (reason !== null) {
//       try {
//         await approvalApi.reject(record.id, reason);
//         alert("Từ chối thành công!");
//         fetchRecords(searchFilters);
//       } catch (error) {
//         console.error("Lỗi khi từ chối:", error);
//         alert("Không thể từ chối. Vui lòng thử lại!");
//       }
//     }
//   };

//   const handleViewDetail = (record: AttendanceRecord): void => {
//     setSelectedRecord(record);
//     // Mở modal xem chi tiết (có thể thêm sau)
//     console.log("Xem chi tiết:", record);
//   };

//   const handleBulkApprove = async (): Promise<void> => {
//     const selectedRecords = data.filter(
//       (record) => record.status === "Chờ phê duyệt"
//     );
//     if (selectedRecords.length === 0) {
//       alert("Không có bản ghi nào đang chờ phê duyệt!");
//       return;
//     }

//     if (
//       window.confirm(
//         `Bạn có chắc muốn phê duyệt ${selectedRecords.length} bản ghi?`
//       )
//     ) {
//       try {
//         await approvalApi.bulkApprove(
//           selectedRecords.map((record) => record.id)
//         );
//         alert(`Phê duyệt thành công ${selectedRecords.length} bản ghi!`);
//         fetchRecords(searchFilters);
//       } catch (error) {
//         console.error("Lỗi khi phê duyệt hàng loạt:", error);
//         alert("Không thể phê duyệt. Vui lòng thử lại!");
//       }
//     }
//   };

//   const handlePageChange = (newPage: number): void => {
//     setPage(newPage);
//   };

//   const handlePageSizeChange = (newSize: number): void => {
//     setPageSize(newSize);
//     setPage(1);
//   };

//   // Toolbar actions
//   const toolbarActions: React.ReactNode = (
//     <>
//       <Button variant="outlined" startIcon={<Upload />} size="medium">
//         Nhập file
//       </Button>
//       <Button variant="outlined" startIcon={<Download />} size="medium">
//         Xuất file
//       </Button>
//       <Button
//         variant="contained"
//         startIcon={<Check />}
//         size="medium"
//         onClick={handleBulkApprove}
//         sx={{
//           backgroundColor: "#2e7d32",
//           "&:hover": { backgroundColor: "#1b5e20" },
//         }}
//       >
//         Phê duyệt hàng loạt
//       </Button>
//     </>
//   );

//   return (
//     <Box className="approval-container">
//       {/* Toolbar */}
//       <ApprovalToolbar
//         actions={toolbarActions}
//         view={view}
//         onViewChange={setView}
//       />

//       {/* Search Filter */}
//       <ApprovalSearchFilter
//         filters={searchFilters}
//         onFilterChange={handleFilterChange}
//         onSearch={handleSearch}
//         loading={searchLoading}
//         statuses={statuses}
//         departments={departments}
//         shifts={shifts}
//       />

//       {/* Main Content */}
//       <Box className="approval-main">
//         <Box className="approval-layout">
//           {/* Table view */}
//           {view === "list" && (
//             <ApprovalTable
//               data={data}
//               page={page}
//               pageSize={pageSize}
//               total={total}
//               onApprove={handleApprove}
//               onReject={handleReject}
//               onViewDetail={handleViewDetail}
//               onPageChange={handlePageChange}
//               onPageSizeChange={handlePageSizeChange}
//             />
//           )}

//           {/* Card view */}
//           {view === "module" && (
//             <ApprovalGridView
//               data={data}
//               page={page}
//               pageSize={pageSize}
//               total={total}
//               onApprove={handleApprove}
//               onReject={handleReject}
//               onViewDetail={handleViewDetail}
//               onPageChange={handlePageChange}
//               onPageSizeChange={handlePageSizeChange}
//             />
//           )}
//         </Box>
//       </Box>
//     </Box>
//   );
// }

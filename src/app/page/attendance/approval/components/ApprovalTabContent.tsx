// // src/app/pages/approval/components/AttendanceTabContent.tsx
// import { useState, useEffect } from "react";
// import { Box, Alert, CircularProgress } from "@mui/material";
// import { attendanceApprovalApi } from "../../../../../api/approvalApi";
// import ApprovalTable from "./ApprovalTable";
// import ApprovalSearchFilter from "./ApprovalSearchFilter";
// import type { AttendanceRecord } from "../../../../../types/attendanceTypes";

// interface ApprovalTabContentProps {
//   searchFilters: any;
//   onFilterChange: (filters: any) => void;
//   selectedRows: string[];
//   onSelectedRowsChange: (rows: string[]) => void;
//   onViewDetail: (record: any) => void;
//   onApprove: (record: any) => void;
//   onReject: (record: any) => void;
//   showAlert: (type: "success" | "error", message: string) => void;
// }

// interface ApiAttendanceLog {
//   id: number;
//   employeeId: number;
//   logTime: string;
//   action: "CHECKIN" | "CHECKOUT";
//   source: string;
//   status: string;
//   location: string;
//   deviceId: string | null;
//   notes: string | null;
//   createdAt: string;
//   logEmployee: {
//     id: number;
//     fullName: string;
//     employeeCode: string;
//     department_id: number;
//     position_id: number;
//     department: null;
//     position: {
//       id: number;
//       positionName: string;
//     };
//   };
// }

// export default function AttendanceTabContent({
//   searchFilters,
//   onFilterChange,
//   selectedRows,
//   onSelectedRowsChange,
//   onViewDetail,
//   onApprove,
//   onReject,
//   showAlert,
// }: ApprovalTabContentProps) {
//   const [attendanceData, setAttendanceData] = useState<AttendanceRecord[]>([]);
//   const [total, setTotal] = useState<number>(0);
//   const [page, setPage] = useState<number>(1);
//   const [pageSize, setPageSize] = useState<number>(10);
//   const [loading, setLoading] = useState<boolean>(false);
//   const [searchLoading, setSearchLoading] = useState<boolean>(false);

//   // Hàm map dữ liệu từ API attendance logs
//   const mapApiToAttendanceRecord = (
//     apiData: ApiAttendanceLog
//   ): AttendanceRecord => {
//     // Tính toán check-in/check-out từ các bản ghi
//     // Trong thực tế, bạn cần có logic để ghép cặp CHECKIN và CHECKOUT
//     const isCheckIn = apiData.action === "CHECKIN";

//     return {
//       id: apiData.id.toString(),
//       employeeId: apiData.employeeId.toString(),
//       employeeName: apiData.logEmployee.fullName,
//       employeeCode: apiData.logEmployee.employeeCode,
//       department: apiData.logEmployee.department?.name || "Chưa có dữ liệu",
//       workDate: new Date(apiData.logTime).toISOString().split("T")[0], // Lấy ngày
//       shiftName: "Chưa có dữ liệu", // Cần có API khác để lấy thông tin ca làm
//       checkIn: isCheckIn ? apiData.logTime : "",
//       checkOut: !isCheckIn ? apiData.logTime : "",
//       totalHours: 0, // Cần tính toán từ check-in và check-out
//       overtimeHours: 0,
//       status: apiData.status === "SUCCESS" ? "approved" : "pending",
//       approvalType: "attendance",
//       oldData: null,
//       newData: {
//         check_in: isCheckIn ? apiData.logTime : "",
//         check_out: !isCheckIn ? apiData.logTime : "",
//         location: apiData.location,
//         source: apiData.source,
//       },
//       comments: apiData.notes || "",
//       rejectionReason: apiData.status !== "SUCCESS" ? apiData.notes : undefined,
//       approvedBy: apiData.status === "SUCCESS" ? "Hệ thống tự động" : undefined,
//       approverName:
//         apiData.status === "SUCCESS" ? "Hệ thống tự động" : undefined,
//       requestDate: apiData.createdAt,
//       approvalDate:
//         apiData.status === "SUCCESS" ? apiData.createdAt : undefined,
//       createdAt: apiData.createdAt,
//       updatedAt: apiData.createdAt,
//     };
//   };

//   // Hàm ghép cặp check-in/check-out thành các bản ghi hoàn chỉnh
//   const processAttendanceLogs = (
//     logs: ApiAttendanceLog[]
//   ): AttendanceRecord[] => {
//     const groupedByDateAndEmployee: Record<string, ApiAttendanceLog[]> = {};

//     // Nhóm logs theo employee và ngày
//     logs.forEach((log) => {
//       const dateKey = `${log.employeeId}-${
//         new Date(log.logTime).toISOString().split("T")[0]
//       }`;
//       if (!groupedByDateAndEmployee[dateKey]) {
//         groupedByDateAndEmployee[dateKey] = [];
//       }
//       groupedByDateAndEmployee[dateKey].push(log);
//     });

//     // Tạo các bản ghi hoàn chỉnh từ các nhóm
//     const completeRecords: AttendanceRecord[] = [];

//     Object.values(groupedByDateAndEmployee).forEach((group) => {
//       // Sắp xếp theo thời gian
//       group.sort(
//         (a, b) => new Date(a.logTime).getTime() - new Date(b.logTime).getTime()
//       );

//       // Tìm check-in đầu tiên và check-out cuối cùng
//       const checkIns = group.filter((log) => log.action === "CHECKIN");
//       const checkOuts = group.filter((log) => log.action === "CHECKOUT");

//       if (checkIns.length > 0) {
//         const firstCheckIn = checkIns[0];
//         const lastCheckOut = checkOuts[checkOuts.length - 1] || null;

//         // Tính tổng giờ làm
//         let totalHours = 0;
//         if (lastCheckOut) {
//           const checkInTime = new Date(firstCheckIn.logTime).getTime();
//           const checkOutTime = new Date(lastCheckOut.logTime).getTime();
//           totalHours = (checkOutTime - checkInTime) / (1000 * 60 * 60);
//         }

//         const record: AttendanceRecord = {
//           id: firstCheckIn.id.toString(),
//           employeeId: firstCheckIn.employeeId.toString(),
//           employeeName: firstCheckIn.logEmployee.fullName,
//           employeeCode: firstCheckIn.logEmployee.employeeCode,
//           department:
//             firstCheckIn.logEmployee.department?.name || "Chưa có dữ liệu",
//           workDate: new Date(firstCheckIn.logTime).toISOString().split("T")[0],
//           shiftName: "Chưa có dữ liệu",
//           checkIn: firstCheckIn.logTime,
//           checkOut: lastCheckOut?.logTime || "",
//           totalHours: Math.max(0, totalHours),
//           overtimeHours: Math.max(0, totalHours - 8), // Giả sử 8 giờ là chuẩn
//           status: firstCheckIn.status === "SUCCESS" ? "approved" : "pending",
//           approvalType: "attendance",
//           oldData: null,
//           newData: {
//             check_in: firstCheckIn.logTime,
//             check_out: lastCheckOut?.logTime || "",
//             location: firstCheckIn.location,
//             source: firstCheckIn.source,
//           },
//           comments: firstCheckIn.notes || "",
//           rejectionReason: undefined,
//           approvedBy: "Hệ thống tự động",
//           approverName: "Hệ thống tự động",
//           requestDate: firstCheckIn.createdAt,
//           approvalDate: firstCheckIn.createdAt,
//           createdAt: firstCheckIn.createdAt,
//           updatedAt: firstCheckIn.createdAt,
//         };

//         completeRecords.push(record);
//       }
//     });

//     return completeRecords;
//   };

//   // Fetch data từ API logs
//   const fetchRecords = async (filters: Partial<any> = {}): Promise<void> => {
//     try {
//       setLoading(true);
//       setSearchLoading(true);

//       // Sử dụng API logs thay vì API approvals
//       // Giả sử bạn có endpoint để lấy logs
//       const response = await fetch("/api/attendance-logs", {
//         method: "GET",
//         headers: {
//           "Content-Type": "application/json",
//         },
//       });

//       const apiResponse = await response.json();

//       if (apiResponse.success) {
//         const apiLogs = apiResponse.data || [];

//         // Process logs thành các bản ghi hoàn chỉnh
//         const processedRecords = processAttendanceLogs(apiLogs);

//         // Áp dụng filters frontend
//         let filteredData = processedRecords;

//         if (filters.employeeName) {
//           filteredData = filteredData.filter((record: any) =>
//             record.employeeName
//               .toLowerCase()
//               .includes(filters.employeeName!.toLowerCase())
//           );
//         }

//         if (filters.department && filters.department !== "Chưa có dữ liệu") {
//           filteredData = filteredData.filter(
//             (record: any) => record.department === filters.department
//           );
//         }

//         if (filters.dateRange) {
//           filteredData = filteredData.filter((record: any) => {
//             const recordDate = new Date(record.workDate);
//             return isDateInRange(recordDate, filters.dateRange!);
//           });
//         }

//         // Phân trang frontend (tạm thời)
//         const startIndex = (page - 1) * pageSize;
//         const endIndex = startIndex + pageSize;
//         const paginatedData = filteredData.slice(startIndex, endIndex);

//         setAttendanceData(paginatedData);
//         setTotal(filteredData.length);
//         onSelectedRowsChange([]);
//       } else {
//         throw new Error(apiResponse?.message || "Lỗi khi tải dữ liệu");
//       }
//     } catch (error: any) {
//       console.error("Lỗi tải dữ liệu:", error);
//       showAlert(
//         "error",
//         error.response?.data?.message || "Lỗi khi tải dữ liệu"
//       );
//       setAttendanceData([]);
//       setTotal(0);
//       onSelectedRowsChange([]);
//     } finally {
//       setLoading(false);
//       setSearchLoading(false);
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

//   const handlePageChange = (newPage: number): void => {
//     setPage(newPage);
//   };

//   const handlePageSizeChange = (newSize: number): void => {
//     setPageSize(newSize);
//     setPage(1);
//   };

//   const handleSearch = async (): Promise<void> => {
//     setPage(1);
//     await fetchRecords(searchFilters);
//   };

//   return (
//     <Box>
//       <ApprovalSearchFilter
//         filters={searchFilters}
//         onFilterChange={onFilterChange}
//         onSearch={handleSearch}
//         loading={searchLoading}
//       />

//       {loading && (
//         <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
//           <CircularProgress />
//         </Box>
//       )}

//       {!loading && attendanceData.length === 0 && (
//         <Alert severity="info" sx={{ mt: 2 }}>
//           Không có dữ liệu chấm công nào được tìm thấy.
//         </Alert>
//       )}

//       {!loading && attendanceData.length > 0 && (
//         <ApprovalTable
//           data={attendanceData}
//           page={page}
//           pageSize={pageSize}
//           total={total}
//           onApprove={onApprove}
//           onReject={onReject}
//           onViewDetail={onViewDetail}
//           onPageChange={handlePageChange}
//           onPageSizeChange={handlePageSizeChange}
//           selectedRows={selectedRows}
//           onSelectedRowsChange={onSelectedRowsChange}
//         />
//       )}
//     </Box>
//   );
// }

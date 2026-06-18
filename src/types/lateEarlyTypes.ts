// // 🟪 Loại bản ghi đi muộn/về sớm
// export interface LateEarlyRecord {
//   id: number;
//   name: string; // Tên quy định
//   ruleType: "late" | "early" | "both"; // Loại quy định
//   applicableTo: "all" | "department" | "position" | "individual"; // Áp dụng cho
//   departmentId: number | null; // ID phòng ban (nếu áp dụng cho phòng ban)
//   positionId: number | null; // ID chức vụ (nếu áp dụng cho chức vụ)
//   employeeId: number | null; // ID nhân viên (nếu áp dụng cá nhân)
//   gracePeriod: number; // Thời gian miễn phí (phút)
//   deductionType: "salary" | "warning" | "leave" | "none"; // Hình thức xử phạt
//   deductionAmount: string | null; // Số tiền phạt (nếu deductionType = 'salary')
//   maxOccurrences: number; // Số lần vi phạm tối đa
//   periodType: "month" | "week" | "day"; // Chu kỳ áp dụng
//   isActive: boolean; // Trạng thái kích hoạt
//   description: string; // Mô tả quy định
//   effectiveFrom: string; // Ngày có hiệu lực
//   effectiveTo: string | null; // Ngày hết hiệu lực
//   createdBy: number; // Người tạo
//   updatedBy: number; // Người cập nhật
//   createdAt: string; // Ngày tạo
//   updatedAt: string; // Ngày cập nhật

//   // Các field mapping từ database (nếu có)
//   department_id?: number | null;
//   position_id?: number | null;
//   employee_id?: number | null;
//   created_by?: number;
//   updated_by?: number;
// }

// // 🟪 Type cho dữ liệu phân trang
// export interface LateEarlyResponse {
//   success: boolean;
//   statusCode: number;
//   errorCode: number | null;
//   errorMessage: string | null;
//   data: {
//     data: LateEarlyRecord[];
//     totalItems: number;
//     totalPages: number;
//     currentPage: number;
//   };
// }

// // 🟪 Type cho filter
// export interface LateEarlyFilter {
//   page?: number;
//   pageSize?: number;
//   employeeName?: string;
//   department?: string;
//   type?: string;
//   status?: string;
//   dateRange?: string;
//   ruleType?: "late" | "early" | "both";
//   applicableTo?: "all" | "department" | "position" | "individual";
//   isActive?: boolean;
// }

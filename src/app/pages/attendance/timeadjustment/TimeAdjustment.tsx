import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
} from "@mui/material";
import { Add, Download, Upload, AccessTime } from "@mui/icons-material";
import TimeAdjustmentSearchFilter from "./components/TimeAdjustmentSearchFilter";
import TimeAdjustmentToolbar from "./components/TimeAdjustmentToolbar";
import TableComponent from "../../../components/table";
import { columns } from "./data-tmpl/data";
import PaginationComponent from "../../../components/pagination";
import "./TimeAdjustmentPage.css";
// Define types
interface TimeAdjustment {
  id: string;
  employeeCode: string;
  employeeName: string;
  department: string;
  date: string;
  checkInTime?: string;
  checkOutTime?: string;
  adjustmentType: "CHECK_IN" | "CHECK_OUT" | "BOTH";
  reason: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdDate: string;
  approvedBy?: string;
  approvedDate?: string;
  [key: string]: any;
}

interface SearchFilters {
  employeeName: string;
  department: string;
  dateFrom: string;
  dateTo: string;
  status: string;
  adjustmentType: string;
}

interface TimeAdjustmentApiResponse {
  data: TimeAdjustment[];
  totalItems: number;
}

export default function TimeAdjustmentPage() {
  const [data, setData] = useState<TimeAdjustment[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [view, setView] = useState<"list" | "module">("list");
  const [openAdd, setOpenAdd] = useState<boolean>(false);
  const [openUpdate, setOpenUpdate] = useState<boolean>(false);
  const [selectedRequest, setSelectedRequest] = useState<TimeAdjustment | null>(
    null
  );
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [searchFilters, setSearchFilters] = useState<SearchFilters>({
    employeeName: "",
    department: "",
    dateFrom: "",
    dateTo: "",
    status: "",
    adjustmentType: "",
  });
  const [searchLoading, setSearchLoading] = useState<boolean>(false);

  const departments: string[] = [
    "Phòng Nhân sự",
    "Phòng Kỹ thuật",
    "Phòng Kinh doanh",
  ];
  const statuses: string[] = ["Chờ duyệt", "Đã duyệt", "Từ chối"];
  const adjustmentTypes: string[] = ["Check-in", "Check-out", "Cả hai"];

  const fetchTimeAdjustments = async (filters: Partial<SearchFilters> = {}) => {
    try {
      const res = await timeAdjustmentApi.getAllPaging(page, pageSize);
      const { data: requests, totalItems } =
        res.data as TimeAdjustmentApiResponse;

      // Apply client-side filtering
      let filteredData = requests;
      if (filters.employeeName) {
        filteredData = filteredData.filter((req: TimeAdjustment) =>
          req.employeeName
            .toLowerCase()
            .includes(filters.employeeName!.toLowerCase())
        );
      }
      if (filters.department) {
        filteredData = filteredData.filter(
          (req: TimeAdjustment) => req.department === filters.department
        );
      }
      if (filters.status) {
        filteredData = filteredData.filter((req: TimeAdjustment) => {
          const statusMap: Record<string, string> = {
            "Chờ duyệt": "PENDING",
            "Đã duyệt": "APPROVED",
            "Từ chối": "REJECTED",
          };
          return req.status === statusMap[filters.status!];
        });
      }
      if (filters.adjustmentType) {
        filteredData = filteredData.filter((req: TimeAdjustment) => {
          const typeMap: Record<string, string> = {
            "Check-in": "CHECK_IN",
            "Check-out": "CHECK_OUT",
            "Cả hai": "BOTH",
          };
          return req.adjustmentType === typeMap[filters.adjustmentType!];
        });
      }

      setData(filteredData);
      setTotal(filteredData.length);
    } catch (error) {
      console.error("Lỗi tải danh sách đơn điều chỉnh:", error);
      setData([]);
      setTotal(0);
    }
  };

  useEffect(() => {
    fetchTimeAdjustments(searchFilters);
  }, [page, pageSize]);

  const handleSearch = async (): Promise<void> => {
    setSearchLoading(true);
    setPage(1);
    await fetchTimeAdjustments(searchFilters);
    setSearchLoading(false);
  };

  const handleFilterChange = (newFilters: Record<string, any>): void => {
    setSearchFilters(newFilters as SearchFilters);
  };

  // Sắp xếp
  const sortedData = useMemo((): TimeAdjustment[] => {
    let list = [...data];
    if (sortColumn) {
      list.sort((a: TimeAdjustment, b: TimeAdjustment) => {
        const isAsc = sortDirection === "asc";
        const aValue = a[sortColumn];
        const bValue = b[sortColumn];

        if (aValue < bValue) return isAsc ? -1 : 1;
        if (aValue > bValue) return isAsc ? 1 : -1;
        return 0;
      });
    }
    return list;
  }, [data, sortColumn, sortDirection]);

  const handleSort = (columnId: string): void => {
    if (sortColumn === columnId) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(columnId);
      setSortDirection("asc");
    }
  };

  const handleEdit = (row: TimeAdjustment): void => {
    setSelectedRequest(row);
    setOpenUpdate(true);
  };

  const handleDelete = async (row: TimeAdjustment): Promise<void> => {
    if (
      window.confirm(
        `Bạn có chắc muốn xóa đơn điều chỉnh của "${row.employeeName}"?`
      )
    ) {
      try {
        await timeAdjustmentApi.delete(row.id);
        alert("Xóa thành công!");
        fetchTimeAdjustments(searchFilters);
      } catch (error) {
        console.error("Lỗi khi xoá đơn điều chỉnh:", error);
        alert("Không thể xoá đơn điều chỉnh. Vui lòng thử lại!");
      }
    }
  };

  const handleApprove = async (row: TimeAdjustment): Promise<void> => {
    if (
      window.confirm(
        `Bạn có chắc muốn duyệt đơn điều chỉnh của "${row.employeeName}"?`
      )
    ) {
      try {
        await timeAdjustmentApi.approve(row.id);
        alert("Duyệt thành công!");
        fetchTimeAdjustments(searchFilters);
      } catch (error) {
        console.error("Lỗi khi duyệt đơn:", error);
        alert("Không thể duyệt đơn. Vui lòng thử lại!");
      }
    }
  };

  const handleReject = async (row: TimeAdjustment): Promise<void> => {
    if (
      window.confirm(
        `Bạn có chắc muốn từ chối đơn điều chỉnh của "${row.employeeName}"?`
      )
    ) {
      try {
        await timeAdjustmentApi.reject(row.id);
        alert("Từ chối thành công!");
        fetchTimeAdjustments(searchFilters);
      } catch (error) {
        console.error("Lỗi khi từ chối đơn:", error);
        alert("Không thể từ chối đơn. Vui lòng thử lại!");
      }
    }
  };

  const handlePageChange = (newPage: number): void => {
    setPage(newPage);
  };

  // Toolbar actions
  const toolbarActions: React.ReactNode = (
    <>
      <Button variant="outlined" startIcon={<Upload />} size="medium">
        Nhập file
      </Button>
      <Button variant="outlined" startIcon={<Download />} size="medium">
        Xuất file
      </Button>
      <Button
        variant="contained"
        startIcon={<Add />}
        size="medium"
        onClick={() => setOpenAdd(true)}
      >
        Tạo đơn điều chỉnh
      </Button>
    </>
  );

  // Render status badge
  const renderStatusBadge = (status: string) => {
    const statusConfig = {
      PENDING: { label: "Chờ duyệt", color: "warning" as const },
      APPROVED: { label: "Đã duyệt", color: "success" as const },
      REJECTED: { label: "Từ chối", color: "error" as const },
    };

    const config =
      statusConfig[status as keyof typeof statusConfig] || statusConfig.PENDING;

    return (
      <Chip
        label={config.label}
        color={config.color}
        size="small"
        variant="filled"
      />
    );
  };

  return (
    <Box className="time-adjustment-container">
      {/* Toolbar */}
      <TimeAdjustmentToolbar actions={toolbarActions} />

      {/* Search Filter */}
      <TimeAdjustmentSearchFilter
        filters={searchFilters}
        onFilterChange={handleFilterChange}
        onSearch={handleSearch}
        loading={searchLoading}
        departments={departments}
        statuses={statuses}
        adjustmentTypes={adjustmentTypes}
      />

      {/* Main Content */}
      <Box className="time-adjustment-main">
        <Box className="time-adjustment-layout">
          {/* Table view */}
          {view === "list" && (
            <Box className="time-adjustment-table-container">
              <TableComponent
                columns={columns}
                data={sortedData}
                sortColumn={sortColumn || undefined}
                sortDirection={sortDirection}
                onSort={handleSort}
                onEdit={handleEdit}
                onDelete={handleDelete}
                style={{ minWidth: "1200px" }}
              />
            </Box>
          )}

          {/* Card view */}
          {view === "module" && (
            <Box className="time-adjustment-grid-view">
              {sortedData.map((request: TimeAdjustment, i: number) => (
                <Card key={request.id || i} className="time-adjustment-card">
                  <CardContent className="time-adjustment-card-content">
                    <Box className="time-adjustment-info">
                      <Box className="request-header">
                        <Typography className="employee-name">
                          {request.employeeName}
                        </Typography>
                        {renderStatusBadge(request.status)}
                      </Box>

                      <Typography className="employee-code">
                        Mã NV: {request.employeeCode}
                      </Typography>

                      <Typography className="department">
                        Phòng ban: {request.department}
                      </Typography>

                      <Box className="time-details">
                        <Typography className="date">
                          Ngày:{" "}
                          {new Date(request.date).toLocaleDateString("vi-VN")}
                        </Typography>
                        {request.checkInTime && (
                          <Typography className="check-in">
                            Check-in: {request.checkInTime}
                          </Typography>
                        )}
                        {request.checkOutTime && (
                          <Typography className="check-out">
                            Check-out: {request.checkOutTime}
                          </Typography>
                        )}
                      </Box>

                      <Typography className="adjustment-type">
                        Loại điều chỉnh:{" "}
                        {request.adjustmentType === "CHECK_IN"
                          ? "Check-in"
                          : request.adjustmentType === "CHECK_OUT"
                          ? "Check-out"
                          : "Cả hai"}
                      </Typography>

                      <Typography className="reason" title={request.reason}>
                        Lý do:{" "}
                        {request.reason.length > 50
                          ? `${request.reason.substring(0, 50)}...`
                          : request.reason}
                      </Typography>

                      <Typography className="created-date">
                        Ngày tạo:{" "}
                        {new Date(request.createdDate).toLocaleDateString(
                          "vi-VN"
                        )}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              ))}
            </Box>
          )}

          <Box className="time-adjustment-pagination">
            <PaginationComponent
              page={page}
              pageSize={pageSize}
              total={total}
              onChange={handlePageChange}
            />
          </Box>
        </Box>
      </Box>

      {/* <TimeAdjustmentAddModal
        open={openAdd}
        setOpen={setOpenAdd}
        onReload={() => fetchTimeAdjustments(searchFilters)}
      />

      <TimeAdjustmentUpdateModal
        open={openUpdate}
        setOpen={setOpenUpdate}
        onReload={() => fetchTimeAdjustments(searchFilters)}
        request={selectedRequest}
      /> */}
    </Box>
  );
}

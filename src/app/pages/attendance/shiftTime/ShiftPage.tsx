import { useEffect, useState } from "react";
import { Box, Button } from "@mui/material";
import { Add, Download, Upload, Delete } from "@mui/icons-material";

import "./ShiftPage.css";
import ShiftToolbar from "./components/ShiftToolbar";
import ShiftSearchFilter from "./components/ShiftSearchFilter";
import ShiftTable from "./components/ShiftTable";
import ShiftGridView from "./components/ShiftGridView";
import ShiftCreateModal from "./components/ShiftCreateModal";
import type { WorkShift } from "../../../../types/shiftTypes";
import { shiftApi } from "../../../../api/workShiftApi";

interface SearchFilters {
  name: string;
  status: string;
  timeRange: string;
}

export default function ShiftPage() {
  const [data, setData] = useState<WorkShift[]>([]);
  const [filteredData, setFilteredData] = useState<WorkShift[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [view, setView] = useState<"list" | "module">("list");
  const [openCreate, setOpenCreate] = useState<boolean>(false);
  const [openUpdate, setOpenUpdate] = useState<boolean>(false);
  const [selectedShift, setSelectedShift] = useState<WorkShift | null>(null);
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [searchFilters, setSearchFilters] = useState<SearchFilters>({
    name: "",
    status: "all",
    timeRange: "all",
  });
  const [searchLoading, setSearchLoading] = useState<boolean>(false);
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  const statuses = ["Đang hoạt động", "Tạm ngừng"];
  const timeRanges = [
    "Sáng (6h-12h)",
    "Chiều (12h-18h)",
    "Tối (18h-24h)",
    "Đêm (0h-6h)",
  ];

  const fetchShifts = async (): Promise<void> => {
    try {
      setLoading(true);
      const res = await shiftApi.getAllPaging(page, pageSize);
      console.log("API Response:", res);

      if (res.data?.success) {
        const shifts = res.data.data || [];
        const totalItems = res.data.totalItem || 0;

        const mappedShifts = shifts.map((shift: WorkShift) => ({
          ...shift,
          breakTime: shift.breakTime || 0,
          color: shift.color || "#3b61bf",
          isActive: shift.isActive !== undefined ? shift.isActive : true,
        }));

        setData(mappedShifts);
        setTotal(totalItems);
        applyFilters(mappedShifts, searchFilters);
        setSelectedRows([]);
      } else {
        setData([]);
        setFilteredData([]);
        setTotal(0);
        setSelectedRows([]);
      }
    } catch (error) {
      console.error("Lỗi tải danh sách ca làm việc:", error);
      setData([]);
      setFilteredData([]);
      setTotal(0);
      setSelectedRows([]);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = (shifts: WorkShift[], filters: SearchFilters): void => {
    let filtered = [...shifts];

    // Lọc theo tên
    if (filters.name && filters.name.trim() !== "") {
      filtered = filtered.filter((shift: WorkShift) =>
        shift.name.toLowerCase().includes(filters.name.toLowerCase())
      );
    }

    // Lọc theo trạng thái (chỉ khi không phải "all")
    if (filters.status && filters.status !== "all") {
      filtered = filtered.filter((shift: WorkShift) =>
        filters.status === "Đang hoạt động" ? shift.isActive : !shift.isActive
      );
    }

    // Lọc theo khung giờ (chỉ khi không phải "all")
    if (filters.timeRange && filters.timeRange !== "all") {
      filtered = filtered.filter((shift: WorkShift) => {
        const startHour = new Date(`1970-01-01T${shift.startTime}`).getHours();
        return isTimeInRange(startHour, filters.timeRange);
      });
    }

    setFilteredData(filtered);
  };

  const isTimeInRange = (hour: number, range: string): boolean => {
    switch (range) {
      case "Sáng (6h-12h)":
        return hour >= 6 && hour < 12;
      case "Chiều (12h-18h)":
        return hour >= 12 && hour < 18;
      case "Tối (18h-24h)":
        return hour >= 18 && hour < 24;
      case "Đêm (0h-6h)":
        return hour >= 0 && hour < 6;
      default:
        return true;
    }
  };

  useEffect(() => {
    fetchShifts();
  }, [page, pageSize]);

  useEffect(() => {
    // Áp dụng filter mỗi khi searchFilters thay đổi
    applyFilters(data, searchFilters);
  }, [searchFilters, data]);

  const handleSearch = async (): Promise<void> => {
    setSearchLoading(true);
    setPage(1);
    applyFilters(data, searchFilters);
    setSearchLoading(false);
  };

  const handleFilterChange = (newFilters: Record<string, any>): void => {
    setSearchFilters(newFilters as SearchFilters);
  };

  const handleEdit = (row: WorkShift): void => {
    setSelectedShift(row);
    setOpenUpdate(true);
  };

  const handleDelete = async (row: WorkShift): Promise<void> => {
    if (window.confirm(`Bạn có chắc muốn xóa ca làm việc "${row.name}"?`)) {
      try {
        await shiftApi.delete(row.id);
        alert("Xóa thành công!");
        fetchShifts();
      } catch (error) {
        console.error("Lỗi khi xoá ca làm việc:", error);
        alert("Không thể xoá ca làm việc. Vui lòng thử lại!");
      }
    }
  };

  // Gọi API Export Excel
  const handleExportExcel = async (): Promise<void> => {
    try {
      const result = await shiftApi.handleExportExcel();
      if (result.success) {
        console.log(`Đã export file: ${result.fileName}`);
        alert(`Đã xuất file Excel thành công: ${result.fileName}`);
      } else {
        alert("Xuất file Excel thất bại: " + result.error);
      }
    } catch (error) {
      console.error("Lỗi khi export Excel:", error);
      alert("Lỗi khi xuất file Excel");
    }
  };

  // Gọi API Import Excel
  const handleImportExcel = async (
    event: React.ChangeEvent<HTMLInputElement>
  ): Promise<void> => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const result = await shiftApi.handleImportExcel(file);
      console.log("Import thành công:", result);
      alert("Import file Excel thành công!");
      fetchShifts();

      // Reset input file
      event.target.value = "";
    } catch (error: any) {
      console.error("Lỗi khi import Excel:", error);
      alert(
        "Import file Excel thất bại: " +
          (error.response?.data?.message || error.message)
      );
    }
  };

  // Gọi API Download Template
  const handleDownloadTemplate = async (): Promise<void> => {
    try {
      const result = await shiftApi.handleDownloadTemplate();
      if (result.success) {
        console.log(`Đã download template: ${result.fileName}`);
        alert(`Đã tải template thành công: ${result.fileName}`);
      }
    } catch (error) {
      console.error("Lỗi khi download template:", error);
      alert("Lỗi khi tải template");
    }
  };

  // Gọi API Bulk Delete
  const handleDeleteMultiple = async (): Promise<void> => {
    if (selectedRows.length === 0) {
      alert("Vui lòng chọn ít nhất một ca làm việc để xóa");
      return;
    }

    if (
      window.confirm(`Bạn có chắc muốn xóa ${selectedRows.length} ca làm việc?`)
    ) {
      try {
        // Convert string IDs to numbers
        const numericIds = selectedRows.map((id) => parseInt(id));
        await shiftApi.bulkDelete(numericIds);
        alert(`Đã xóa ${selectedRows.length} ca làm việc thành công!`);
        setSelectedRows([]);
        fetchShifts();
      } catch (error: any) {
        console.error("Lỗi khi xoá nhiều ca làm việc:", error);
        alert(
          "Không thể xoá ca làm việc: " +
            (error.response?.data?.message || error.message)
        );
      }
    }
  };

  // Gọi API Bulk Update Status (kích hoạt/hủy kích hoạt)
  const handleBulkUpdateStatus = async (activate: boolean): Promise<void> => {
    if (selectedRows.length === 0) {
      alert("Vui lòng chọn ít nhất một ca làm việc");
      return;
    }

    const action = activate ? "kích hoạt" : "hủy kích hoạt";
    if (
      window.confirm(
        `Bạn có chắc muốn ${action} ${selectedRows.length} ca làm việc?`
      )
    ) {
      try {
        const numericIds = selectedRows.map((id) => parseInt(id));
        await shiftApi.bulkUpdateStatus(numericIds, activate);
        alert(`Đã ${action} ${selectedRows.length} ca làm việc thành công!`);
        setSelectedRows([]);
        fetchShifts();
      } catch (error: any) {
        console.error(`Lỗi khi ${action} hàng loạt:`, error);
        alert(
          `Không thể ${action} ca làm việc: ${
            error.response?.data?.message || error.message
          }`
        );
      }
    }
  };

  // 🟪 CẬP NHẬT: Xử lý thay đổi trang và kích thước trang với EnhancedPagination
  const handlePageChange = (newPage: number, newPageSize?: number): void => {
    setPage(newPage);
    if (newPageSize && newPageSize !== pageSize) {
      setPageSize(newPageSize);
    }
  };

  // 🟪 CẬP NHẬT: Xử lý thay đổi page size
  const handleShowSizeChange = (current: number, size: number) => {
    setPageSize(size);
    setPage(1); // Reset về trang đầu khi thay đổi page size
  };

  const handleSelectedRowsChange = (rows: string[]): void => {
    setSelectedRows(rows);
  };

  // Toolbar actions - Đầy đủ các chức năng
  const toolbarActions: React.ReactNode = (
    <>
      {/* Import Excel */}
      <Button
        variant="outlined"
        startIcon={<Upload />}
        size="medium"
        component="label"
      >
        Nhập file
        <input
          type="file"
          hidden
          accept=".xlsx,.xls"
          onChange={handleImportExcel}
        />
      </Button>

      {/* Export Excel */}
      <Button
        variant="outlined"
        startIcon={<Download />}
        size="medium"
        onClick={handleExportExcel}
      >
        Xuất file
      </Button>

      {/* Download Template */}
      <Button
        variant="outlined"
        startIcon={<Download />}
        size="medium"
        onClick={handleDownloadTemplate}
      >
        Template
      </Button>

      {/* Bulk Actions khi có selection */}
      {selectedRows.length > 0 && (
        <>
          <Button
            variant="outlined"
            startIcon={<Delete />}
            size="medium"
            color="error"
            onClick={handleDeleteMultiple}
          >
            Xóa ({selectedRows.length})
          </Button>

          <Button
            variant="outlined"
            size="medium"
            color="success"
            onClick={() => handleBulkUpdateStatus(true)}
          >
            Kích hoạt ({selectedRows.length})
          </Button>

          <Button
            variant="outlined"
            size="medium"
            color="warning"
            onClick={() => handleBulkUpdateStatus(false)}
          >
            Hủy kích hoạt ({selectedRows.length})
          </Button>
        </>
      )}

      {/* Thêm mới */}
      <Button
        variant="contained"
        startIcon={<Add />}
        size="medium"
        onClick={() => setOpenCreate(true)}
      >
        Thêm ca làm việc
      </Button>
    </>
  );

  return (
    <Box className="shift-container">
      {/* Toolbar */}
      <ShiftToolbar
        view={view}
        onViewChange={setView}
        actions={toolbarActions}
        loading={loading}
      />

      {/* Search Filter */}
      <ShiftSearchFilter
        filters={searchFilters}
        onFilterChange={handleFilterChange}
        onSearch={handleSearch}
        loading={searchLoading}
        statuses={statuses}
        timeRanges={timeRanges}
      />

      {/* Main Content */}
      <Box className="shift-main">
        <Box className="shift-layout">
          {/* Table view */}
          {view === "list" && (
            <ShiftTable
              data={filteredData} // Sử dụng filteredData thay vì data
              page={page}
              pageSize={pageSize}
              total={filteredData.length} // Sử dụng length của filteredData
              onEdit={handleEdit}
              onDelete={handleDelete}
              onPageChange={handlePageChange}
              onPageSizeChange={handleShowSizeChange} // ĐÃ CẬP NHẬT
              selectedRows={selectedRows}
              onSelectedRowsChange={handleSelectedRowsChange}
              loading={loading}
            />
          )}

          {/* Card view */}
          {view === "module" && (
            <ShiftGridView
              data={filteredData} // Sử dụng filteredData thay vì data
              page={page}
              pageSize={pageSize}
              total={filteredData.length} // Sử dụng length của filteredData
              onEdit={handleEdit}
              onDelete={handleDelete}
              onPageChange={handlePageChange}
              onPageSizeChange={handleShowSizeChange} // ĐÃ CẬP NHẬT
              loading={loading}
            />
          )}
        </Box>
      </Box>

      {/* Create Modal */}
      <ShiftCreateModal
        open={openCreate}
        setOpen={setOpenCreate}
        onReload={() => fetchShifts()}
      />

      {/* Update Modal - Cần thêm component này */}
      {/* <ShiftUpdateModal
        open={openUpdate}
        setOpen={setOpenUpdate}
        shift={selectedShift}
        onReload={() => fetchShifts()}
      /> */}
    </Box>
  );
}

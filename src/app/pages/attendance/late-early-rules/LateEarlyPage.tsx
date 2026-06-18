import { useEffect, useRef, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
} from "@mui/material";
import {
  Download,
  Upload,
  Warning,
  Schedule,
  Delete,
  PlusOne,
  Add,
} from "@mui/icons-material";

import "./LateEarlyPage.css";
import LateEarlyToolbar from "./components/LateEarlyToolbar";
import LateEarlySearchFilter from "./components/LateEarlySearchFilter";
import LateEarlyTable from "./components/LateEarlyTable";
import type { LateEarlyRecord } from "../../../../types/lateEarlyTypes";
import EnhancedPagination from "../../../components/EnhancedPagination";
import lateEarlyRuleApi from "../../../../api/lateEarlyApi";

interface SearchFilters {
  employeeName: string;
  department: string;
  type: string;
  dateRange: string;
  status: string;
}

interface Stats {
  totalLate: number;
  totalEarly: number;
  todayLate: number;
  todayEarly: number;
}

export default function LateEarlyPage() {
  const [data, setData] = useState<LateEarlyRecord[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [view, setView] = useState<"list" | "module">("list");
  const [stats, setStats] = useState<Stats>({
    totalLate: 0,
    totalEarly: 0,
    todayLate: 0,
    todayEarly: 0,
  });
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [searchFilters, setSearchFilters] = useState<SearchFilters>({
    employeeName: "",
    department: "all",
    type: "all",
    dateRange: "all",
    status: "all",
  });
  const [searchLoading, setSearchLoading] = useState<boolean>(false);
  const [selectedRules, setSelectedRules] = useState<number[]>([]);
  const [importLoading, setImportLoading] = useState<boolean>(false);
  const [exportLoading, setExportLoading] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null); // 🟪 THÊM: Ref cho file input

  const types = ["Đi muộn", "Về sớm", "Cả hai"];
  const departments = ["Kinh doanh", "Kỹ thuật", "Nhân sự", "Kế toán"];
  const statuses = ["Đã xử lý", "Chưa xử lý"];

  const getRuleTypeInfo = (type: string) => {
    const map = {
      late: { label: "Đi muộn", icon: "⏰", color: "#f57c00" },
      early: { label: "Về sớm", icon: "🏃‍♀️", color: "#0288d1" },
      both: { label: "Cả hai", icon: "⚖️", color: "#7b1fa2" },
    };
    return (
      map[type] || { label: "Không xác định", icon: "❓", color: "#9e9e9e" }
    );
  };

  const getApplicableToInfo = (type: string) => {
    const map = {
      all: { label: "Toàn công ty", color: "#43a047" },
      department: { label: "Phòng ban", color: "#1976d2" },
      position: { label: "Chức vụ", color: "#7b1fa2" },
      individual: { label: "Cá nhân", color: "#e53935" },
    };
    return map[type] || { label: "Không rõ", color: "#9e9e9e" };
  };

  // 🟪 SỬA: Hàm xử lý filter - loại bỏ giá trị "all"
  const processFilters = (filters: SearchFilters) => {
    const processedFilters: any = {};

    Object.keys(filters).forEach((key) => {
      const value = filters[key as keyof SearchFilters];
      // Chỉ thêm vào filter nếu giá trị không rỗng và không phải là "all"
      if (value && value !== "" && value !== "all") {
        processedFilters[key] = value;
      }
    });

    return processedFilters;
  };

  // 🟪 SỬA: Hàm fetch records với API đúng
  const fetchRecords = async (
    filters: SearchFilters = searchFilters
  ): Promise<void> => {
    try {
      setSearchLoading(true);

      // 🟪 SỬA: Xử lý filter trước khi gửi API
      const processedFilters = processFilters(filters);

      // Chuẩn bị params cho API
      const apiFilters = {
        page,
        pageSize,
        query: processedFilters.employeeName || undefined,
        ruleType: processedFilters.type || undefined,
        isActive:
          processedFilters.status === "Đã xử lý"
            ? true
            : processedFilters.status === "Chưa xử lý"
            ? false
            : undefined,
      };

      console.log("Gọi API với params:", apiFilters);

      // 🟪 SỬA: Gọi API đúng structure
      const res = await lateEarlyRuleApi.getAll(page, pageSize, apiFilters);

      if (res.data && res.data.success) {
        const apiData = res.data.data;
        console.log("Dữ liệu nhận được:", apiData);

        // 🟪 SỬA: Map data theo API response structure
        const records = apiData.data || [];
        const totalItems =
          apiData.totalItems || apiData.pagination?.totalItems || 0;

        setData(records);
        setTotal(totalItems);
        calculateStats(records);
        setSelectedRules([]);
      } else {
        console.error("Lỗi từ server:", res.data?.message);
        setData([]);
        setTotal(0);
        setStats({
          totalLate: 0,
          totalEarly: 0,
          todayLate: 0,
          todayEarly: 0,
        });
        setSelectedRules([]);
      }
    } catch (error) {
      console.error("Lỗi tải danh sách quy định:", error);
      setData([]);
      setTotal(0);
      setStats({
        totalLate: 0,
        totalEarly: 0,
        todayLate: 0,
        todayEarly: 0,
      });
      setSelectedRules([]);
    } finally {
      setSearchLoading(false);
    }
  };

  // Tính toán thống kê
  const calculateStats = (records: LateEarlyRecord[]) => {
    const newStats = {
      totalLate: records.filter(
        (r) => r.ruleType === "late" || r.ruleType === "both"
      ).length,
      totalEarly: records.filter(
        (r) => r.ruleType === "early" || r.ruleType === "both"
      ).length,
      todayLate: records.filter(
        (r) => (r.ruleType === "late" || r.ruleType === "both") && r.isActive
      ).length,
      todayEarly: records.filter(
        (r) => (r.ruleType === "early" || r.ruleType === "both") && r.isActive
      ).length,
    };

    setStats(newStats);
  };

  // Effect để fetch data khi page hoặc pageSize thay đổi
  useEffect(() => {
    fetchRecords();
  }, [page, pageSize]);

  // 🟪 THÊM: Xử lý import Excel
  const handleImport = async (
    event: React.ChangeEvent<HTMLInputElement>
  ): Promise<void> => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Kiểm tra định dạng file
    if (!file.name.endsWith(".xlsx") && !file.name.endsWith(".xls")) {
      alert("Vui lòng chọn file Excel (.xlsx hoặc .xls)");
      return;
    }

    try {
      setImportLoading(true);

      const formData = new FormData();
      formData.append("file", file);

      // 🟪 SỬA: Gọi API import
      const response = await lateEarlyRuleApi.importExcel(formData);

      if (response.data.success) {
        const resultData = response.data.data;
        alert(
          `Nhập file thành công!\n${resultData.success} bản ghi mới\n${resultData.updated} bản ghi cập nhật`
        );

        // Hiển thị lỗi chi tiết nếu có
        if (resultData.errors && resultData.errors.length > 0) {
          console.error("Chi tiết lỗi:", resultData.errors);
          alert(
            `Có ${resultData.errors.length} lỗi xảy ra. Vui lòng kiểm tra console.`
          );
        }

        // Refresh data nếu có bản ghi mới
        if (resultData.success > 0 || resultData.updated > 0) {
          fetchRecords();
        }
      } else {
        alert("Nhập file thất bại: " + response.data.message);
      }
    } catch (error: any) {
      console.error("Lỗi nhập file:", error);
      const errorMessage = error.response?.data?.message || "Lỗi khi nhập file";
      alert(`Lỗi: ${errorMessage}`);
    } finally {
      setImportLoading(false);
      // Reset input file
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  // 🟪 SỬA: Xử lý export Excel với filter đã xử lý
  const handleExport = async (): Promise<void> => {
    try {
      setExportLoading(true);

      // 🟪 SỬA: Xử lý filter trước khi gửi API
      const processedFilters = processFilters(searchFilters);

      // 🟪 SỬA: Gọi API export
      const response = await lateEarlyRuleApi.exportExcel({
        query: processedFilters.employeeName || undefined,
        ruleType: processedFilters.type || undefined,
        isActive:
          processedFilters.status === "Đã xử lý"
            ? true
            : processedFilters.status === "Chưa xử lý"
            ? false
            : undefined,
      });

      // Tạo URL tải file
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;

      // Tạo filename
      const filename = `danh-sach-quy-dinh-${
        new Date().toISOString().split("T")[0]
      }.xlsx`;

      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      alert("Xuất file Excel thành công!");
    } catch (error) {
      console.error("Lỗi xuất file:", error);
      alert("Lỗi khi xuất file. Vui lòng thử lại!");
    } finally {
      setExportLoading(false);
    }
  };

  const handleAdd = async (ruleData: any): Promise<void> => {
    try {
      console.log("Data gửi lên API:", ruleData);

      // 🟪 Gọi API tạo mới
      const response = await lateEarlyRuleApi.create(ruleData);

      if (response.data.success) {
        alert("Thêm quy định mới thành công!");
        // setOpenAddModal(false); // Đóng modal
        fetchRecords(); // Refresh danh sách
      } else {
        alert("Thêm quy định thất bại: " + response.data.message);
      }
    } catch (error: any) {
      console.error("Lỗi khi thêm quy định:", error);
      const errorMessage =
        error.response?.data?.message || "Không thể thêm quy định";
      alert(`Lỗi: ${errorMessage}`);
    }
  };

  // 🟪 THÊM: Download template
  const handleDownloadTemplate = async (): Promise<void> => {
    try {
      const response = await lateEarlyRuleApi.downloadTemplate();

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "template-quy-dinh.xlsx");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      alert("Tải template thành công!");
    } catch (error) {
      console.error("Lỗi tải template:", error);
      alert("Lỗi khi tải template. Vui lòng thử lại!");
    }
  };

  // 🟪 THÊM: Trigger chọn file
  const handleImportClick = (): void => {
    fileInputRef.current?.click();
  };

  // Xử lý tìm kiếm
  const handleSearch = async (): Promise<void> => {
    setPage(1); // Reset về trang 1 khi tìm kiếm
    await fetchRecords(searchFilters);
  };

  // Xử lý thay đổi filter
  const handleFilterChange = (newFilters: Record<string, any>): void => {
    setSearchFilters(newFilters as SearchFilters);
  };

  // Xử lý reset filter
  const handleResetFilters = (): void => {
    const resetFilters = {
      employeeName: "",
      department: "",
      type: "",
      dateRange: "",
      status: "",
    };
    setSearchFilters(resetFilters);
    setPage(1);
    fetchRecords(resetFilters);
  };

  // 🟪 SỬA: Cập nhật trạng thái với API đúng
  const handleUpdateStatus = async (
    record: LateEarlyRecord,
    isActive: boolean
  ): Promise<void> => {
    try {
      await lateEarlyRuleApi.updateStatus(record.id, isActive);
      alert(`Quy định đã được ${isActive ? "kích hoạt" : "vô hiệu hóa"}!`);
      fetchRecords();
    } catch (error) {
      console.error("Lỗi khi cập nhật trạng thái:", error);
      alert("Không thể cập nhật trạng thái. Vui lòng thử lại!");
    }
  };

  // 🟪 SỬA: Xử lý xóa với API đúng
  const handleDelete = async (record: LateEarlyRecord): Promise<void> => {
    if (window.confirm(`Bạn có chắc muốn xóa quy định "${record.name}"?`)) {
      try {
        await lateEarlyRuleApi.delete(record.id);
        alert("Xóa thành công!");
        fetchRecords();
      } catch (error) {
        console.error("Lỗi khi xoá quy định:", error);
        alert("Không thể xoá quy định. Vui lòng thử lại!");
      }
    }
  };

  // 🟪 SỬA: Xử lý xóa nhiều với API đúng
  const handleDeleteMultiple = async (): Promise<void> => {
    if (selectedRules.length === 0) {
      alert("Vui lòng chọn ít nhất một quy định để xóa");
      return;
    }

    if (
      window.confirm(`Bạn có chắc muốn xóa ${selectedRules.length} quy định?`)
    ) {
      try {
        // Gọi API để xóa nhiều
        await Promise.all(
          selectedRules.map((id) => lateEarlyRuleApi.delete(id))
        );
        alert(`Đã xóa ${selectedRules.length} quy định thành công!`);
        setSelectedRules([]);
        fetchRecords();
      } catch (error) {
        console.error("Lỗi khi xoá nhiều quy định:", error);
        alert("Không thể xoá quy định. Vui lòng thử lại!");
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
    setPage(1);
  };

  // Xử lý selection change
  const handleSelectedRulesChange = (selected: number[]): void => {
    setSelectedRules(selected);
  };

  // 🟪 SỬA: Toolbar actions với các nút import/export
  const toolbarActions: React.ReactNode = (
    <>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleImport}
        accept=".xlsx, .xls"
        style={{ display: "none" }}
      />

      <Button
        variant="outlined"
        startIcon={<Upload />}
        size="medium"
        onClick={handleImportClick}
        disabled={importLoading}
      >
        {importLoading ? "Đang nhập..." : "Nhập file"}
      </Button>

      <Button
        variant="outlined"
        startIcon={<Download />}
        size="medium"
        onClick={handleExport}
        disabled={exportLoading}
      >
        {exportLoading ? "Đang xuất..." : "Xuất file"}
      </Button>

      <Button
        variant="outlined"
        startIcon={<Download />}
        size="medium"
        onClick={handleDownloadTemplate}
      >
        Template
      </Button>
      <Button
        variant="contained"
        startIcon={<Add />}
        size="medium"
        onClick={handleAdd}
      >
        Thêm mới
      </Button>
      {selectedRules.length > 0 && (
        <Button
          variant="outlined"
          startIcon={<Delete />}
          size="medium"
          color="error"
          onClick={handleDeleteMultiple}
        >
          Xóa ({selectedRules.length})
        </Button>
      )}
    </>
  );

  return (
    <Box className="late-early-container">
      {/* Search Filter */}
      <LateEarlyToolbar
        view={view}
        onViewChange={setView}
        actions={toolbarActions}
      />

      <LateEarlySearchFilter
        filters={searchFilters}
        onFilterChange={handleFilterChange}
        onSearch={handleSearch}
        onReset={handleResetFilters}
        loading={searchLoading}
        types={types}
        departments={departments}
        statuses={statuses}
      />

      {/* Main Content */}
      <Box className="late-early-main">
        {view === "list" && (
          <LateEarlyTable
            data={data}
            onEdit={() => {}} // Thêm hàm xử lý edit nếu cần
            onDelete={handleDelete} // 🟪 SỬA: Thêm hàm xử lý delete
            onToggleActive={handleUpdateStatus} // 🟪 SỬA: Thêm hàm xử lý toggle active
            getRuleTypeInfo={getRuleTypeInfo}
            getApplicableToInfo={getApplicableToInfo}
            selectedRules={selectedRules}
            onSelectedRulesChange={handleSelectedRulesChange}
          />
        )}

        {/* Pagination - ĐÃ CẬP NHẬT */}
        {!searchLoading && data.length > 0 && (
          <Box className="late-early-pagination" sx={{ mt: 2 }}>
            <EnhancedPagination
              current={page}
              pageSize={pageSize}
              total={total}
              onPageChange={handlePageChange}
              onShowSizeChange={handleShowSizeChange}
              theme="default"
              disabled={searchLoading}
              style={{
                padding: "16px 24px",
                background: "linear-gradient(135deg, #fafbfc 0%, #f0f2f5 100%)",
                borderTop: "1px solid #f0f0f0",
                borderRadius: "0 0 8px 8px",
              }}
            />
          </Box>
        )}

        {/* Empty state */}
        {!searchLoading && data.length === 0 && (
          <Box sx={{ textAlign: "center", py: 4 }}>
            <Typography variant="h6" color="textSecondary">
              Không có dữ liệu quy định
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
}

import { useEffect, useState, useCallback } from "react";
import {
  Box,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Switch,
  Typography,
} from "@mui/material";
import {
  Add,
  CalendarMonth,
  Public,
  Event,
  School,
  FamilyRestroom,
  Flag,
  Delete,
} from "@mui/icons-material";

import "./HolidayListPage.css";
import HolidayToolbar from "./components/HolidayToolbar";
import HolidaySearchFilter from "./components/HolidaySearchFilter";
import HolidayUpcoming from "./components/HolidayUpcoming";
import HolidayTable from "./components/HolidayTable";

import EnhancedPagination from "../../../components/EnhancedPagination"; // ĐÃ THAY ĐỔI
import { holidayApi } from "../../../../api/holidayApi";
import HolidayDetail from "./components/HolidayDetail";

export interface Holiday {
  id?: number;
  name: string;
  holidayDate: string;
  year: number;
  isRecurring: boolean;
  isActive: boolean;
  description?: string;
  type?: "national" | "company" | "school" | "family" | "other";
  createdAt?: string;
  updatedAt?: string;
}

const holidayTypes = [
  { value: "national", label: "Quốc gia", icon: <Public />, color: "#dc2626" },
  { value: "company", label: "Công ty", icon: <Event />, color: "#059669" },
  { value: "school", label: "Giáo dục", icon: <School />, color: "#7c3aed" },
  {
    value: "family",
    label: "Gia đình",
    icon: <FamilyRestroom />,
    color: "#db2777",
  },
  { value: "other", label: "Khác", icon: <Flag />, color: "#475569" },
];

export default function HolidayListPage() {
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [filtered, setFiltered] = useState<Holiday[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [viewingHoliday, setViewingHoliday] = useState<Holiday | null>(null);

  const handleView = (holiday: Holiday) => {
    setViewingHoliday(holiday);
    setViewDialogOpen(true);
  };

  const handleCloseViewDialog = () => {
    setViewDialogOpen(false);
    setViewingHoliday(null);
  };

  // 🟪 SỬA: Khởi tạo filter với giá trị rỗng thay vì "all"
  const [filters, setFilters] = useState<Record<string, any>>({
    name: "",
    year: new Date().getFullYear().toString(),
    type: "all",
  });

  const [openDialog, setOpenDialog] = useState(false);
  const [editing, setEditing] = useState<Holiday | null>(null);
  const [alert, setAlert] = useState<{
    type: "success" | "error";
    msg: string;
  } | null>(null);

  const years = Array.from(
    { length: 6 },
    (_, i) => new Date().getFullYear() + i
  );

  const getTypeInfo = (type: string) =>
    holidayTypes.find((t) => t.value === type) ?? holidayTypes[0];

  const showAlert = (type: "success" | "error", msg: string) => {
    setAlert({ type, msg });
    setTimeout(() => setAlert(null), 3000);
  };

  const isPast = (date: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(date) < today;
  };

  // Transform API data to match our interface
  const transformHolidayData = (apiData: any): Holiday => {
    return {
      id: apiData.id,
      name: apiData.name,
      holidayDate: apiData.holidayDate,
      year: apiData.year,
      isRecurring: apiData.isRecurring || false,
      isActive: apiData.isActive !== undefined ? apiData.isActive : true,
      description: apiData.description,
      type: apiData.type || "national",
      createdAt: apiData.createdAt,
      updatedAt: apiData.updatedAt,
    };
  };

  // Transform our data to API format
  const transformToApiData = (holiday: Holiday): any => {
    return {
      name: holiday.name,
      holidayDate: holiday.holidayDate,
      year: holiday.year,
      isRecurring: holiday.isRecurring,
      isActive: holiday.isActive,
      description: holiday.description,
      type: holiday.type,
    };
  };

  // 🟪 SỬA: Hàm xử lý filter - loại bỏ giá trị "all" và rỗng
  const processFilters = (filters: Record<string, any>) => {
    const processedFilters: any = {};

    Object.keys(filters).forEach((key) => {
      const value = filters[key];
      // Chỉ thêm vào filter nếu giá trị không rỗng và không phải là "all"
      if (value && value !== "" && value !== "all") {
        processedFilters[key] = value;
      }
    });

    return processedFilters;
  };

  const loadHolidays = useCallback(async () => {
    setLoading(true);
    try {
      const res = await holidayApi.getByYear(Number(filters.year));
      const apiHolidays = res.data.data || [];
      const transformedHolidays = apiHolidays.map(transformHolidayData);
      setHolidays(transformedHolidays);
      setTotal(transformedHolidays.length);
      setSelectedRows([]);
    } catch (e: any) {
      console.error("Lỗi tải danh sách ngày lễ:", e);
      showAlert(
        "error",
        e.response?.data?.message || "Lỗi tải danh sách ngày lễ"
      );
      setHolidays([]);
      setTotal(0);
      setSelectedRows([]);
    } finally {
      setLoading(false);
    }
  }, [filters.year]);

  useEffect(() => {
    loadHolidays();
  }, [loadHolidays]);

  // 🟪 SỬA: Filter locally (client-side) với xử lý giá trị "all"
  useEffect(() => {
    let result = [...holidays];

    // 🟪 SỬA: Xử lý filter name
    if (filters.name && filters.name !== "") {
      result = result.filter((h) =>
        h.name.toLowerCase().includes(filters.name.toLowerCase())
      );
    }

    // 🟪 SỬA: Chỉ filter type nếu có giá trị và không phải "all"
    if (filters.type && filters.type !== "" && filters.type !== "all") {
      result = result.filter((h) => h.type === filters.type);
    }

    setFiltered(result);
    setTotal(result.length);
    setPage(1);
    setSelectedRows([]);
  }, [holidays, filters]);

  const handleSearch = async () => {
    setSearchLoading(true);
    await loadHolidays();
    setSearchLoading(false);
  };

  // 🟪 SỬA: Xử lý thay đổi filter - chuyển "all" thành rỗng
  const handleFilterChange = (newFilters: Record<string, any>) => {
    const processedFilters = { ...newFilters };

    // Chuyển giá trị "all" thành rỗng
    Object.keys(processedFilters).forEach((key) => {
      if (processedFilters[key] === "all") {
        processedFilters[key] = "";
      }
    });

    setFilters(processedFilters);
  };

  const handleToggleActive = async (id: number, active: boolean) => {
    try {
      await holidayApi.updateStatus(id, active);
      setHolidays((prev) =>
        prev.map((h) => (h.id === id ? { ...h, isActive: active } : h))
      );
      showAlert(
        "success",
        `Đã ${active ? "kích hoạt" : "vô hiệu hóa"} ngày lễ`
      );
    } catch (e: any) {
      console.error("Lỗi cập nhật trạng thái:", e);
      showAlert("error", e.response?.data?.message || "Cập nhật thất bại");
    }
  };

  const handleDelete = async (h: Holiday) => {
    if (!window.confirm(`Bạn có chắc muốn xóa ngày lễ "${h.name}"?`)) return;
    try {
      if (h.id) await holidayApi.delete(h.id);
      setHolidays((prev) => prev.filter((x) => x.id !== h.id));
      showAlert("success", "Đã xóa ngày lễ thành công");
    } catch (e: any) {
      console.error("Lỗi xóa ngày lễ:", e);
      showAlert("error", e.response?.data?.message || "Xóa thất bại");
    }
  };

  const handleDeleteMultiple = async (): Promise<void> => {
    if (selectedRows.length === 0) {
      showAlert("error", "Vui lòng chọn ít nhất một ngày lễ để xóa");
      return;
    }

    if (
      window.confirm(`Bạn có chắc muốn xóa ${selectedRows.length} ngày lễ?`)
    ) {
      try {
        await Promise.all(selectedRows.map((id) => holidayApi.delete(id)));
        showAlert(
          "success",
          `Đã xóa ${selectedRows.length} ngày lễ thành công!`
        );
        setSelectedRows([]);
        loadHolidays();
      } catch (error: any) {
        console.error("Lỗi khi xoá nhiều ngày lễ:", error);
        showAlert(
          "error",
          error.response?.data?.message ||
            "Không thể xoá ngày lễ. Vui lòng thử lại!"
        );
      }
    }
  };

  const handleSave = async () => {
    if (!editing) return;

    if (!editing.name.trim()) {
      showAlert("error", "Vui lòng nhập tên ngày lễ");
      return;
    }

    if (!editing.holidayDate) {
      showAlert("error", "Vui lòng chọn ngày");
      return;
    }

    // Auto-calculate year from date if not provided
    const year = editing.year || new Date(editing.holidayDate).getFullYear();

    try {
      const apiData = transformToApiData({ ...editing, year });

      if (editing.id) {
        await holidayApi.update(editing.id, apiData);
        showAlert("success", "Cập nhật ngày lễ thành công");
      } else {
        await holidayApi.create(apiData);
        showAlert("success", "Thêm ngày lễ thành công");
      }
      setOpenDialog(false);
      setEditing(null);
      loadHolidays();
    } catch (e: any) {
      console.error("Lỗi lưu ngày lễ:", e);
      showAlert("error", e.response?.data?.message || "Lưu thất bại");
    }
  };

  const handleAdd = () => {
    const currentYear = new Date().getFullYear();
    setEditing({
      name: "",
      holidayDate: "",
      year: currentYear,
      type: "national",
      isRecurring: true,
      isActive: true,
      description: "",
    });
    setOpenDialog(true);
  };

  const handleEdit = (holiday: Holiday) => {
    setEditing(holiday);
    setOpenDialog(true);
  };

  const handleImportComplete = (result: any) => {
    if (result.success) {
      showAlert(
        "success",
        `Import thành công! ${result.data.success} bản ghi đã được thêm/cập nhật.`
      );
      // Reload danh sách holidays
      loadHolidays();
    } else {
      showAlert("error", `Import thất bại: ${result.message}`);
    }
  };

  const upcoming = filtered
    .filter((h) => !isPast(h.holidayDate) && h.isActive)
    .sort((a, b) => +new Date(a.holidayDate) - +new Date(b.holidayDate))
    .slice(0, 3);

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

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

  // Toolbar actions
  const toolbarActions: React.ReactNode = (
    <>
      {selectedRows.length > 0 && (
        <Button
          variant="outlined"
          startIcon={<Delete />}
          size="medium"
          color="error"
          onClick={handleDeleteMultiple}
        >
          Xóa ({selectedRows.length})
        </Button>
      )}
      <Button
        variant="contained"
        startIcon={<Add />}
        size="medium"
        onClick={handleAdd}
      >
        Thêm ngày lễ
      </Button>
    </>
  );

  return (
    <Box className="holiday-page">
      <HolidayToolbar
        onAdd={handleAdd}
        onImportComplete={handleImportComplete}
        selectedYear={Number(filters.year)}
        actions={toolbarActions}
      />

      {/* 🟪 SỬA: Truyền handleFilterChange thay vì setFilters trực tiếp */}
      <HolidaySearchFilter
        filters={filters}
        onFilterChange={handleFilterChange}
        onSearch={handleSearch}
        loading={searchLoading}
        years={years}
        holidayTypes={holidayTypes}
      />

      {alert && (
        <Alert severity={alert.type} sx={{ mb: 2 }} className="holiday-alert">
          {alert.msg}
        </Alert>
      )}

      {/* {upcoming.length > 0 && (
        <HolidayUpcoming upcoming={upcoming} getTypeInfo={getTypeInfo} />
      )} */}

      <Box className="holiday-main">
        <Box className="holiday-layout">
          {/* Table Content */}
          {loading ? (
            <Box className="holiday-loading">
              <CircularProgress />
            </Box>
          ) : (
            <>
              <Box className="holiday-table-container">
                <HolidayTable
                  data={paginated}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onToggleActive={handleToggleActive}
                  getTypeInfo={getTypeInfo}
                  isPast={isPast}
                  selectedRows={selectedRows}
                  onSelectedRowsChange={setSelectedRows}
                  page={page}
                  pageSize={pageSize}
                  onView={handleView}
                />
              </Box>
              <Box className="holiday-pagination">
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
                    background:
                      "linear-gradient(135deg, #fafbfc 0%, #f0f2f5 100%)",
                    borderTop: "1px solid #f0f0f0",
                    borderRadius: "0 0 8px 8px",
                  }}
                />
              </Box>
            </>
          )}
        </Box>
      </Box>

      {/* Dialog Add / Edit */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="sm"
        fullWidth
        className="holiday-modal"
      >
        <DialogTitle className="holiday-modal-title">
          <Event sx={{ mr: 1 }} />
          {editing?.id ? "Sửa ngày lễ" : "Thêm ngày lễ mới"}
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={7}>
              <TextField
                label="Tên ngày lễ *"
                fullWidth
                value={editing?.name ?? ""}
                onChange={(e) =>
                  setEditing((p) => (p ? { ...p, name: e.target.value } : null))
                }
                placeholder="Nhập tên ngày lễ..."
              />
            </Grid>
            <Grid item xs={12} sm={5}>
              <TextField
                label="Ngày *"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={editing?.holidayDate ?? ""}
                onChange={(e) =>
                  setEditing((p) =>
                    p ? { ...p, holidayDate: e.target.value } : null
                  )
                }
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Loại ngày lễ</InputLabel>
                <Select
                  value={editing?.type ?? "national"}
                  label="Loại ngày lễ"
                  onChange={(e) =>
                    setEditing((p) =>
                      p ? { ...p, type: e.target.value as any } : null
                    )
                  }
                >
                  {holidayTypes.map((t) => (
                    <MenuItem key={t.value} value={t.value}>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <Box sx={{ color: t.color }}>{t.icon}</Box>
                        {t.label}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={editing?.isRecurring ?? true}
                    onChange={(e) =>
                      setEditing((p) =>
                        p ? { ...p, isRecurring: e.target.checked } : null
                      )
                    }
                    color="primary"
                  />
                }
                label="Lặp lại hàng năm"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Mô tả"
                multiline
                rows={2}
                fullWidth
                value={editing?.description ?? ""}
                onChange={(e) =>
                  setEditing((p) =>
                    p ? { ...p, description: e.target.value } : null
                  )
                }
                placeholder="Mô tả về ngày lễ..."
              />
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={editing?.isActive ?? true}
                    onChange={(e) =>
                      setEditing((p) =>
                        p ? { ...p, isActive: e.target.checked } : null
                      )
                    }
                    color="primary"
                  />
                }
                label="Kích hoạt ngày lễ"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Hủy</Button>
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={!editing?.name?.trim() || !editing?.holidayDate}
          >
            {editing?.id ? "Cập nhật" : "Thêm"}
          </Button>
        </DialogActions>
      </Dialog>
      <HolidayDetail
        open={viewDialogOpen}
        onClose={handleCloseViewDialog}
        holiday={viewingHoliday}
        holidayTypes={holidayTypes}
      />
    </Box>
  );
}

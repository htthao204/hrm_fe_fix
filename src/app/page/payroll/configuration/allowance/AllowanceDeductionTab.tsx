// src/pages/payroll/configuration/allowance/AllowanceDeductionTab.tsx
import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Tabs,
  Tab,
  Grid,
  Typography,
  CircularProgress,
  Alert,
  Button,
} from "@mui/material";
import {
  Download as DownloadIcon,
  UploadFile as UploadIcon,
  Add as AddIcon,
} from "@mui/icons-material";
import { toast } from "react-toastify";

import salaryTypeApi, {
  handleSalaryTypeExport,
  handleSalaryTypeImport,
  handleSalaryTypeTemplateDownload,
} from "../../../../../api/salaryTypeApi";
import AllowanceSearchFilter from "./components/AllowanceSearchFilter";
import AllowanceTable from "./components/AllowanceTable";
import AllowanceGridView from "./components/AllowanceGridView";
import AllowanceModal from "./components/AllowanceModal";
import type { SalaryTypeItem } from "../../../../../types/salaryTypeTypes";

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`allowance-deduction-tabpanel-${index}`}
      aria-labelledby={`allowance-deduction-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

const AllowanceDeductionTab: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<SalaryTypeItem[]>([]);
  const [filteredData, setFilteredData] = useState<SalaryTypeItem[]>([]);
  const [openModal, setOpenModal] = useState(false);
  const [editingItem, setEditingItem] = useState<SalaryTypeItem | null>(null);
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [filters, setFilters] = useState({
    search: "",
    category: "all",
    is_taxable: "all",
    is_active: "all",
  });
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
  });

  // Load data từ API
  const loadData = async () => {
    setLoading(true);
    try {
      const response = await salaryTypeApi.getAll(
        pagination.page,
        pagination.pageSize
      );
      const allItems: SalaryTypeItem[] = response.data.data;

      setData(allItems);
      setPagination((prev) => ({
        ...prev,
        total: response.data.total || allItems.length,
      }));
      applyFilters(allItems, filters);
    } catch (err: any) {
      toast.error("Lỗi tải dữ liệu: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Áp dụng filters
  const applyFilters = (
    items: SalaryTypeItem[],
    filterParams: typeof filters
  ) => {
    let filtered = items.filter((item) => {
      // Filter by search term
      if (
        filterParams.search &&
        !item.name.toLowerCase().includes(filterParams.search.toLowerCase()) &&
        !item.code.toLowerCase().includes(filterParams.search.toLowerCase())
      ) {
        return false;
      }

      // Filter by category
      if (
        filterParams.category !== "all" &&
        item.category !== filterParams.category
      ) {
        return false;
      }

      // Filter by taxable
      if (filterParams.is_taxable !== "all") {
        const taxable = filterParams.is_taxable === "yes";
        if (item.is_taxable !== taxable) return false;
      }

      // Filter by active status
      if (filterParams.is_active !== "all") {
        const active = filterParams.is_active === "active";
        if (item.is_active !== active) return false;
      }

      return true;
    });

    setFilteredData(filtered);
  };

  useEffect(() => {
    loadData();
  }, [pagination.page, pagination.pageSize]);

  useEffect(() => {
    applyFilters(data, filters);
  }, [filters, data]);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleFilterChange = (newFilters: Partial<typeof filters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  const handleSearch = () => {
    applyFilters(data, filters);
  };

  const getCurrentTabData = () => {
    const category = tabValue === 0 ? "allowance" : "deduction";
    return filteredData.filter((item) => item.category === category);
  };

  const handleOpenModal = (item?: SalaryTypeItem) => {
    setEditingItem(item || null);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setEditingItem(null);
  };

  const handleSubmit = async (formData: any) => {
    try {
      const payload = {
        name: formData.name,
        code: formData.code,
        category: formData.category,
        description: formData.description,
        is_taxable: formData.is_taxable,
        is_active: formData.is_active,
      };

      if (editingItem) {
        await salaryTypeApi.update(editingItem.id, payload);
        toast.success("Cập nhật thành công!");
      } else {
        await salaryTypeApi.create(payload);
        toast.success("Thêm mới thành công!");
      }

      handleCloseModal();
      loadData();
    } catch (err: any) {
      toast.error(err.message || "Thao tác thất bại");
    }
  };

  const handleDelete = async (item: SalaryTypeItem) => {
    if (window.confirm(`Xóa ${item.name}?`)) {
      try {
        await salaryTypeApi.delete(item.id);
        toast.success("Xóa thành công!");
        loadData();
      } catch (err: any) {
        toast.error(err.message);
      }
    }
  };

  const handleToggleStatus = async (id: number) => {
    try {
      await salaryTypeApi.toggleStatus(id);
      toast.success("Cập nhật trạng thái thành công!");
      loadData();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handlePageChange = (newPage: number) => {
    setPagination((prev) => ({ ...prev, page: newPage }));
  };

  const handlePageSizeChange = (newSize: number) => {
    setPagination((prev) => ({ ...prev, pageSize: newSize, page: 1 }));
  };

  // Statistics
  const stats = {
    totalAllowances: data.filter((item) => item.category === "allowance")
      .length,
    totalDeductions: data.filter((item) => item.category === "deduction")
      .length,
    taxableAllowances: data.filter(
      (item) => item.category === "allowance" && item.is_taxable
    ).length,
    activeItems: data.filter((item) => item.is_active).length,
  };

  const currentTabData = getCurrentTabData();

  return (
    <Box>
      {/* Statistics Cards */}

      {/* Search and Actions */}
      <Box sx={{ mb: 3 }}>
        <AllowanceSearchFilter
          filters={filters}
          onFilterChange={handleFilterChange}
          onSearch={handleSearch}
          loading={loading}
        />

        <Box
          sx={{ display: "flex", gap: 2, justifyContent: "flex-end", mt: 2 }}
        >
          <Button
            variant={viewMode === "table" ? "contained" : "outlined"}
            onClick={() => setViewMode("table")}
          >
            Bảng
          </Button>
          <Button
            variant={viewMode === "grid" ? "contained" : "outlined"}
            onClick={() => setViewMode("grid")}
          >
            Lưới
          </Button>

          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={() => handleSalaryTypeExport()}
          >
            Export Excel
          </Button>

          <label>
            <input
              type="file"
              hidden
              accept=".xlsx,.xls"
              onChange={(e) =>
                e.target.files?.[0] &&
                handleSalaryTypeImport(e.target.files[0]).then(() => loadData())
              }
            />
            <Button
              variant="outlined"
              component="span"
              startIcon={<UploadIcon />}
            >
              Import Excel
            </Button>
          </label>

          <Button variant="outlined" onClick={handleSalaryTypeTemplateDownload}>
            Tải Template
          </Button>

          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenModal()}
          >
            Thêm Mới
          </Button>
        </Box>
      </Box>

      {/* Loading */}
      {loading && (
        <Box display="flex" justifyContent="center" my={4}>
          <CircularProgress />
          <Typography ml={2}>Đang tải dữ liệu...</Typography>
        </Box>
      )}

      {/* Content */}
      {!loading && (
        <Card>
          <CardContent sx={{ p: 0 }}>
            <Tabs value={tabValue} onChange={handleTabChange}>
              <Tab label={`Phụ cấp (${currentTabData.length})`} />
              <Tab label={`Khấu trừ (${currentTabData.length})`} />
            </Tabs>

            <TabPanel value={tabValue} index={0}>
              {viewMode === "table" ? (
                // Trong AllowanceDeductionTab.tsx - phần sử dụng AllowanceTable
                <AllowanceTable
                  data={currentTabData}
                  page={pagination.page}
                  pageSize={pagination.pageSize}
                  total={pagination.total}
                  loading={loading}
                  // sortColumn={sortColumn}
                  // sortDirection={sortDirection}
                  // onSort={(columnId) => {
                  //   // Xử lý sort
                  //   setSortColumn(columnId);
                  //   setSortDirection((prev) =>
                  //     prev === "asc" ? "desc" : "asc"
                  //   );
                  // }}
                  onEdit={handleOpenModal}
                  onDelete={handleDelete}
                  onToggleActive={handleToggleStatus}
                  onViewDetail={(item) => {
                    // Xử lý xem chi tiết
                    console.log("Xem chi tiết:", item);
                    // Có thể mở modal chi tiết
                  }}
                  onRowClick={(item) => {
                    // Xử lý click row
                    console.log("Click row:", item);
                  }}
                  onPageChange={handlePageChange}
                  onPageSizeChange={handlePageSizeChange}
                  selectedRows={selectedRows}
                  onSelectedRowsChange={setSelectedRows}
                />
              ) : (
                <AllowanceGridView
                  data={currentTabData}
                  page={pagination.page}
                  pageSize={pagination.pageSize}
                  total={pagination.total}
                  onEdit={handleOpenModal}
                  onDelete={handleDelete}
                  onPageChange={handlePageChange}
                  onPageSizeChange={handlePageSizeChange}
                />
              )}
            </TabPanel>

            <TabPanel value={tabValue} index={1}>
              {viewMode === "table" ? (
                <AllowanceTable
                  data={currentTabData}
                  page={pagination.page}
                  pageSize={pagination.pageSize}
                  total={pagination.total}
                  onEdit={handleOpenModal}
                  onDelete={handleDelete}
                  onPageChange={handlePageChange}
                  onPageSizeChange={handlePageSizeChange}
                  selectedRows={selectedRows}
                  onSelectedRowsChange={setSelectedRows}
                />
              ) : (
                <AllowanceGridView
                  data={currentTabData}
                  page={pagination.page}
                  pageSize={pagination.pageSize}
                  total={pagination.total}
                  onEdit={handleOpenModal}
                  onDelete={handleDelete}
                  onPageChange={handlePageChange}
                  onPageSizeChange={handlePageSizeChange}
                />
              )}
            </TabPanel>
          </CardContent>
        </Card>
      )}

      {/* Modal */}
      <AllowanceModal
        open={openModal}
        editingItem={editingItem}
        onClose={handleCloseModal}
        onSubmit={handleSubmit}
      />
    </Box>
  );
};

export default AllowanceDeductionTab;

// src/pages/payroll/configuration/basic-salary/BasicSalaryConfigTab.tsx
import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  TextField,
  Grid,
  Paper,
  CircularProgress,
  Alert,
  InputAdornment,
} from "@mui/material";
import { Typography } from "@mui/material";
import "./BasicSalaryConfigTab.css";
import {
  Add as AddIcon,
  Search as SearchIcon,
  Delete as DeleteIcon,
  UploadFile as UploadIcon,
  Download as DownloadIcon,
} from "@mui/icons-material";
import BasicSalaryTable from "./components/BasicSalaryTable";
import BasicSalaryStats from "./components/BasicSalaryStats";

import { toast } from "react-toastify";
import salaryGradeApi, {
  handleSalaryGradeExport,
  handleSalaryGradeImport,
  handleSalaryGradeTemplateDownload,
} from "../../../../../api/salaryGradeApi";

interface SalaryGrade {
  id: number;
  grade_code: string;
  grade_name: string;
  basic_salary: number;
  coefficient: number;
  is_active: boolean;
  min_salary: number;
  max_salary: number;
}

const BasicSalaryConfigTab: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [data, setData] = useState<SalaryGrade[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  // LOAD DATA TỪ API
  const loadData = async () => {
    setLoading(true);
    try {
      const response = searchTerm
        ? await salaryGradeApi.search(searchTerm, undefined, page, pageSize)
        : await salaryGradeApi.getByPage(page, pageSize);

      setData(response.data.data || []);
      setTotal(response.data.count || 0);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Lỗi tải dữ liệu");
      setData([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [page, pageSize, searchTerm]);

  // XÓA NHIỀU
  const handleDeleteMultiple = async () => {
    if (selectedRows.length === 0) {
      toast.warning("Vui lòng chọn ít nhất một bậc lương!");
      return;
    }

    if (window.confirm(`Xóa ${selectedRows.length} bậc lương đã chọn?`)) {
      setDeleting(true);
      try {
        await Promise.all(selectedRows.map((id) => salaryGradeApi.delete(id)));
        toast.success(`Đã xóa ${selectedRows.length} bậc lương!`);
        setSelectedRows([]);
        loadData();
      } catch (err: any) {
        toast.error("Xóa thất bại: " + (err.response?.data?.message || "Lỗi"));
      } finally {
        setDeleting(false);
      }
    }
  };

  // XÓA 1
  const handleDelete = async (id: number) => {
    if (window.confirm("Xóa bậc lương này?")) {
      try {
        await salaryGradeApi.delete(id);
        toast.success("Xóa thành công!");
        loadData();
      } catch (err: any) {
        toast.error("Xóa thất bại: " + (err.response?.data?.message || "Lỗi"));
      }
    }
  };

  // TOGGLE TRẠNG THÁI
  const handleToggleStatus = async (id: number, currentStatus: boolean) => {
    try {
      await salaryGradeApi.updateStatus(id, !currentStatus);
      toast.success("Cập nhật trạng thái thành công!");
      loadData();
    } catch (err: any) {
      toast.error("Cập nhật thất bại");
    }
  };

  // IMPORT EXCEL
  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    toast.info("Đang import...");
    const result = await handleSalaryGradeImport(file);
    if (result.success) {
      toast.success(result.message);
      loadData();
    } else {
      toast.error(result.message);
    }
    e.target.value = "";
  };

  return (
    <Box>
      {/* Stats */}
      {/* <BasicSalaryStats salaryGrades={data} /> */}

      {/* Search + Actions */}
      <Box sx={{ mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={5}>
            <TextField
              fullWidth
              size="small"
              placeholder="Tìm kiếm mã bậc, tên bậc..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>

          <Grid item xs={12} md={7}>
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
              {selectedRows.length > 0 && (
                <Button
                  variant="outlined"
                  color="error"
                  startIcon={<DeleteIcon />}
                  onClick={handleDeleteMultiple}
                  disabled={deleting}
                >
                  Xóa ({selectedRows.length})
                </Button>
              )}

              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => toast.info("Sắp có modal thêm bậc lương")}
              >
                Thêm Bậc Lương
              </Button>

              <Button
                variant="outlined"
                startIcon={<DownloadIcon />}
                onClick={() => handleSalaryGradeExport({ is_active: true })}
              >
                Export Excel
              </Button>

              <label>
                <input
                  type="file"
                  hidden
                  accept=".xlsx,.xls"
                  onChange={handleImport}
                />
                <Button
                  variant="outlined"
                  component="span"
                  startIcon={<UploadIcon />}
                >
                  Import Excel
                </Button>
              </label>

              <Button
                variant="outlined"
                onClick={() => handleSalaryGradeTemplateDownload()}
              >
                Tải Template
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Box>

      {/* Loading */}
      {loading && (
        <Box display="flex" justifyContent="center" my={4}>
          <CircularProgress />
          <Typography ml={2}>Đang tải dữ liệu...</Typography>
        </Box>
      )}

      {/* Error */}
      {!loading && data.length === 0 && searchTerm && (
        <Alert severity="info">Không tìm thấy bậc lương nào phù hợp</Alert>
      )}

      {/* Table */}
      {!loading && (
        <BasicSalaryTable
          data={data.map((item) => ({
            id: item.id,
            grade: item.grade_code,
            position: item.grade_name,
            basicSalary: item.basic_salary,
            coefficient: item.coefficient,
            status: item.is_active ? "active" : "inactive",
            min: item.min_salary,
            max: item.max_salary,
          }))}
          page={page}
          pageSize={pageSize}
          total={total}
          selectedRows={selectedRows}
          onSelectedRowsChange={setSelectedRows}
          onEdit={(id) => toast.info(`Sắp mở modal sửa ID: ${id}`)}
          onDelete={handleDelete}
          onToggleStatus={(id, status) =>
            handleToggleStatus(id, status === "active")
          }
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          loading={loading}
        />
      )}

      {/* Notes */}
      <Paper sx={{ p: 3, mt: 3, backgroundColor: "#e3f2fd" }}>
        <Typography variant="h6" gutterBottom color="primary">
          Ghi chú cấu hình
        </Typography>
        <Typography variant="body2" color="text.secondary">
          • Dữ liệu được tải trực tiếp từ server
          <br />
          • Hỗ trợ tìm kiếm, phân trang, import/export Excel
          <br />• Xóa và cập nhật realtime
        </Typography>
      </Paper>
    </Box>
  );
};

export default BasicSalaryConfigTab;

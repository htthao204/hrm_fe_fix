// src/components/EmployeeSelection.tsx
import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  Avatar,
  Chip,
  CircularProgress,
  Alert,
  Pagination,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
} from "@mui/material";
import {
  Search,
  Person,
  CameraAlt,
  Home,
  Email,
  Phone,
} from "@mui/icons-material";
import type { Employee } from "../../../../../../api/employeeApi";
import { handleGetEmployees } from "../../../../../../api/faceRecognitionApi";

interface EmployeeSelectionProps {
  onEmployeeSelect: (employee: Employee) => void;
  actionButtonText?: string;
  showDepartmentFilter?: boolean;
}

const EmployeeSelection: React.FC<EmployeeSelectionProps> = ({
  onEmployeeSelect,
  actionButtonText = "Chọn",
  showDepartmentFilter = true,
}) => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("all"); //  MẶC ĐỊNH LÀ "all"
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(
    null
  );
  const [dialogOpen, setDialogOpen] = useState(false);

  const pageSize = 9;

  // Lấy danh sách nhân viên
  const fetchEmployees = async () => {
    setLoading(true);
    setError(null);

    try {
      const params: any = {
        page,
        page_size: pageSize,
      };

      if (searchTerm) {
        params.search = searchTerm;
      }

      //  SỬA: CHỈ GỬI department KHI KHÔNG PHẢI "all" VÀ KHÁC RỖNG
      if (
        selectedDepartment &&
        selectedDepartment !== "all" &&
        showDepartmentFilter
      ) {
        params.department = selectedDepartment;
      }

      const response = await handleGetEmployees(params);
      setEmployees(response.data.data);
      setTotalPages(Math.ceil(response.total / pageSize));
    } catch (err: any) {
      setError(err.message || "Lỗi khi tải danh sách nhân viên");
      console.error("Error fetching employees:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, [page, searchTerm, selectedDepartment]);

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
    setPage(1);
  };

  const handleDepartmentChange = (event: any) => {
    setSelectedDepartment(event.target.value);
    setPage(1);
  };

  const handleEmployeeClick = (employee: Employee) => {
    setSelectedEmployee(employee);
    setDialogOpen(true);
  };

  const handleConfirmSelection = () => {
    if (selectedEmployee) {
      onEmployeeSelect(selectedEmployee);
      setDialogOpen(false);
      setSelectedEmployee(null);
    }
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedEmployee(null);
  };

  //  SỬA: Sử dụng department thống nhất
  const departments = Array.from(
    new Set(
      employees
        .map((emp) => emp.department?.name || emp.employeeDepartment?.name)
        .filter(Boolean)
    )
  ) as string[];

  //  Hàm helper để lấy department name
  const getDepartmentName = (employee: Employee) => {
    return employee.department?.name || employee.employeeDepartment?.name || "";
  };

  //  Hàm helper để lấy position name
  const getPositionName = (employee: Employee) => {
    return employee.employeePosition?.name || employee.position || "";
  };

  return (
    <Box>
      {/* Search and Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                variant="outlined"
                placeholder="Tìm kiếm nhân viên theo mã, tên..."
                value={searchTerm}
                onChange={handleSearch}
                InputProps={{
                  startAdornment: (
                    <Search sx={{ mr: 1, color: "text.secondary" }} />
                  ),
                }}
              />
            </Grid>
            {showDepartmentFilter && (
              <Grid item xs={12} md={6}>
                <FormControl fullWidth variant="outlined">
                  <InputLabel>Phòng ban</InputLabel>
                  <Select
                    value={selectedDepartment}
                    onChange={handleDepartmentChange}
                    label="Phòng ban"
                  >
                    <MenuItem value="all">Tất cả phòng ban</MenuItem>
                    {departments.map((dept) => (
                      <MenuItem key={dept} value={dept}>
                        {dept}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            )}
          </Grid>
        </CardContent>
      </Card>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          minHeight="200px"
        >
          <CircularProgress />
        </Box>
      ) : (
        <>
          <Grid container spacing={2} sx={{ width: "100%" }}>
            {employees.map((employee) => (
              <Grid
                item
                xs={12}
                sm={6}
                md={4}
                key={employee.id}
                sx={{ width: "32%" }}
              >
                <Card
                  sx={{
                    cursor: "pointer",
                    transition: "all 0.2s",
                    "&:hover": {
                      transform: "translateY(-2px)",
                      boxShadow: 3,
                    },
                  }}
                  onClick={() => handleEmployeeClick(employee)}
                >
                  <CardContent>
                    <Box display="flex" alignItems="center" mb={2}>
                      <Avatar sx={{ mr: 2 }} src={employee.avatar || undefined}>
                        <Person />
                      </Avatar>

                      <Box>
                        <Typography variant="h6" noWrap>
                          {employee.fullName}
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                          {employee.employeeCode}
                        </Typography>
                      </Box>
                    </Box>

                    <Box
                      sx={{
                        mb: 1,
                        flexDirection: "row",
                        flex: 1,
                        alignItems: "flex-end",
                        gap: 2,
                        display: "flex",
                      }}
                    >
                      <Chip
                        label={employee.status}
                        size="small"
                        color={
                          employee.status === "active" ? "success" : "default"
                        }
                        variant="outlined"
                      />
                      {getPositionName(employee) && (
                        <Typography
                          variant="body2"
                          color="textSecondary"
                          sx={{ mb: 1, alignSelf: "flex-end" }}
                        >
                          {getPositionName(employee)}
                        </Typography>
                      )}
                    </Box>

                    {/*  SỬA: Hiển thị department thống nhất */}
                    {getDepartmentName(employee) && (
                      <Box display="flex" alignItems="center" sx={{ mb: 0.5 }}>
                        <Home
                          sx={{ fontSize: 16, mr: 1, color: "text.secondary" }}
                        />
                        <Typography variant="body2" color="textSecondary">
                          {getDepartmentName(employee)}
                        </Typography>
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* Pagination */}
          {totalPages > 1 && (
            <Box display="flex" justifyContent="center" mt={3}>
              <Pagination
                count={totalPages}
                page={page}
                onChange={(_, value) => setPage(value)}
                color="primary"
              />
            </Box>
          )}

          {/* No Results */}
          {employees.length === 0 && !loading && (
            <Box textAlign="center" py={4}>
              <Typography variant="h6" color="textSecondary">
                Không tìm thấy nhân viên nào
              </Typography>
            </Box>
          )}
        </>
      )}

      {/* Confirmation Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ color: " #3b61bf", fontWeight: "bold" }}>
          Xác nhận chọn nhân viên
        </DialogTitle>
        <Divider />
        <DialogContent>
          {selectedEmployee && (
            <Box>
              <Box display="flex" alignItems="center" mb={2}>
                <Avatar
                  sx={{ mr: 2, bgcolor: "primary.main", width: 56, height: 56 }}
                  src={selectedEmployee.avatar || undefined}
                >
                  <Person sx={{ fontSize: 32 }} />
                </Avatar>
                <Box>
                  <Typography variant="h6">
                    {selectedEmployee.fullName}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    {selectedEmployee.employeeCode}
                  </Typography>
                </Box>
              </Box>

              <Grid container spacing={1}>
                {/*  SỬA: Hiển thị department thống nhất */}
                {getDepartmentName(selectedEmployee) && (
                  <Grid item xs={12}>
                    <Box display="flex" alignItems="center">
                      <Home sx={{ mr: 1, color: "text.secondary" }} />
                      <Typography variant="body2">
                        {getDepartmentName(selectedEmployee)}
                      </Typography>
                    </Box>
                  </Grid>
                )}

                {getPositionName(selectedEmployee) && (
                  <Grid item xs={12}>
                    <Typography variant="body2">
                      Chức vụ: {getPositionName(selectedEmployee)}
                    </Typography>
                  </Grid>
                )}

                {selectedEmployee.email && (
                  <Grid item xs={12}>
                    <Box display="flex" alignItems="center">
                      <Email sx={{ mr: 1, color: "text.secondary" }} />
                      <Typography variant="body2">
                        {selectedEmployee.email}
                      </Typography>
                    </Box>
                  </Grid>
                )}

                {selectedEmployee.phone && (
                  <Grid item xs={12}>
                    <Box display="flex" alignItems="center">
                      <Phone sx={{ mr: 1, color: "text.secondary" }} />
                      <Typography variant="body2">
                        {selectedEmployee.phone}
                      </Typography>
                    </Box>
                  </Grid>
                )}
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Hủy</Button>
          <Button
            onClick={handleConfirmSelection}
            variant="contained"
            startIcon={<CameraAlt />}
          >
            {actionButtonText}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default EmployeeSelection;

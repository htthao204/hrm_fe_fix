// src/pages/employees/contract/ContractManagement.tsx
import { useEffect, useState } from "react";
import { Box, Button, Snackbar, Alert } from "@mui/material";
import { Add, Download, Upload } from "@mui/icons-material";
import EnhancedPagination from "../../../components/EnhancedPagination";

import "./ContractManagement.css";

import {
  employeeContractApi,
  type EmployeeContract,
} from "../../../../api/employeeContractApi";
import ContractToolbar from "./components/ContractToolbar";
import ContractSearchFilter from "./components/ContractSearchFilter";
import ContractTable from "./components/ContractTable";

// Import các modal từ đúng đường dẫn
import ContractDetailModal from "./components/ContractDetailModal";
import ContractAddModal from "./components/ContractAddModal";
import ContractEditModal from "./components/ContractEditModal";
import ContractDeleteModal from "./components/ContractDeleteDialog";

interface MappedContract {
  stt: number;
  contractId: string;
  employeeId: string;
  fullName: string;
  department: string;
  position: string;
  contractType: string;
  startDate: string;
  endDate: string;
  status: string;
  salary: string;
  signedDate: string;
  remainingDays: number;
  originalData?: EmployeeContract;
}

interface SearchFilters {
  fullName: string;
  department: string;
  position: string;
  contractType: string;
  status: string;
}

type ModalType = "detail" | "add" | "edit" | "delete" | null;

export default function ContractManagement() {
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  // State quản lý modal tập trung
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [selectedContract, setSelectedContract] =
    useState<MappedContract | null>(null);

  // State cho dữ liệu
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [contracts, setContracts] = useState<MappedContract[]>([]);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  // State cho tìm kiếm và thông báo
  const [searchFilters, setSearchFilters] = useState<SearchFilters>({
    fullName: "",
    department: "all",
    position: "all",
    contractType: "all",
    status: "all",
  });
  const [searchLoading, setSearchLoading] = useState<boolean>(false);
  const [notification, setNotification] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error" | "warning" | "info";
  }>({
    open: false,
    message: "",
    severity: "success",
  });

  // Hàm mở modal tập trung
  const openModal = (type: ModalType, contract?: MappedContract) => {
    if (contract) {
      setSelectedContract(contract);
    }
    setActiveModal(type);
  };

  // Hàm đóng modal tập trung
  const closeModal = () => {
    setActiveModal(null);
    setSelectedContract(null);
  };

  const handleRowClick = (contract: MappedContract): void => {
    openModal("detail", contract);
  };

  const calculateRemainingDays = (endDate: string): number => {
    if (!endDate) return 0;
    const end = new Date(endDate);
    const today = new Date();
    const diffTime = end.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getStatus = (contract: EmployeeContract): string => {
    if (!contract.signedByEmployee || !contract.signedByCompany) {
      return "Chưa ký";
    }

    const today = new Date();
    const start = new Date(contract.startDate);
    const end = contract.endDate ? new Date(contract.endDate) : null;

    if (today < start) return "Chưa hiệu lực";
    if (end && today > end) return "Đã hết hạn";
    if (end) {
      const remainingDays = calculateRemainingDays(contract.endDate!);
      if (remainingDays <= 30) return "Sắp hết hạn";
    }

    return "Đang hiệu lực";
  };

  const mapContracts = (data: EmployeeContract[]): MappedContract[] => {
    return data.map((item, index) => {
      const remainingDays = item.endDate
        ? calculateRemainingDays(item.endDate)
        : 999;
      const status = getStatus(item);

      return {
        stt: (page - 1) * pageSize + index + 1,
        contractId:
          item.contractNumber || `HD${item.id.toString().padStart(3, "0")}`,
        employeeId:
          item.employee?.employeeCode ||
          `NV${item.employeeId.toString().padStart(3, "0")}`,
        fullName: item.employee?.fullName || "Chưa cập nhật",
        department: item.department?.name || "Chưa cập nhật",
        position: item.position?.name || "Chưa cập nhật",
        contractType: item.contractType?.name || "Chưa cập nhật",
        startDate: item.startDate
          ? new Date(item.startDate).toLocaleDateString("vi-VN")
          : "Chưa cập nhật",
        endDate: item.endDate
          ? new Date(item.endDate).toLocaleDateString("vi-VN")
          : "Không xác định",
        salary: item.baseSalary
          ? new Intl.NumberFormat("vi-VN", {
              style: "currency",
              currency: "VND",
            }).format(item.baseSalary)
          : "Chưa cập nhật",
        signedDate: item.signDate
          ? new Date(item.signDate).toLocaleDateString("vi-VN")
          : "Chưa ký",
        remainingDays: remainingDays,
        status: status,
        originalData: item,
      };
    });
  };

  const fetchContracts = async (
    page: number,
    size: number,
    filters: Partial<SearchFilters> = {}
  ): Promise<void> => {
    setLoading(true);
    try {
      // Map frontend filters to API filters
      const apiFilters: any = {};

      if (filters.fullName) {
        apiFilters.employeeName = filters.fullName;
      }
      if (filters.department && filters.department !== "all") {
        apiFilters.departmentName = filters.department;
      }
      if (filters.status && filters.status !== "all") {
        const statusMap: { [key: string]: string } = {
          "Đang hiệu lực": "active",
          "Sắp hết hạn": "active",
          "Đã hết hạn": "expired",
          "Chưa ký": "draft",
        };
        apiFilters.status = statusMap[filters.status] || filters.status;
      }

      const res = await employeeContractApi.getAllFilter(
        page,
        size,
        apiFilters
      );
      const responseData = res.data;

      if (responseData.success) {
        const rawData: EmployeeContract[] =
          responseData.data.data || responseData.data || [];
        const total =
          responseData.data.pagination?.totalItems ||
          responseData.data.total ||
          rawData.length;

        const mappedData = mapContracts(rawData);
        setContracts(mappedData);
        setTotalItems(total);
      } else {
        console.error("API error:", responseData.message);
        setContracts([]);
        setTotalItems(0);
        setNotification({
          open: true,
          message: `Lỗi khi tải dữ liệu: ${responseData.message}`,
          severity: "error",
        });
      }
    } catch (error: any) {
      console.error("Lỗi khi tải danh sách hợp đồng:", error);
      setContracts([]);
      setTotalItems(0);
      setNotification({
        open: true,
        message: `Lỗi kết nối: ${error.message}`,
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContracts(page, pageSize, searchFilters);
  }, [page, pageSize]);

  const handleSearch = async (): Promise<void> => {
    setSearchLoading(true);
    setPage(1);
    await fetchContracts(1, pageSize, searchFilters);
    setSearchLoading(false);
  };

  const handleFilterChange = (newFilters: Record<string, any>): void => {
    setSearchFilters(newFilters as SearchFilters);
  };

  const handlePageChange = (newPage: number): void => {
    setPage(newPage);
  };

  const handlePageSizeChange = (newSize: number): void => {
    setPageSize(newSize);
    setPage(1);
  };

  const handleSort = (columnId: string): void => {
    if (sortColumn === columnId) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(columnId);
      setSortDirection("asc");
    }
  };

  const handleEdit = (contract: MappedContract): void => {
    openModal("edit", contract);
  };

  const handleDelete = (contract: MappedContract): void => {
    openModal("delete", contract);
  };

  // Hàm xử lý khi nhấn Edit từ Detail modal
  const handleEditFromDetail = (contract: MappedContract) => {
    closeModal();
    setTimeout(() => {
      openModal("edit", contract);
    }, 100);
  };

  // Hàm xử lý khi nhấn Delete từ Detail modal
  const handleDeleteFromDetail = (contract: MappedContract) => {
    closeModal();
    setTimeout(() => {
      openModal("delete", contract);
    }, 100);
  };

  // Các hàm xử lý thành công
  const handleCreateSuccess = () => {
    fetchContracts(page, pageSize, searchFilters);
    setNotification({
      open: true,
      message: "Tạo hợp đồng mới thành công!",
      severity: "success",
    });
  };

  const handleEditSuccess = () => {
    fetchContracts(page, pageSize, searchFilters);
    setNotification({
      open: true,
      message: "Cập nhật hợp đồng thành công!",
      severity: "success",
    });
  };

  const handleDeleteSuccess = () => {
    fetchContracts(page, pageSize, searchFilters);
    setNotification({
      open: true,
      message: "Xóa hợp đồng thành công!",
      severity: "success",
    });
  };

  const handleExport = async (): Promise<void> => {
    try {
      const response = await employeeContractApi.exportContracts();

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `hop-dong-${new Date().toISOString().split("T")[0]}.xlsx`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();

      setNotification({
        open: true,
        message: "Đã xuất file thành công",
        severity: "success",
      });
    } catch (error: any) {
      console.error("Lỗi khi xuất file:", error);
      setNotification({
        open: true,
        message: `Lỗi khi xuất file: ${error.message}`,
        severity: "error",
      });
    }
  };

  const toolbarActions: React.ReactNode = (
    <>
      <Button variant="outlined" startIcon={<Upload />} size="medium">
        Nhập file
      </Button>
      <Button
        variant="outlined"
        startIcon={<Download />}
        size="medium"
        onClick={handleExport}
      >
        Xuất file
      </Button>
      <Button
        variant="contained"
        startIcon={<Add />}
        size="medium"
        onClick={() => openModal("add")}
      >
        Thêm hợp đồng
      </Button>
    </>
  );

  const handleCloseNotification = () => {
    setNotification((prev) => ({ ...prev, open: false }));
  };

  if (loading && page === 1) {
    return <Box className="contract-loading">Đang tải dữ liệu hợp đồng...</Box>;
  }

  return (
    <Box className="contract-container">
      <ContractToolbar actions={toolbarActions} />
      <Box sx={{ paddingLeft: 2, paddingRight: 2 }}>
        <ContractSearchFilter
          filters={searchFilters}
          onFilterChange={handleFilterChange}
          onSearch={handleSearch}
          loading={searchLoading}
          departments={[]}
          positions={[]}
          contractTypes={[]}
          statusOptions={[]}
        />
      </Box>
      <Box className="contract-content">
        <Box className="contract-main">
          <ContractTable
            data={contracts}
            page={page}
            pageSize={pageSize}
            total={totalItems}
            loading={loading}
            sortColumn={sortColumn || undefined}
            sortDirection={sortDirection}
            onSort={handleSort}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onRowClick={handleRowClick}
          />
        </Box>
      </Box>

      {/* EnhancedPagination được đặt ở đây */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "flex-end",
          backgroundColor: "#fff",
          borderTop: "1px solid #e5e7eb",
        }}
      >
        <EnhancedPagination
          current={page}
          pageSize={pageSize}
          total={totalItems}
          showSizeChanger={true}
          showQuickJumper={true}
          showTotal={true}
          showPageControls={false}
          showPageSizeSelector={true}
          pageSizeOptions={["10", "20", "50", "100"]}
          size="default"
          simple={false}
          disabled={loading}
          align="space-between"
          theme="default"
          onPageChange={(newPage, newSize) => {
            if (newPage !== page) {
              onPageChange(newPage);
            }
            if (newSize && newSize !== pageSize) {
              onPageSizeChange(newSize);
            }
          }}
          onShowSizeChange={(current, newSize) => {
            onPageSizeChange(newSize);
            onPageChange(1);
          }}
        />
      </Box>

      {/* Modal xem chi tiết */}
      <ContractDetailModal
        open={activeModal === "detail"}
        setOpen={(open) => !open && closeModal()}
        contract={selectedContract}
        onEdit={handleEditFromDetail}
        onDelete={handleDeleteFromDetail}
        onReload={() => fetchContracts(page, pageSize, searchFilters)}
      />

      {/* Modal thêm mới */}
      <ContractAddModal
        open={activeModal === "add"}
        setOpen={(open) => !open && closeModal()}
        onReload={() => {
          closeModal();
          handleCreateSuccess();
        }}
      />

      {/* Modal chỉnh sửa */}
      <ContractEditModal
        open={activeModal === "edit"}
        setOpen={(open) => !open && closeModal()}
        contract={selectedContract}
        onReload={() => {
          closeModal();
          handleEditSuccess();
        }}
      />

      {/* Modal xóa */}
      <ContractDeleteModal
        open={activeModal === "delete"}
        setOpen={(open) => !open && closeModal()}
        contract={selectedContract}
        onSuccess={() => {
          closeModal();
          handleDeleteSuccess();
        }}
      />

      {/* Notification Snackbar */}
      <Snackbar
        open={notification.open}
        autoHideDuration={6000}
        onClose={handleCloseNotification}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseNotification}
          severity={notification.severity}
          variant="filled"
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

// src/pages/employees/components/DocumentManagement.tsx
import { useEffect, useMemo, useState } from "react";
import { Box, Card, CardContent, Typography, Button } from "@mui/material";
import { Add, Download, Upload, Description } from "@mui/icons-material";
import PaginationComponent from "../../../components/pagination";
import TableComponent from "../../../components/table";

import "./DocumentManagement.css";
import DocumentToolbar from "./components/DocumentToolbar";
import DocumentSearchFilter from "./components/DocumentSearchFilter";

interface MappedDocument {
  stt: number;
  documentId: string;
  documentName: string;
  employeeId: string;
  fullName: string;
  department: string;
  documentType: string;
  fileType: string;
  fileSize: string;
  uploadDate: string;
  status: string;
  uploadBy: string;
  description: string;
}

interface SearchFilters {
  documentName: string;
  employeeName: string;
  department: string;
  documentType: string;
  status: string;
}

// Mock data - Dữ liệu mẫu
const mockDocumentsData = [
  {
    id: 1,
    documentCode: "TL001",
    name: "Hợp đồng lao động chính thức",
    description: "Hợp đồng lao động ký ngày 15/01/2024",
    type: "Hợp đồng",
    fileType: "pdf",
    fileSize: 2048576,
    uploadDate: "2024-01-15T00:00:00Z",
    status: "active",
    employeeId: 1,
    employee: {
      id: 1,
      employeeCode: "NV001",
      fullName: "Nguyễn Văn A",
      department: { id: 1, name: "Mobile" },
      position: { id: 1, name: "Senior Developer" },
    },
    uploadedBy: {
      id: 1,
      fullName: "Quản trị viên",
    },
  },
  {
    id: 2,
    documentCode: "TL002",
    name: "Bằng Đại học Bách Khoa",
    description: "Bằng cử nhân Công nghệ Thông tin",
    type: "Bằng cấp",
    fileType: "jpg",
    fileSize: 1548576,
    uploadDate: "2024-01-16T00:00:00Z",
    status: "active",
    employeeId: 1,
    employee: {
      id: 1,
      employeeCode: "NV001",
      fullName: "Nguyễn Văn A",
      department: { id: 1, name: "Mobile" },
      position: { id: 1, name: "Senior Developer" },
    },
    uploadedBy: {
      id: 1,
      fullName: "Quản trị viên",
    },
  },
  {
    id: 3,
    documentCode: "TL003",
    name: "CV ứng tuyển vị trí Designer",
    description: "CV gửi ngày 10/01/2024",
    type: "CV",
    fileType: "docx",
    fileSize: 512576,
    uploadDate: "2024-01-10T00:00:00Z",
    status: "active",
    employeeId: 2,
    employee: {
      id: 2,
      employeeCode: "NV002",
      fullName: "Trần Thị B",
      department: { id: 2, name: "Design" },
      position: { id: 2, name: "UI/UX Designer" },
    },
    uploadedBy: {
      id: 1,
      fullName: "Quản trị viên",
    },
  },
  {
    id: 4,
    documentCode: "TL004",
    name: "Chứng chỉ TOEIC 850",
    description: "Chứng chỉ tiếng Anh",
    type: "Chứng chỉ",
    fileType: "pdf",
    fileSize: 1024576,
    uploadDate: "2024-01-18T00:00:00Z",
    status: "active",
    employeeId: 3,
    employee: {
      id: 3,
      employeeCode: "NV003",
      fullName: "Lê Văn C",
      department: { id: 3, name: "Web" },
      position: { id: 3, name: "Frontend Developer" },
    },
    uploadedBy: {
      id: 1,
      fullName: "Quản trị viên",
    },
  },
  {
    id: 5,
    documentCode: "TL005",
    name: "Quyết định tăng lương",
    description: "Quyết định số 15/QĐ-HR",
    type: "Quyết định",
    fileType: "pdf",
    fileSize: 864576,
    uploadDate: "2024-01-20T00:00:00Z",
    status: "pending",
    employeeId: 4,
    employee: {
      id: 4,
      employeeCode: "NV004",
      fullName: "Phạm Thị D",
      department: { id: 4, name: "Marketing" },
      position: { id: 4, name: "Marketing Manager" },
    },
    uploadedBy: {
      id: 1,
      fullName: "Quản trị viên",
    },
  },
  {
    id: 6,
    documentCode: "TL006",
    name: "Báo cáo công việc tháng 1",
    description: "Báo cáo tổng kết tháng 1/2024",
    type: "Báo cáo",
    fileType: "xlsx",
    fileSize: 312576,
    uploadDate: "2024-01-31T00:00:00Z",
    status: "active",
    employeeId: 5,
    employee: {
      id: 5,
      employeeCode: "NV005",
      fullName: "Hoàng Văn E",
      department: { id: 1, name: "Mobile" },
      position: { id: 5, name: "Junior Developer" },
    },
    uploadedBy: {
      id: 1,
      fullName: "Quản trị viên",
    },
  },
  {
    id: 7,
    documentCode: "TL007",
    name: "Hợp đồng thử việc",
    description: "Hợp đồng thử việc 2 tháng",
    type: "Hợp đồng",
    fileType: "pdf",
    fileSize: 1958576,
    uploadDate: "2024-01-05T00:00:00Z",
    status: "expired",
    employeeId: 6,
    employee: {
      id: 6,
      employeeCode: "NV006",
      fullName: "Mai Thị F",
      department: { id: 5, name: "Game" },
      position: { id: 6, name: "Game Developer" },
    },
    uploadedBy: {
      id: 1,
      fullName: "Quản trị viên",
    },
  },
  {
    id: 8,
    documentCode: "TL008",
    name: "Chứng chỉ AWS",
    description: "AWS Solutions Architect",
    type: "Chứng chỉ",
    fileType: "pdf",
    fileSize: 2848576,
    uploadDate: "2024-01-25T00:00:00Z",
    status: "active",
    employeeId: 7,
    employee: {
      id: 7,
      employeeCode: "NV007",
      fullName: "Vũ Văn G",
      department: { id: 3, name: "Web" },
      position: { id: 7, name: "Backend Developer" },
    },
    uploadedBy: {
      id: 1,
      fullName: "Quản trị viên",
    },
  },
  {
    id: 9,
    documentCode: "TL009",
    name: "Đề xuất dự án mới",
    description: "Đề xuất dự án Mobile App",
    type: "Khác",
    fileType: "pptx",
    fileSize: 4124576,
    uploadDate: "2024-01-22T00:00:00Z",
    status: "pending",
    employeeId: 8,
    employee: {
      id: 8,
      employeeCode: "NV008",
      fullName: "Đặng Thị H",
      department: { id: 1, name: "Mobile" },
      position: { id: 8, name: "Product Manager" },
    },
    uploadedBy: {
      id: 1,
      fullName: "Quản trị viên",
    },
  },
  {
    id: 10,
    documentCode: "TL010",
    name: "Biên bản họp",
    description: "Biên bản họp tuần",
    type: "Khác",
    fileType: "docx",
    fileSize: 256576,
    uploadDate: "2024-01-28T00:00:00Z",
    status: "active",
    employeeId: 9,
    employee: {
      id: 9,
      employeeCode: "NV009",
      fullName: "Ngô Văn I",
      department: { id: 2, name: "Design" },
      position: { id: 9, name: "Graphic Designer" },
    },
    uploadedBy: {
      id: 1,
      fullName: "Quản trị viên",
    },
  },
];

export default function DocumentManagement() {
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [open, setOpen] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [documents, setDocuments] = useState<MappedDocument[]>([]);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [openDetail, setOpenDetail] = useState<boolean>(false);
  const [selectedDocument, setSelectedDocument] =
    useState<MappedDocument | null>(null);
  const [searchFilters, setSearchFilters] = useState<SearchFilters>({
    documentName: "",
    employeeName: "",
    department: "",
    documentType: "",
    status: "",
  });
  const [searchLoading, setSearchLoading] = useState<boolean>(false);

  const departments: string[] = [
    "Mobile",
    "Game",
    "Web",
    "Design",
    "Marketing",
  ];
  const documentTypes: string[] = [
    "Hợp đồng",
    "CV",
    "Bằng cấp",
    "Chứng chỉ",
    "Quyết định",
    "Báo cáo",
    "Khác",
  ];
  const statusOptions: string[] = [
    "Đang hiệu lực",
    "Hết hiệu lực",
    "Chờ duyệt",
    "Đã từ chối",
  ];

  const columns = [
    { id: "stt", label: "STT", sortable: true, width: 80 },
    { id: "documentId", label: "Mã tài liệu", sortable: true, width: 140 },
    { id: "documentName", label: "Tên tài liệu", sortable: true, width: 250 },
    { id: "employeeId", label: "Mã NV", sortable: true, width: 100 },
    { id: "fullName", label: "Nhân viên", sortable: true, width: 200 },
    { id: "department", label: "Phòng ban", sortable: true, width: 150 },
    { id: "documentType", label: "Loại tài liệu", sortable: true, width: 150 },
    { id: "fileType", label: "Định dạng", sortable: true, width: 100 },
    { id: "fileSize", label: "Kích thước", sortable: true, width: 120 },
    { id: "uploadDate", label: "Ngày upload", sortable: true, width: 130 },
    { id: "status", label: "Trạng thái", sortable: true, width: 120 },
    { id: "uploadBy", label: "Người upload", sortable: true, width: 150 },
    { id: "actions", label: "Thao tác", sortable: false, width: 200 },
  ];

  const handleRowClick = (document: MappedDocument): void => {
    setSelectedDocument(document);
    setOpenDetail(true);
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const mapDocuments = (data: any[]): MappedDocument[] => {
    return data.map((item, index) => ({
      stt: (page - 1) * pageSize + index + 1,
      documentId:
        item.documentCode || `TL${item.id.toString().padStart(3, "0")}`,
      documentName: item.name || "Chưa có tên",
      employeeId:
        item.employee?.employeeCode ||
        `NV${item.employeeId.toString().padStart(3, "0")}`,
      fullName: item.employee?.fullName || "Chưa cập nhật",
      department: item.employee?.department?.name || "Chưa cập nhật",
      documentType: item.type || "Chưa cập nhật",
      fileType: item.fileType?.toUpperCase() || "Không xác định",
      fileSize: item.fileSize ? formatFileSize(item.fileSize) : "0 Bytes",
      uploadDate: item.uploadDate
        ? new Date(item.uploadDate).toLocaleDateString("vi-VN")
        : "Chưa cập nhật",
      status:
        item.status === "active"
          ? "Đang hiệu lực"
          : item.status === "expired"
          ? "Hết hiệu lực"
          : item.status === "pending"
          ? "Chờ duyệt"
          : "Đã từ chối",
      uploadBy: item.uploadedBy?.fullName || "Chưa cập nhật",
      description: item.description || "Không có mô tả",
    }));
  };

  // Sửa lại: Sử dụng mock data thay vì gọi API
  const fetchDocuments = async (
    page: number,
    size: number,
    filters: Partial<SearchFilters> = {}
  ): Promise<void> => {
    setLoading(true);
    try {
      // Giả lập delay API call
      await new Promise((resolve) => setTimeout(resolve, 500));

      let filteredData = [...mockDocumentsData];

      // Áp dụng filters
      if (filters.documentName) {
        filteredData = filteredData.filter((doc) =>
          doc.name.toLowerCase().includes(filters.documentName!.toLowerCase())
        );
      }

      if (filters.employeeName) {
        filteredData = filteredData.filter((doc) =>
          doc.employee.fullName
            .toLowerCase()
            .includes(filters.employeeName!.toLowerCase())
        );
      }

      if (filters.department) {
        filteredData = filteredData.filter(
          (doc) => doc.employee.department.name === filters.department
        );
      }

      if (filters.documentType) {
        filteredData = filteredData.filter(
          (doc) => doc.type === filters.documentType
        );
      }

      if (filters.status) {
        const statusMap: { [key: string]: string } = {
          "Đang hiệu lực": "active",
          "Hết hiệu lực": "expired",
          "Chờ duyệt": "pending",
          "Đã từ chối": "rejected",
        };
        filteredData = filteredData.filter(
          (doc) => doc.status === statusMap[filters.status!]
        );
      }

      // Phân trang
      const startIndex = (page - 1) * size;
      const endIndex = startIndex + size;
      const paginatedData = filteredData.slice(startIndex, endIndex);

      const mappedData = mapDocuments(paginatedData);
      setDocuments(mappedData);
      setTotalItems(filteredData.length);
    } catch (error) {
      console.error("Lỗi khi tải danh sách tài liệu:", error);
      setDocuments([]);
      setTotalItems(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments(page, pageSize, searchFilters);
  }, [page, pageSize]);

  const handleSearch = async (): Promise<void> => {
    setSearchLoading(true);
    setPage(1);
    await fetchDocuments(1, pageSize, searchFilters);
    setSearchLoading(false);
  };

  const handleFilterChange = (newFilters: Record<string, any>): void => {
    setSearchFilters(newFilters as SearchFilters);
  };

  const handlePageChange = (newPage: number): void => {
    setPage(newPage);
  };

  const sortedDocuments = useMemo((): MappedDocument[] => {
    const data = [...documents];
    if (sortColumn) {
      data.sort((a: MappedDocument, b: MappedDocument) => {
        const isAsc = sortDirection === "asc";
        const aValue = a[sortColumn as keyof MappedDocument];
        const bValue = b[sortColumn as keyof MappedDocument];

        if (aValue < bValue) return isAsc ? -1 : 1;
        if (aValue > bValue) return isAsc ? 1 : -1;
        return 0;
      });
    }
    return data;
  }, [documents, sortColumn, sortDirection]);

  const handleSort = (columnId: string): void => {
    if (sortColumn === columnId) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(columnId);
      setSortDirection("asc");
    }
  };

  const handleEdit = (document: MappedDocument): void => {
    console.log("Sửa tài liệu:", document);
    setOpen(true);
  };

  // Sửa lại: Mock download function
  const handleDownload = async (document: MappedDocument): Promise<void> => {
    try {
      // Giả lập download
      await new Promise((resolve) => setTimeout(resolve, 1000));
      console.log("Đã tải xuống tài liệu:", document.documentName);
      alert(`Đã bắt đầu tải xuống: ${document.documentName}`);
    } catch (error) {
      console.error("Lỗi khi tải xuống tài liệu:", error);
      alert("Không thể tải xuống tài liệu. Vui lòng thử lại!");
    }
  };

  // Sửa lại: Mock delete function
  const handleDelete = async (document: MappedDocument): Promise<void> => {
    if (
      window.confirm(
        `Bạn có chắc muốn xóa tài liệu "${document.documentName}"?`
      )
    ) {
      try {
        // Giả lập xóa
        await new Promise((resolve) => setTimeout(resolve, 500));
        console.log("Đã xóa tài liệu:", document.documentName);

        // Reload danh sách
        fetchDocuments(page, pageSize, searchFilters);
        alert("Xóa tài liệu thành công!");
      } catch (error) {
        console.error("Lỗi khi xóa tài liệu:", error);
        alert("Không thể xóa tài liệu. Vui lòng thử lại!");
      }
    }
  };

  const handleCreateSuccess = () => {
    fetchDocuments(page, pageSize, searchFilters);
  };

  const toolbarActions: React.ReactNode = (
    <>
      <Button variant="outlined" startIcon={<Upload />} size="medium">
        Upload file
      </Button>
      <Button variant="outlined" startIcon={<Download />} size="medium">
        Download All
      </Button>
      <Button
        variant="contained"
        startIcon={<Add />}
        size="medium"
        onClick={() => setOpen(true)}
      >
        Thêm tài liệu
      </Button>
    </>
  );

  if (loading && page === 1) {
    return <Box className="document-loading">Đang tải dữ liệu tài liệu...</Box>;
  }

  return (
    <Box className="document-container">
      <DocumentToolbar title="Quản lý tài liệu" actions={toolbarActions} />

      <DocumentSearchFilter
        filters={searchFilters}
        onFilterChange={handleFilterChange}
        onSearch={handleSearch}
        loading={searchLoading}
        departments={departments}
        documentTypes={documentTypes}
        statusOptions={statusOptions}
      />

      <Box className="document-content">
        <Box className="document-main">
          <Box className="document-layout">
            <Box className="document-table-container">
              <TableComponent
                columns={columns}
                data={sortedDocuments}
                sortColumn={sortColumn || undefined}
                sortDirection={sortDirection}
                onSort={handleSort}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onRowClick={handleRowClick}
                onDownload={handleDownload}
                style={{ minWidth: "1600px" }}
              />
            </Box>

            <Box className="document-pagination">
              <PaginationComponent
                page={page}
                pageSize={pageSize}
                total={totalItems}
                onChange={handlePageChange}
              />
            </Box>
          </Box>
        </Box>
      </Box>

      {/* <DocumentAddModal
        open={open}
        setOpen={setOpen}
        onReload={handleCreateSuccess}
      />

      <DocumentDetailModal
        open={openDetail}
        setOpen={setOpenDetail}
        document={selectedDocument}
      /> */}
    </Box>
  );
}

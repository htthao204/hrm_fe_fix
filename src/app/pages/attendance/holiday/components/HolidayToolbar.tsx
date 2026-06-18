// src/pages/holiday/components/HolidayToolbar.tsx
import { useRef } from "react";
import PageToolbar from "../../../../components/PageToolbar";
import { Button } from "@mui/material";
import { Add, Download, Upload } from "@mui/icons-material";
import {
  handleExcelExport,
  handleExcelImport,
  handleTemplateDownload,
} from "../../../../../api/holidayApi";

interface Props {
  onAdd: () => void;
  onImportComplete?: (result: any) => void;
  selectedYear?: number;
}

export default function HolidayToolbar({
  onAdd,
  onImportComplete,
  selectedYear,
}: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Xử lý xuất file Excel
  const handleExport = async () => {
    try {
      const filters: any = {};
      if (selectedYear) {
        filters.year = selectedYear;
      }

      const result = await handleExcelExport(filters);

      if (result.success) {
        console.log("Xuất file Excel thành công");
      } else {
        console.error("Lỗi xuất file:", result.message);
      }
    } catch (error) {
      console.error("Lỗi xuất file Excel:", error);
    }
  };

  // Xử lý tải template
  const handleDownloadTemplate = async () => {
    try {
      const result = await handleTemplateDownload();
      if (result.success) {
        console.log("Tải template thành công");
      } else {
        console.error("Lỗi tải template:", result.message);
      }
    } catch (error) {
      console.error("Lỗi tải template:", error);
    }
  };

  // Xử lý chọn file để import
  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  // Xử lý khi file được chọn
  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Kiểm tra định dạng file
    if (!file.name.endsWith(".xlsx") && !file.name.endsWith(".xls")) {
      alert("Vui lòng chọn file Excel (.xlsx hoặc .xls)");
      return;
    }

    try {
      const result = await handleExcelImport(file);

      if (result.success) {
        console.log("Import thành công:", result.data);
        // Gọi callback nếu có
        if (onImportComplete) {
          onImportComplete(result);
        }
        // Có thể thêm thông báo thành công ở đây
        alert(
          `Import thành công! ${
            result.data?.success || 0
          } bản ghi đã được thêm/cập nhật.`
        );
      } else {
        console.error("Lỗi import:", result.message);
        alert(`Lỗi import: ${result.message}`);
      }
    } catch (error) {
      console.error("Lỗi import file:", error);
      alert("Lỗi import file. Vui lòng thử lại.");
    } finally {
      // Reset input file
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const actions = (
    <>
      {/* Input file ẩn cho import */}
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: "none" }}
        accept=".xlsx,.xls"
        onChange={handleFileChange}
      />

      <Button
        variant="outlined"
        startIcon={<Upload />}
        size="medium"
        onClick={handleImportClick}
      >
        Nhập file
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
        variant="outlined"
        startIcon={<Download />}
        size="medium"
        onClick={handleExport}
      >
        Xuất file
      </Button>

      <Button variant="contained" startIcon={<Add />} onClick={onAdd}>
        Thêm ngày lễ
      </Button>
    </>
  );

  return (
    <PageToolbar
      breadcrumbs={[
        { label: "Trang chủ", href: "/" },
        { label: "Chấm công", href: "/attendance" },
        { label: "Ngày lễ", active: true },
      ]}
      actions={actions}
    />
  );
}

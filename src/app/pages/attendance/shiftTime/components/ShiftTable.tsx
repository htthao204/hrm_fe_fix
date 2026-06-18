import { useMemo, useState } from "react";
import { Box, Checkbox, Typography } from "@mui/material";
import TableComponent from "../../../../components/table";
import EnhancedPagination from "../../../../components/EnhancedPagination"; // ĐÃ THAY ĐỔI
import { columns } from "../data-tmpl/data";
import type { WorkShift } from "../../../../../types/shiftTypes";
import "../ShiftPage.css";

interface ShiftTableProps {
  data: WorkShift[];
  page: number;
  pageSize: number;
  total: number;
  onEdit: (row: WorkShift) => void;
  onDelete: (row: WorkShift) => void;
  onPageChange: (page: number, pageSize?: number) => void; // ĐÃ CẬP NHẬT
  onPageSizeChange: (size: number) => void;
  selectedRows: string[];
  onSelectedRowsChange: (rows: string[]) => void;
}

export default function ShiftTable({
  data,
  page,
  pageSize,
  total,
  onEdit,
  onDelete,
  onPageChange,
  onPageSizeChange,
  selectedRows,
  onSelectedRowsChange,
}: ShiftTableProps) {
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  // Thêm STT vào data
  const dataWithSTT = useMemo((): WorkShift[] => {
    return data.map((item, index) => ({
      ...item,
      stt: (page - 1) * pageSize + index + 1,
    }));
  }, [data, page, pageSize]);

  // Sắp xếp
  const sortedData = useMemo((): WorkShift[] => {
    let list = [...dataWithSTT];
    if (sortColumn) {
      list.sort((a: WorkShift, b: WorkShift) => {
        const isAsc = sortDirection === "asc";
        const aValue = a[sortColumn as keyof WorkShift];
        const bValue = b[sortColumn as keyof WorkShift];

        if (aValue < bValue) return isAsc ? -1 : 1;
        if (aValue > bValue) return isAsc ? 1 : -1;
        return 0;
      });
    }
    return list;
  }, [dataWithSTT, sortColumn, sortDirection]);

  const handleSort = (columnId: string): void => {
    if (sortColumn === columnId) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(columnId);
      setSortDirection("asc");
    }
  };

  // Xử lý chọn tất cả
  const handleSelectAll = (checked: boolean): void => {
    if (checked) {
      const allIds = sortedData.map((row) => row.id);
      onSelectedRowsChange(allIds);
    } else {
      onSelectedRowsChange([]);
    }
  };

  // Xử lý chọn một hàng
  const handleSelectRow = (id: string, checked: boolean): void => {
    if (checked) {
      onSelectedRowsChange([...selectedRows, id]);
    } else {
      onSelectedRowsChange(selectedRows.filter((rowId) => rowId !== id));
    }
  };

  // Kiểm tra xem tất cả có được chọn không
  const isAllSelected =
    sortedData.length > 0 && selectedRows.length === sortedData.length;

  // Kiểm tra xem một hàng có được chọn không
  const isRowSelected = (id: string): boolean => {
    return selectedRows.includes(id);
  };

  // 🟪 CẬP NHẬT: Xử lý thay đổi trang và kích thước trang với EnhancedPagination
  const handleEnhancedPageChange = (newPage: number, newPageSize?: number) => {
    onPageChange(newPage, newPageSize);
  };

  // 🟪 CẬP NHẬT: Xử lý thay đổi kích thước trang
  const handleShowSizeChange = (current: number, size: number) => {
    onPageSizeChange(size);
  };

  // Thêm cột checkbox và STT vào columns
  const enhancedColumns = useMemo(() => {
    const selectionColumn = {
      id: "selection",
      label: (
        <Checkbox
          checked={isAllSelected}
          indeterminate={!isAllSelected && selectedRows.length > 0}
          onChange={(e) => handleSelectAll(e.target.checked)}
          color="primary"
        />
      ),
      minWidth: 60,
      align: "center" as const,
      render: (_: any, row: WorkShift) => (
        <Checkbox
          checked={isRowSelected(row.id)}
          onChange={(e) => handleSelectRow(row.id, e.target.checked)}
          color="primary"
          onClick={(e) => e.stopPropagation()}
        />
      ),
    };

    const sttColumn = {
      id: "stt",
      label: "STT",
      minWidth: 60,
      align: "center" as const,
      render: (_: any, row: WorkShift) => (
        <Typography variant="body2" color="text.secondary">
          {row.stt}
        </Typography>
      ),
    };

    return [selectionColumn, sttColumn, ...columns];
  }, [columns, isAllSelected, selectedRows.length]);

  return (
    <Box>
      <Box className="shift-table-container">
        <TableComponent
          columns={enhancedColumns}
          data={sortedData}
          sortColumn={sortColumn || undefined}
          sortDirection={sortDirection}
          onSort={handleSort}
          onEdit={onEdit}
          onDelete={onDelete}
          style={{ minWidth: "1000px", minHeight: "500px" }}
        />
      </Box>

      <Box sx={{ display: "flex", justifyContent: "flex-end", pr: 2, pb: 2 }}>
        <EnhancedPagination
          current={page}
          pageSize={pageSize}
          total={total}
          onPageChange={handleEnhancedPageChange}
          onShowSizeChange={handleShowSizeChange}
          theme="default"
        />
      </Box>
    </Box>
  );
}

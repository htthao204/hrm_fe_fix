import React from "react";
import TableHeader, { type Column } from "./table-header";

type TableComponentProps = {
  columns: Column[];
  data: Record<string, any>[];
  sortColumn?: string;
  sortDirection?: "asc" | "desc";
  onSort?: (columnId: string) => void;
  onEdit?: (row: Record<string, any>) => void;
  onDelete?: (row: Record<string, any>) => void;
  onViewDetail?: (row: Record<string, any>) => void;
  onRowClick?: (row: Record<string, any>) => void;
  style?: React.CSSProperties;
  emptyMessage?: string;
  selectedRows?: string[] | number[];
  onSelectRow?: (rowId: string | number) => void;
  onSelectAll?: (selected: boolean) => void;
  selectable?: boolean;
  rowKey?: string;
  className?: string;
  tableClassName?: string;
};

export default function TableComponent({
  columns,
  data,
  sortColumn,
  sortDirection,
  onSort,
  onEdit,
  onDelete,
  onViewDetail,
  onRowClick,
  style = {},
  emptyMessage = "Không có dữ liệu",
  selectedRows = [],
  onSelectRow,
  onSelectAll,
  selectable = false,
  rowKey = "id",
  className = "",
  tableClassName = "",
}: TableComponentProps) {
  const defaultStyle: React.CSSProperties = {
    width: "100%",
    height: "100%",
    border: "1px solid #e0e0e0",
    borderRadius: "8px",
    overflow: "hidden",
    minHeight: "500px",
    display: "flex",
    flexDirection: "column",
  };

  // Kiểm tra xem tất cả hàng có được chọn không
  const allSelected = data.length > 0 && selectedRows.length === data.length;
  // Kiểm tra xem có hàng nào được chọn không
  const someSelected =
    selectedRows.length > 0 && selectedRows.length < data.length;

  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    onSelectAll?.(event.target.checked);
  };

  const handleSelectRow = (rowId: string | number) => {
    onSelectRow?.(rowId);
  };

  const renderCellContent = (
    col: Column,
    row: Record<string, any>,
    rowIndex: number
  ) => {
    // Sử dụng render function nếu có
    if (col.render) {
      return col.render(row[col.id], row, rowIndex);
    }

    // Xử lý các trường đặc biệt
    switch (col.id) {
      case "stt":
        return (rowIndex + 1).toString();
      case "select":
        if (!selectable) return null;
        return (
          <div style={{ display: "flex", justifyContent: "center" }}>
            <input
              type="checkbox"
              checked={selectedRows.includes(row[rowKey])}
              onChange={() => handleSelectRow(row[rowKey])}
              onClick={(e) => e.stopPropagation()}
              style={{ cursor: "pointer" }}
            />
          </div>
        );
      case "actions":
        return (
          <div
            style={{ display: "flex", gap: "8px", justifyContent: "center" }}
          >
            {onViewDetail && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onViewDetail(row);
                }}
                style={{
                  padding: "4px 8px",
                  backgroundColor: "#1890ff",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                  fontSize: "12px",
                }}
                title="Xem chi tiết"
              >
                👁️
              </button>
            )}
            {onEdit && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(row);
                }}
                style={{
                  padding: "4px 8px",
                  backgroundColor: "#52c41a",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                  fontSize: "12px",
                }}
                title="Sửa"
              >
                ✏️
              </button>
            )}
            {onDelete && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(row);
                }}
                style={{
                  padding: "4px 8px",
                  backgroundColor: "#ff4d4f",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                  fontSize: "12px",
                }}
                title="Xóa"
              >
                🗑️
              </button>
            )}
          </div>
        );
      case "manager":
        return row.manager?.fullName || "Chưa có";
      case "status":
      case "is_active":
        const status = row[col.id];
        const statusValue =
          typeof status === "boolean"
            ? status
              ? "active"
              : "inactive"
            : status;

        const statusConfig = {
          active: {
            text: "Hoạt động",
            bgColor: "#f6ffed",
            color: "#52c41a",
            borderColor: "#b7eb8f",
          },
          inactive: {
            text: "Không hoạt động",
            bgColor: "#fff2f0",
            color: "#ff4d4f",
            borderColor: "#ffccc7",
          },
          pending: {
            text: "Đang chờ",
            bgColor: "#fff7e6",
            color: "#fa8c16",
            borderColor: "#ffd591",
          },
        };

        const config = statusConfig[
          statusValue as keyof typeof statusConfig
        ] || {
          text: statusValue || "Không xác định",
          bgColor: "#f0f0f0",
          color: "#666",
          borderColor: "#d9d9d9",
        };

        return (
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              padding: "4px 8px",
              borderRadius: "12px",
              fontSize: "12px",
              fontWeight: "500",
              backgroundColor: config.bgColor,
              color: config.color,
              border: `1px solid ${config.borderColor}`,
            }}
          >
            {config.text}
          </span>
        );
      case "createdAt":
      case "updatedAt":
        // Format date nếu là trường ngày tháng
        if (row[col.id]) {
          return new Date(row[col.id]).toLocaleDateString("vi-VN");
        }
        return "N/A";
      default:
        // Xử lý giá trị null/undefined
        const value = row[col.id];
        return value !== null && value !== undefined ? value.toString() : "N/A";
    }
  };

  // Thêm cột select nếu có selectable
  const displayColumns = selectable
    ? [
        {
          id: "select",
          label: "",
          align: "center" as const,
          sortable: false,
          minWidth: 80,
        },
        ...columns,
      ]
    : columns;

  return (
    <div
      className={className}
      style={{
        ...defaultStyle,
        ...style,
      }}
    >
      {/* Toàn bộ table trong một container scrollable */}
      <div
        style={{
          flex: 1,
          overflow: "auto",
          position: "relative",
        }}
      >
        <table
          className={tableClassName}
          style={{
            width: "100%",
            borderCollapse: "collapse",
            minWidth: "1200px",
            tableLayout: "fixed",
          }}
        >
          {/* Header với sticky positioning */}
          <TableHeader
            columns={displayColumns}
            sortColumn={sortColumn}
            sortDirection={sortDirection}
            onSort={onSort}
            selectable={selectable}
            allSelected={allSelected}
            someSelected={someSelected}
            onSelectAll={handleSelectAll}
            style={{
              position: "sticky",
              top: 0,
              zIndex: 10,
            }}
          />

          {/* Body */}
          <tbody>
            {data.length > 0 ? (
              data.map((row, rowIndex) => (
                <tr
                  key={row[rowKey] || rowIndex}
                  onClick={() => onRowClick && onRowClick(row)}
                  style={{
                    cursor: onRowClick ? "pointer" : "default",
                    backgroundColor: selectedRows.includes(row[rowKey])
                      ? "#e6f7ff"
                      : rowIndex % 2 === 0
                      ? "#ffffff"
                      : "#fafafa",
                    transition: "background-color 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor =
                      selectedRows.includes(row[rowKey])
                        ? "#d4edff"
                        : "#f5f5f5";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor =
                      selectedRows.includes(row[rowKey])
                        ? "#e6f7ff"
                        : rowIndex % 2 === 0
                        ? "#ffffff"
                        : "#fafafa";
                  }}
                >
                  {displayColumns.map((col) => (
                    <td
                      key={col.id}
                      style={{
                        textAlign: col.align || "left",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        fontSize: "14px",
                        fontWeight: "400",
                        textOverflow: "ellipsis",
                        minWidth: col.minWidth,
                        maxWidth: col.maxWidth,
                        padding: "5px 5px",
                        borderBottom: "1px solid #f0f0f0",
                        borderRight: "1px solid #f0f0f0",
                        height: "40px",
                      }}
                    >
                      {renderCellContent(col, row, rowIndex)}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={displayColumns.length}
                  style={{
                    padding: "40px 16px",
                    color: "#666",
                    fontStyle: "italic",
                    fontSize: "16px",
                    textAlign: "center",
                    borderBottom: "1px solid #f0f0f0",
                    height: "200px",
                  }}
                >
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

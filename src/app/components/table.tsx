import React, { useState, useRef, useEffect } from "react";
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
  resizable?: boolean; // Thêm prop mới để bật/tắt resize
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
  resizable = true, // Mặc định bật resize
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

  // State cho kích thước cột
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>({});
  const [isResizing, setIsResizing] = useState<string | null>(null);
  const [startX, setStartX] = useState(0);
  const [startWidth, setStartWidth] = useState(0);

  const tableRef = useRef<HTMLTableElement>(null);

  // Khởi tạo kích thước cột từ props hoặc mặc định
  useEffect(() => {
    const initialWidths: Record<string, number> = {};
    columns.forEach((col) => {
      initialWidths[col.id] = col.minWidth || 150; // Giá trị mặc định
    });
    setColumnWidths(initialWidths);
  }, [columns]);

  const allSelected = data.length > 0 && selectedRows.length === data.length;
  const someSelected =
    selectedRows.length > 0 && selectedRows.length < data.length;

  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    onSelectAll?.(event.target.checked);
  };

  const handleSelectRow = (rowId: string | number) => {
    onSelectRow?.(rowId);
  };

  // Xử lý bắt đầu resize
  const handleResizeStart = (columnId: string, e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(columnId);
    setStartX(e.clientX);
    setStartWidth(columnWidths[columnId] || 150);

    // Thêm event listeners cho toàn bộ document
    document.addEventListener("mousemove", handleResizeMove);
    document.addEventListener("mouseup", handleResizeEnd);
  };

  // Xử lý di chuyển khi resize
  const handleResizeMove = (e: MouseEvent) => {
    if (!isResizing) return;

    const delta = e.clientX - startX;
    const newWidth = Math.max(50, startWidth + delta); // Đảm bảo width tối thiểu 50px

    setColumnWidths((prev) => ({
      ...prev,
      [isResizing]: newWidth,
    }));
  };

  // Xử lý kết thúc resize
  const handleResizeEnd = () => {
    setIsResizing(null);

    // Xóa event listeners
    document.removeEventListener("mousemove", handleResizeMove);
    document.removeEventListener("mouseup", handleResizeEnd);
  };

  const renderCellContent = (
    col: Column,
    row: Record<string, any>,
    rowIndex: number
  ) => {
    if (col.render) {
      return col.render(row[col.id], row, rowIndex);
    }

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
        if (row[col.id]) {
          return new Date(row[col.id]).toLocaleDateString("vi-VN");
        }
        return "N/A";
      default:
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
          minWidth: 50,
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
        cursor: isResizing ? "col-resize" : "default",
        userSelect: isResizing ? "none" : "auto",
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
          ref={tableRef}
          className={tableClassName}
          style={{
            width: "100%",
            borderCollapse: "collapse",
            minWidth: "100%",
            tableLayout: "fixed",
          }}
        >
          {/* Header */}
          <thead>
            <tr style={{ backgroundColor: "#f5f5f5" }}>
              {displayColumns.map((col) => (
                <th
                  key={col.id}
                  style={{
                    width: columnWidths[col.id] || col.minWidth || 150,
                    minWidth: col.minWidth || 50,
                    maxWidth: col.maxWidth || undefined,
                    textAlign: col.align || "left",
                    borderRight: "1px solid #e0e0e0",
                    fontSize: "14px",
                    padding: "12px 8px",
                    fontWeight: "bold",
                    color: "#fff",
                    backgroundColor: "#3b61bf",
                    cursor: col.sortable ? "pointer" : "default",
                    userSelect: "none",
                    position: "sticky",
                    top: 0,
                    zIndex: 10,
                    boxSizing: "border-box",
                  }}
                  onClick={() => col.sortable && onSort?.(col.id)}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent:
                        col.align === "right"
                          ? "flex-end"
                          : col.align === "center"
                          ? "center"
                          : "flex-start",
                      gap: "4px",
                      position: "relative",
                    }}
                  >
                    {col.id === "select" && selectable ? (
                      <div
                        style={{ display: "flex", justifyContent: "center" }}
                      >
                        <input
                          type="checkbox"
                          checked={allSelected}
                          ref={(input) => {
                            if (input) {
                              input.indeterminate = someSelected;
                            }
                          }}
                          onChange={handleSelectAll}
                          style={{ cursor: "pointer" }}
                        />
                      </div>
                    ) : (
                      <>
                        <span
                          style={{
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          {col.label}
                        </span>
                        {col.sortable && (
                          <span
                            style={{ display: "flex", flexDirection: "column" }}
                          >
                            <span
                              style={{
                                fontSize: "10px",
                                color:
                                  sortColumn === col.id &&
                                  sortDirection === "asc"
                                    ? "#1890ff"
                                    : "#999",
                                lineHeight: "0.8",
                              }}
                            >
                              ↑
                            </span>
                            <span
                              style={{
                                fontSize: "10px",
                                color:
                                  sortColumn === col.id &&
                                  sortDirection === "desc"
                                    ? "#1890ff"
                                    : "#999",
                                lineHeight: "0.8",
                              }}
                            >
                              ↓
                            </span>
                          </span>
                        )}
                      </>
                    )}
                  </div>

                  {/* Resize Handler */}
                  {resizable && col.id !== "select" && col.id !== "actions" && (
                    <div
                      style={{
                        position: "absolute",
                        top: 0,
                        right: 0,
                        width: "8px",
                        height: "100%",
                        cursor: "col-resize",
                        backgroundColor:
                          isResizing === col.id ? "#1890ff" : "transparent",
                        opacity: isResizing === col.id ? 0.3 : 0,
                        transition: "background-color 0.2s",
                      }}
                      onMouseDown={(e) => handleResizeStart(col.id, e)}
                      onMouseEnter={() => {
                        if (!isResizing) {
                          const handler = e.currentTarget;
                          handler.style.opacity = "0.5";
                          handler.style.backgroundColor = "#1890ff";
                        }
                      }}
                      onMouseLeave={() => {
                        if (!isResizing) {
                          const handler = e.currentTarget;
                          handler.style.opacity = "0";
                          handler.style.backgroundColor = "transparent";
                        }
                      }}
                    />
                  )}
                </th>
              ))}
            </tr>
          </thead>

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
                        width: columnWidths[col.id] || col.minWidth || 150,
                        textAlign: col.align || "left",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        fontSize: "14px",
                        fontWeight: "400",
                        textOverflow: "ellipsis",
                        minWidth: col.minWidth || 50,
                        maxWidth: col.maxWidth || undefined,
                        padding: "12px 8px",
                        borderBottom: "1px solid #f0f0f0",
                        borderRight: "1px solid #f0f0f0",
                        height: "40px",
                        boxSizing: "border-box",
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

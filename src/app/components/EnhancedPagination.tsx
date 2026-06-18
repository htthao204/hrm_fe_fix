import React from "react";
import {
  Pagination,
  Space,
  Typography,
  Select,
  InputNumber,
  Button,
  Tooltip,
} from "antd";
import {
  LeftOutlined,
  RightOutlined,
  DoubleLeftOutlined,
  DoubleRightOutlined,
} from "@ant-design/icons";

const { Text } = Typography;
const { Option } = Select;

export interface EnhancedPaginationProps {
  // Core props
  current: number;
  pageSize: number;
  total: number;

  // Display options
  showSizeChanger?: boolean;
  showQuickJumper?: boolean;
  showTotal?:
    | boolean
    | ((total: number, range: [number, number]) => React.ReactNode);
  showPageControls?: boolean;
  showPageSizeSelector?: boolean;

  // Configuration
  pageSizeOptions?: string[];
  size?: "default" | "small";
  simple?: boolean;
  disabled?: boolean;
  align?: "left" | "center" | "right" | "space-between";
  theme?: "default" | "compact"; // Thêm theme option

  // Callbacks - SỬA TÊN PROP ĐỂ PHÙ HỢP
  onPageChange?: (page: number, pageSize: number) => void;
  onShowSizeChange?: (current: number, size: number) => void;

  // Style
  className?: string;
  style?: React.CSSProperties;
}

const EnhancedPagination: React.FC<EnhancedPaginationProps> = ({
  current,
  pageSize,
  total,
  showSizeChanger = true,
  showQuickJumper = true,
  showTotal = true,
  showPageControls = false,
  showPageSizeSelector = true,
  pageSizeOptions = ["10", "20", "50", "100"],
  size = "default",
  simple = false,
  disabled = false,
  align = "space-between",
  theme = "default",
  onPageChange, // Sử dụng tên mới
  onShowSizeChange,
  className,
  style,
}) => {
  const totalPages = Math.ceil(total / pageSize);

  const handleChange = (page: number, size?: number) => {
    onPageChange?.(page, size || pageSize);
  };

  const handleSizeChange = (newSize: number) => {
    onShowSizeChange?.(current, newSize);
  };

  const handleQuickJumper = (value: number | null) => {
    if (value && value > 0 && value <= totalPages) {
      handleChange(value);
    }
  };

  const defaultShowTotal = (total: number, range: [number, number]) => (
    <Space>
      <Text type="secondary">
        Hiển thị{" "}
        <Text strong>
          {range[0]}-{range[1]}
        </Text>{" "}
        của <Text strong>{total}</Text> mục
      </Text>
    </Space>
  );

  const getAlignmentStyle = () => {
    const alignmentMap = {
      left: { justifyContent: "flex-start" },
      center: { justifyContent: "center" },
      right: { justifyContent: "flex-end" },
      "space-between": { justifyContent: "space-between" },
    };
    return alignmentMap[align];
  };

  // Compact theme style
  const isCompact = theme === "compact";

  return (
    <div
      className={className}
      style={{
        padding: isCompact ? "4px 0" : "8px 0",
        display: "flex",
        alignItems: "center",
        flexWrap: "wrap",
        gap: isCompact ? "4px" : "8px",
        ...getAlignmentStyle(),
        ...style,
      }}
    >
      {/* Left side - Total info */}
      {showTotal && !isCompact && (
        <div style={{ flexShrink: 0 }}>
          {typeof showTotal === "function"
            ? showTotal(total, [
                (current - 1) * pageSize + 1,
                Math.min(current * pageSize, total),
              ])
            : defaultShowTotal(total, [
                (current - 1) * pageSize + 1,
                Math.min(current * pageSize, total),
              ])}
        </div>
      )}

      {/* Center - Pagination controls */}
      <Space size={isCompact ? "small" : "middle"}>
        {/* Custom page controls */}
        {showPageControls && !isCompact && (
          <Space size="small">
            <Tooltip title="Trang đầu">
              <Button
                size={size}
                icon={<DoubleLeftOutlined />}
                onClick={() => handleChange(1)}
                disabled={disabled || current === 1}
              />
            </Tooltip>
            <Tooltip title="Trang trước">
              <Button
                size={size}
                icon={<LeftOutlined />}
                onClick={() => handleChange(current - 1)}
                disabled={disabled || current === 1}
              />
            </Tooltip>

            <Space size="small">
              <Text type="secondary">Trang</Text>
              <InputNumber
                size={size}
                min={1}
                max={totalPages}
                value={current}
                onChange={(value) => handleChange(value || 1)}
                disabled={disabled}
                style={{ width: 70 }}
              />
              <Text type="secondary">/ {totalPages}</Text>
            </Space>

            <Tooltip title="Trang sau">
              <Button
                size={size}
                icon={<RightOutlined />}
                onClick={() => handleChange(current + 1)}
                disabled={disabled || current === totalPages}
              />
            </Tooltip>
            <Tooltip title="Trang cuối">
              <Button
                size={size}
                icon={<DoubleRightOutlined />}
                onClick={() => handleChange(totalPages)}
                disabled={disabled || current === totalPages}
              />
            </Tooltip>
          </Space>
        )}

        {/* Antd Pagination */}
        <Pagination
          current={current}
          pageSize={pageSize}
          total={total}
          showSizeChanger={showSizeChanger && !simple && !isCompact}
          showQuickJumper={showQuickJumper && !simple && !isCompact}
          pageSizeOptions={pageSizeOptions}
          onChange={handleChange}
          onShowSizeChange={onShowSizeChange}
          size={isCompact ? "small" : size}
          simple={simple || isCompact}
          disabled={disabled}
          showTotal={isCompact ? showTotal : false}
        />
      </Space>

      {/* Right side - Quick jumper and page size selector */}
      {!isCompact && (
        <Space size="middle">
          {/* Quick jumper */}
          {showQuickJumper && !simple && (
            <Space size="small">
              <Text type="secondary">Đến:</Text>
              <InputNumber
                size={size}
                min={1}
                max={totalPages}
                onPressEnter={(e) =>
                  handleQuickJumper(
                    Number((e.target as HTMLInputElement).value)
                  )
                }
                onBlur={(e) => handleQuickJumper(Number(e.target.value))}
                disabled={disabled}
                style={{ width: 70 }}
              />
            </Space>
          )}

          {/* Page size selector */}
          {showPageSizeSelector && (
            <Space size="small">
              <Text type="secondary">Hiển thị:</Text>
              <Select
                size={size}
                value={pageSize}
                onChange={handleSizeChange}
                disabled={disabled}
                style={{ width: 90 }}
              >
                {pageSizeOptions.map((option) => (
                  <Option key={option} value={Number(option)}>
                    {option}
                  </Option>
                ))}
              </Select>
            </Space>
          )}
        </Space>
      )}
    </div>
  );
};

export default EnhancedPagination;

import React, { useState } from "react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";
import { theme } from "../theme";
import { useLayout } from "../theme/layout";

type SearchBarProps = {
  value?: string;
  onChange?: (value: string) => void;
  onSubmit?: () => void;
  placeholder?: string;
  style?: React.CSSProperties;
};

export default function SearchBar({
  value = "",
  onChange,
  onSubmit,
  placeholder = "Tìm kiếm...",
  style,
}: SearchBarProps) {
  const { width, height } = useLayout();
  const [inputValue, setInputValue] = useState(value);
  const [focused, setFocused] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
    onChange?.(e.target.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") onSubmit?.();
  };

  const handleClear = () => {
    setInputValue("");
    onChange?.("");
  };

  return (
    <Box
      style={{
        display: "flex",
        alignItems: "center",
        background: focused
          ? theme.light.colors.bgWhite
          : theme.light.colors.bgWhite,
        borderRadius: 5,
        border: focused
          ? `1px solid ${theme.light.colors.main}`
          : "1px solid transparent",
        padding: "7px 10px",
        gap: 4,
        transition: "all 0.2s",
        ...style,
        width: width * 0.3,
      }}
    >
      <SearchIcon style={{ color: theme.light.colors.main }} />
      <input
        type="text"
        placeholder={placeholder}
        value={inputValue}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          border: "none",
          outline: "none",
          flex: 1,
          background: "transparent",
          fontSize: 14,
        }}
      />
      {inputValue && (
        <IconButton size="small" onClick={handleClear}>
          <ClearIcon fontSize="small" />
        </IconButton>
      )}
    </Box>
  );
}

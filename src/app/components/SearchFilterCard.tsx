// src/components/SearchFilterCard.tsx
import React from "react";
import {
  Box,
  Grid,
  TextField,
  MenuItem,
  Button,
  InputAdornment,
  IconButton,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  Search as SearchIcon,
  Clear as ClearIcon,
  FilterList as FilterIcon,
  ExpandLess as ExpandLessIcon,
  ExpandMore as ExpandMoreIcon,
} from "@mui/icons-material";
import "./SearchFilterCard.css";

interface SearchField {
  type: "text" | "select" | "date" | "number" | "autocomplete";
  name: string;
  label: string;
  options?: { value: string; label: string }[];
  placeholder?: string;
  sm?: number;
  md?: number;
  xs?: number;
  InputProps?: any;
  disabled?: boolean;
  required?: boolean;
  startAdornment?: React.ReactNode;
  endAdornment?: React.ReactNode;
}

interface SearchFilterCardProps {
  title?: string;
  filters: Record<string, any>;
  onFilterChange: (fieldName: string, value: any) => void;
  onSearch: () => void;
  onReset?: () => void;
  searchFields: SearchField[];
  loading?: boolean;
  searchButtonText?: string;
  resetButtonText?: string;
  showResetButton?: boolean;
  children?: React.ReactNode;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
}

const SearchFilterCard: React.FC<SearchFilterCardProps> = ({
  title = "Tìm kiếm & Lọc",
  filters = {},
  onFilterChange,
  onSearch,
  onReset,
  searchFields = [],
  loading = false,
  searchButtonText = "Tìm kiếm",
  resetButtonText = "Đặt lại",
  showResetButton = true,
  children,
  collapsible = false,
  defaultCollapsed = false,
}) => {
  const [collapsed, setCollapsed] = React.useState(defaultCollapsed);

  const renderField = (field: SearchField) => {
    const {
      type,
      name,
      label,
      options,
      placeholder,
      disabled,
      required,
      startAdornment,
      endAdornment,
      ...fieldProps
    } = field;

    const commonProps = {
      fullWidth: true,
      label: label,
      value: filters[name] ?? "",
      onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
        onFilterChange(name, e.target.value),
      disabled: disabled || loading,
      required: required,
      size: "small" as const,
      className: "search-filter-field",
      ...fieldProps,
    };

    const inputProps = {
      ...commonProps.InputProps,
      startAdornment: startAdornment ? (
        <InputAdornment position="start">{startAdornment}</InputAdornment>
      ) : undefined,
      endAdornment: endAdornment ? (
        <InputAdornment position="end">{endAdornment}</InputAdornment>
      ) : undefined,
    };

    switch (type) {
      case "select":
        return (
          <TextField {...commonProps} select InputProps={inputProps}>
            {options?.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
        );

      case "date":
        return (
          <TextField
            {...commonProps}
            type="date"
            InputLabelProps={{ shrink: true }}
            InputProps={inputProps}
          />
        );

      case "number":
        return (
          <TextField
            {...commonProps}
            type="number"
            InputProps={inputProps}
            placeholder={placeholder}
          />
        );

      case "text":
      default:
        return (
          <TextField
            {...commonProps}
            placeholder={placeholder}
            InputProps={{
              ...inputProps,
              startAdornment: startAdornment || (
                <InputAdornment position="start">
                  <SearchIcon color="action" />
                </InputAdornment>
              ),
            }}
          />
        );
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch();
  };

  const handleReset = () => {
    if (onReset) {
      onReset();
    } else {
      searchFields.forEach((field) => {
        onFilterChange(field.name, "");
      });
    }
  };

  const toggleCollapse = () => {
    setCollapsed(!collapsed);
  };

  const hasActiveFilters = Object.values(filters).some(
    (value) => value !== "" && value !== null && value !== undefined
  );

  return (
    <Box
      className={`search-filter-container ${
        hasActiveFilters ? "has-filters" : ""
      }`}
      sx={{ mb: 3 }}
    >
      {/* Header */}
      <Box className="search-filter-header">
        <Box className="search-filter-title">
          <FilterIcon className="filter-icon" />
          <Typography className="title-text">{title}</Typography>
          {hasActiveFilters && <Box className="active-filters-indicator" />}
        </Box>

        {collapsible && (
          <Tooltip title={collapsed ? "Mở rộng" : "Thu gọn"}>
            <IconButton
              onClick={toggleCollapse}
              className="collapse-button"
              size="small"
            >
              {collapsed ? <ExpandMoreIcon /> : <ExpandLessIcon />}
            </IconButton>
          </Tooltip>
        )}
      </Box>

      {/* Content */}
      {!collapsed && (
        <Box className="search-filter-content">
          <form onSubmit={handleSubmit}>
            <Grid container spacing={2} className="search-filter-grid">
              {searchFields.map((field, index) => (
                <Grid
                  key={field.name || index}
                  item
                  xs={field.xs || 12}
                  sm={field.sm || 6}
                  md={field.md || 3}
                  className="search-filter-grid-item"
                >
                  {renderField(field)}
                </Grid>
              ))}

              {children && (
                <Grid item xs={12} className="search-filter-grid-item">
                  {children}
                </Grid>
              )}

              <Grid item xs={12} className="search-filter-grid-item">
                <Box className="search-filter-actions">
                  {showResetButton && (
                    <Button
                      type="button"
                      variant="outlined"
                      startIcon={<ClearIcon />}
                      onClick={handleReset}
                      disabled={loading}
                      className="reset-filter-button"
                    >
                      {resetButtonText}
                    </Button>
                  )}
                  <Button
                    type="submit"
                    variant="contained"
                    startIcon={<SearchIcon />}
                    disabled={loading}
                    className="search-filter-button"
                  >
                    {searchButtonText}
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </form>
        </Box>
      )}
    </Box>
  );
};

export default SearchFilterCard;

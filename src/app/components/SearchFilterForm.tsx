import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import {
  IconButton,
  Tooltip,
  Autocomplete,
  TextField,
  Box,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import FilterAltIcon from "@mui/icons-material/FilterAlt";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import ArrowDropUpIcon from "@mui/icons-material/ArrowDropUp";
import ContentPasteSearchIcon from "@mui/icons-material/ContentPasteSearch";
import ForwardIcon from "@mui/icons-material/Forward";
import { theme } from "../theme";

// 🔹 Types
interface CategoryOption {
  label: string;
  key: string;
  type: "select" | "checkbox" | "date" | "text" | "multiple";
  options?: string[];
  multi?: boolean;
}

interface SearchFilterProps {
  categories: CategoryOption[];
  onFilterChange?: (
    filters: Record<string, string | boolean | string[]>
  ) => void;
}

const SearchFilter: React.FC<SearchFilterProps> = ({
  categories,
  onFilterChange,
}) => {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [filters, setFilters] = useState<Record<string, any>>({});
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [shouldApplyFilters, setShouldApplyFilters] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [showSearchSuggest, setShowSearchSuggest] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  const availableCategories = categories.filter(
    (category) => !selectedCategories.includes(category.key)
  );

  const handleCategorySelect = useCallback((category: CategoryOption) => {
    setSelectedCategories((prev) =>
      prev.includes(category.key) ? prev : [...prev, category.key]
    );
    setFilters((prev) => ({ ...prev, [category.key]: "" }));
    setIsDropdownOpen(false);
  }, []);

  const removeCategory = useCallback((key: string) => {
    setSelectedCategories((prev) => prev.filter((item) => item !== key));
    setFilters((prev) => {
      const newFilters = { ...prev };
      if (key.includes("-")) {
        key.split("-").forEach((subKey) => {
          newFilters[subKey] = "";
        });
      } else {
        newFilters[key] = "";
      }
      return newFilters;
    });
  }, []);

  const handleFilterChange = useCallback((key: string, value: any) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const computedFilterOutput = useMemo(() => {
    return Object.entries(filters).reduce(
      (acc: Record<string, any>, [key, value]) => {
        const isValidKey = categories.some((c) =>
          c.key.includes("-") ? c.key.split("-").includes(key) : c.key === key
        );
        if (isValidKey && value !== "") {
          acc[key] = value;
        }
        return acc;
      },
      {}
    );
  }, [filters, categories]);

  useEffect(() => {
    if (shouldApplyFilters && onFilterChange) {
      onFilterChange(computedFilterOutput);
      setShouldApplyFilters(false);
    }
  }, [shouldApplyFilters, computedFilterOutput, onFilterChange]);

  const handleClickOutside = useCallback((event: MouseEvent) => {
    if (
      dropdownRef.current &&
      !dropdownRef.current.contains(event.target as Node)
    ) {
      setIsDropdownOpen(false);
    }
  }, []);

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [handleClickOutside]);

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
      }}
    >
      <Box
        ref={dropdownRef}
        sx={{
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "5px",
          flex: 1,
          padding: "5px",
          border: "1px solid #ccc",
          borderRadius: "5px",
          minHeight: "40px",
          width: { xs: "auto", sm: "600px" },
          backgroundColor: theme.light.colors.bgWhite,
          boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
          position: "relative",
          boxSizing: "border-box",
          ...(window.innerWidth <= 900 && {
            minWidth: "fit-content",
            maxWidth: "fit-content",
            padding: "4px",
          }),
          ...(window.innerWidth <= 600 && {
            padding: "2px",
          }),
        }}
      >
        {/* Selected tags */}
        {categories
          .filter((category) => selectedCategories.includes(category.key))
          .map((category) => (
            <Box
              key={category.key}
              sx={{
                display: "flex",
                alignItems: "center",
                background: theme.light.colors.bgWhite,
                padding: "5px 10px",
                borderRadius: "3px",
                ...(window.innerWidth <= 900 && {
                  fontSize: "13px",
                  padding: "4px 8px",
                }),
                ...(window.innerWidth <= 600 && {
                  fontSize: "12px",
                  padding: "3px 6px",
                }),
              }}
            >
              {category.type === "select" ? (
                <Box sx={{ fontWeight: "bold", minWidth: 180 }}>
                  {category.label} :{" "}
                  <Autocomplete
                    options={category.options || []}
                    value={filters[category.key] || ""}
                    onChange={(e, value) =>
                      handleFilterChange(category.key, value || "")
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        InputProps={{
                          ...params.InputProps,
                          disableUnderline: true,
                        }}
                        variant="standard"
                        placeholder={category.label}
                      />
                    )}
                    size="small"
                    sx={{ minWidth: 120, display: "inline-block" }}
                    disableClearable
                    freeSolo={false}
                  />
                </Box>
              ) : category.type === "checkbox" ? (
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: "5px",
                    fontSize: "14px",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={!!filters[category.key]}
                    onChange={(e) =>
                      handleFilterChange(category.key, e.target.checked)
                    }
                  />
                  {category.label}
                </Box>
              ) : category.type === "date" ? (
                <Box
                  sx={{
                    fontWeight: "bold",
                    width: "200px",
                  }}
                >
                  {category.label} :{" "}
                  <input
                    type="date"
                    style={{
                      border: "none",
                      outline: "none",
                      fontSize: "14px",
                      flex: 1,
                      padding: 0,
                    }}
                    value={filters[category.key] || ""}
                    onChange={(e) =>
                      handleFilterChange(category.key, e.target.value)
                    }
                  />
                </Box>
              ) : category.type === "multiple" ? (
                <Box sx={{ fontWeight: "bold", minWidth: 180 }}>
                  {category.label} :{" "}
                  <Autocomplete
                    multiple={!!category.multi}
                    options={category.options || []}
                    value={
                      category.multi
                        ? filters[category.key] || []
                        : filters[category.key]
                        ? [filters[category.key]]
                        : []
                    }
                    onChange={(e, value) =>
                      handleFilterChange(
                        category.key,
                        category.multi ? value : value[0] || ""
                      )
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        InputProps={{
                          ...params.InputProps,
                          disableUnderline: true,
                        }}
                        variant="standard"
                        placeholder={category.label}
                      />
                    )}
                    size="small"
                    sx={{ minWidth: 120, display: "inline-block" }}
                  />
                </Box>
              ) : (
                <Tooltip title={filters[category.key] || category.label}>
                  <Box sx={{ fontWeight: "bold" }}>
                    {category.label} :{" "}
                    <input
                      type={category.type || "text"}
                      style={{
                        border: "none",
                        background: "transparent",
                        outline: "none",
                        fontSize: "14px",
                        width: "100px",
                        padding: 0,
                      }}
                      placeholder={category.label}
                      value={
                        typeof filters[category.key] === "object"
                          ? ""
                          : filters[category.key] || ""
                      }
                      onChange={(e) =>
                        handleFilterChange(category.key, e.target.value)
                      }
                    />
                  </Box>
                </Tooltip>
              )}
              <Box
                onClick={() => removeCategory(category.key)}
                sx={{
                  marginLeft: "5px",
                  color: theme.light.colors.iRed,
                  cursor: "pointer",
                  fontSize: "16px",
                }}
              >
                ×
              </Box>
            </Box>
          ))}

        {/* Search input */}
        <input
          type="text"
          placeholder="Tìm kiếm..."
          style={{
            border: "none",
            outline: "none",
            fontSize: "14px",
            flex: 1,
            background: "transparent",
            height: "30px",
            //minWidth: { xs: "60px", sm: "200px" },
          }}
          value={searchValue}
          onChange={(e) => {
            setSearchValue(e.target.value);
            setShowSearchSuggest(!!e.target.value);
            setIsDropdownOpen(false);
          }}
          onFocus={() => {
            setShowSearchSuggest(false);
            setIsDropdownOpen(true);
          }}
        />

        {/* Dropdown logic */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            marginLeft: "auto",
            position: "relative",
            minWidth: "40px",
            height: "100%",
          }}
        >
          <IconButton
            onClick={() => setIsDropdownOpen((prev) => !prev)}
            aria-label="Toggle dropdown"
            aria-expanded={isDropdownOpen}
            sx={{
              border: "none",
              borderRadius: "5px",
              backgroundColor: theme.light.colors.bgWhite,
              cursor: "pointer",
              padding: "0 10px",
              height: "30px",
              display: "flex",
              alignItems: "center",
            }}
          >
            {isDropdownOpen ? <ArrowDropUpIcon /> : <ArrowDropDownIcon />}
          </IconButton>

          {/* Search suggestions */}
          {showSearchSuggest && searchValue && (
            <Box
              sx={{
                position: "absolute",
                top: "100%",
                right: 0,
                minWidth: { xs: "98vw", sm: "500px" },
                width: "max-content",
                zIndex: 1000,
                border: "1px solid #ccc",
                borderRadius: "5px",
                marginTop: "7px",
                backgroundColor: theme.light.colors.bgWhite,
                boxShadow: "0 2px 6px rgba(0, 0, 0, 0.15)",
                maxHeight: { xs: "30vh", sm: "500px" },
                overflowY: "auto",
              }}
            >
              {categories
                .filter((cat) => cat.type === "text")
                .map((cat) => (
                  <Box
                    key={cat.key}
                    onClick={() => {
                      setSelectedCategories((prev) =>
                        prev.includes(cat.key) ? prev : [...prev, cat.key]
                      );
                      setFilters((prev) => ({
                        ...prev,
                        [cat.key]: searchValue,
                      }));
                      setSearchValue("");
                      setShowSearchSuggest(false);
                    }}
                    sx={{
                      cursor: "pointer",
                      padding: "8px 12px",
                      borderRadius: "6px",
                      transition: "background-color 0.2s ease",
                      "&:hover": {
                        backgroundColor: theme.light.colors.bgWhite,
                      },
                    }}
                  >
                    <ForwardIcon fontSize="small" />
                    <Typography component="span">
                      Tìm kiếm <strong>{cat.label}</strong> cho:{" "}
                      <em>{searchValue}</em>
                    </Typography>
                  </Box>
                ))}
            </Box>
          )}

          {/* Dropdown filter */}
          {isDropdownOpen && !(showSearchSuggest && searchValue) && (
            <Box
              sx={{
                position: "absolute",
                top: "100%",
                right: 0,
                minWidth: { xs: "80vw", sm: "500px" },
                width: "max-content",
                zIndex: 1000,
                border: "1px solid #ccc",
                borderRadius: "5px",
                marginTop: "7px",
                backgroundColor: theme.light.colors.bgWhite,
                boxShadow: "0 2px 6px rgba(0, 0, 0, 0.15)",
                maxHeight: { xs: "50vh", sm: "500px" },
                overflowY: "auto",
                ...(window.innerWidth <= 900 && {
                  left: 0,
                  transform: "translateX(-50%)",
                }),
                ...(window.innerWidth <= 600 && {
                  marginRight: "10%",
                }),
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "row",
                  gap: "16px",
                  padding: "12px",
                }}
              >
                <Box sx={{ flex: 1 }}>
                  <Box
                    sx={{
                      fontWeight: 600,
                      padding: "8px 12px",
                      color: theme.light.colors.main,
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <FilterAltIcon fontSize="small" /> Bộ lọc theo
                  </Box>
                  {availableCategories
                    .filter(
                      (category) =>
                        category.type === "select" ||
                        category.type === "checkbox" ||
                        category.type === "date" ||
                        (category.type === "multiple" && category.multi)
                    )
                    .map((category) => (
                      <Box
                        key={category.key}
                        onClick={() => handleCategorySelect(category)}
                        sx={{
                          padding: "8px 12px 8px 32px",
                          fontSize: "14px",
                          cursor: "pointer",
                          color: "#333",
                          "&:hover": {
                            backgroundColor: theme.light.colors.bgWhite,
                            color: theme.light.colors.main,
                          },
                          ...(window.innerWidth <= 900 && {
                            fontSize: "15px",
                            padding: "10px 8px",
                          }),
                          ...(window.innerWidth <= 600 && {
                            fontSize: "14px",
                            padding: "8px 6px",
                          }),
                        }}
                      >
                        {category.label}
                      </Box>
                    ))}
                </Box>

                <Box sx={{ flex: 1 }}>
                  <Box
                    sx={{
                      fontWeight: 600,
                      padding: "8px 12px",
                      color: theme.light.colors.main,
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <ContentPasteSearchIcon fontSize="small" /> Tìm kiếm gõ text
                    theo
                  </Box>
                  {availableCategories
                    .filter((category) => category.type === "text")
                    .map((category) => (
                      <Box
                        key={category.key}
                        onClick={() => handleCategorySelect(category)}
                        sx={{
                          padding: "8px 12px 8px 32px",
                          fontSize: "14px",
                          cursor: "pointer",
                          color: "#333",
                          "&:hover": {
                            backgroundColor: theme.light.colors.bgWhite,
                            color: theme.light.colors.main,
                          },
                          ...(window.innerWidth <= 900 && {
                            fontSize: "15px",
                            padding: "10px 8px",
                          }),
                          ...(window.innerWidth <= 600 && {
                            fontSize: "14px",
                            padding: "8px 6px",
                          }),
                        }}
                      >
                        {category.label}
                      </Box>
                    ))}
                </Box>
              </Box>
            </Box>
          )}
        </Box>
      </Box>

      {/* Apply button */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "flex-end",
          alignSelf: "center",
        }}
      >
        <Tooltip title="Áp dụng bộ lọc">
          <IconButton
            onClick={() => setShouldApplyFilters((prev) => !prev)}
            aria-label="Apply filters"
            sx={{
              backgroundColor: theme.light.colors.main,
              borderRadius: "8px",
              marginLeft: "10px",
              color: theme.light.colors.bgWhite,
              "&:hover": { backgroundColor: theme.light.colors.main },
              width: { xs: "32px", sm: "40px" },
              height: { xs: "32px", sm: "40px" },
            }}
          >
            <SearchIcon sx={{ color: theme.light.colors.bgWhite }} />
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  );
};

export default SearchFilter;

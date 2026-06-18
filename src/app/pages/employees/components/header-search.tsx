import React, { useState } from "react";
import AddIcon from "@mui/icons-material/Add";
import { Box } from "@mui/material";

import TextIcon from "../../../components/text-icon";
import ToggleButtons from "../../../components/toggle";
import { theme } from "../../../theme";
import { useLayout } from "../../../theme/layout";
import SearchFilter from "../../../components/SearchFilterForm";
import { filterCategories } from "../data-tmpl/data";

type HeaderSearchProps = {
  view: string;
  setView: (view: string) => void;
  textAdd?: string;
  showToggle?: boolean;
  showAddButton?: boolean;
  onClickAdd: () => void;
};
export default function HeaderSearch({
  view,
  setView,
  textAdd = "Thêm",
  showToggle = false,
  showAddButton = false,
  onClickAdd,
}: HeaderSearchProps) {
  // const { width, height } = useLayout();
  const [filters, setFilters] = useState<Record<string, any>>({});

  const handleFilterChange = (newFilters: Record<string, any>) => {
    console.log("Filters applied:", newFilters);
    setFilters(newFilters);
  };
  return (
    <>
      {showAddButton && (
        <Box
          sx={{
            justifyContent: "space-between",
            display: "flex",
            flex: 1,
            alignItems: "center",
            paddingRight: 5,
            gap: 2,
          }}
        >
          <TextIcon
            onClick={onClickAdd}
            containerStyle={{
              alignItems: "center",
              display: "flex",
              borderRadius: 2,
              justifyContent: "flex-start",
              background: theme.light.colors.bgMediumGreen,
              cursor: "pointer",
            }}
            textStyle={{ color: theme.light.colors.white }}
            label={textAdd}
            iconLeft={
              <AddIcon
                sx={{
                  color: theme.light.colors.bgMediumGreen,
                  flex: 1,
                  marginTop: 0.5,
                  borderRadius: 50,
                  justifyContent: "center",
                  alignItems: "center",
                  background: theme.light.colors.white,
                  fontSize: 22,
                  alignSelf: "center",
                }}
              />
            }
          />
        </Box>
      )}
      <SearchFilter
        categories={filterCategories}
        onFilterChange={handleFilterChange}
      />

      <Box
        sx={{
          display: "flex",
          justifyContent: "flex-end",
          alignItems: "center",
          px: 1,
          gap: 2,
        }}
      >
        {showToggle && (
          <ToggleButtons value={view} onChange={(v) => setView(v)} />
        )}
      </Box>
    </>
  );
}

import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import TuneIcon from "@mui/icons-material/Tune";
import { Box } from "@mui/material";

import TextIcon from "../../../components/text-icon";
import ToggleButtons from "../../../components/toggle";
import { theme } from "../../../theme";
import SearchFilter from "../../../components/SearchFilterForm";
import { searchCategories } from "../data-tmpl/data";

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
  return (
    <>
      {showAddButton && (
        <Box
          sx={{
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
              height: "50px",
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
      <Box
        sx={{
          display: "flex",
          justifyContent: "flex-end",
          alignItems: "center",
          px: 1,
          gap: 2,
        }}
      >
        <SearchFilter categories={searchCategories} />
      </Box>
    </>
  );
}

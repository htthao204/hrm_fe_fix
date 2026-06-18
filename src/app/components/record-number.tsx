import * as React from "react";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import type { SelectChangeEvent } from "@mui/material/Select";
import { Box, Typography } from "@mui/material";
import { theme, typography } from "../theme";

type RecordNumberProps = {
  size: number; // số bản ghi mỗi trang
  setSize: (value: number) => void;
  style?: React.CSSProperties;
};

export default function RecordNumber({
  size,
  setSize,
  style = {},
}: RecordNumberProps) {
  const handleChange = (event: SelectChangeEvent) => {
    setSize(Number(event.target.value));
  };

  return (
    <Box
      sx={{
        flex: 1,
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-end",
        px: 4, // padding left + right
        ...style,
      }}
    >
      <FormControl
        sx={{
          minWidth: 80,
        }}
        size="small"
      >
        <Select
          labelId="record-number-label"
          id="record-number-select"
          value={size}
          style={{
            background: theme.light.colors.white,
            height: 30,
            marginRight: 10,
          }}
          onChange={handleChange}
        >
          <MenuItem value={10}>10</MenuItem>
          <MenuItem value={20}>20</MenuItem>
          <MenuItem value={30}>30</MenuItem>
        </Select>
      </FormControl>
      <Typography variant="body2" style={{ color: theme.light.colors.white }}>
        bản ghi trên mỗi trang
      </Typography>
    </Box>
  );
}

import * as React from "react";
import ViewListIcon from "@mui/icons-material/ViewList";
import ViewModuleIcon from "@mui/icons-material/ViewModule";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";

type ToggleButtonProps = {
  value: string;
  onChange: (value: string) => void;
  style?: any;
};

export default function ToggleButtons({
  value,
  onChange,
  style,
}: ToggleButtonProps) {
  const handleChange = (_: React.MouseEvent<HTMLElement>, nextView: string) => {
    if (nextView !== null) {
      onChange(nextView);
    }
  };

  return (
    <ToggleButtonGroup
      orientation="horizontal"
      value={value}
      exclusive
      style={style}
      onChange={handleChange}
    >
      <ToggleButton value="list" aria-label="list">
        <ViewListIcon />
      </ToggleButton>
      <ToggleButton value="module" aria-label="module">
        <ViewModuleIcon />
      </ToggleButton>
    </ToggleButtonGroup>
  );
}

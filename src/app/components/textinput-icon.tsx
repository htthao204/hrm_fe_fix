import { TextField, InputAdornment } from "@mui/material";
import React from "react";
import { theme } from "../theme";

type TextInputIconProps = {
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  label?: string;
  placeHolder?: string;
  style?: React.CSSProperties;
  multiline?: boolean;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
};

export default function TextInputIcon({
  iconLeft,
  iconRight,
  label,
  placeHolder,
  style = { height: 50, background: theme.light.colors.bgWhite },
  multiline,
  value,
  onChange,
}: TextInputIconProps) {
  return (
    <TextField
      label={label}
      placeholder={placeHolder}
      variant="outlined"
      multiline={multiline}
      value={value}
      onChange={onChange}
      style={{ ...style }}
      InputProps={{
        startAdornment: iconLeft && (
          <InputAdornment position="start">{iconLeft}</InputAdornment>
        ),
        endAdornment: iconRight && (
          <InputAdornment position="end">{iconRight}</InputAdornment>
        ),
        style: { height: style.height },
      }}
      inputProps={{ style: { padding: "12px" } }}
      fullWidth
    />
  );
}

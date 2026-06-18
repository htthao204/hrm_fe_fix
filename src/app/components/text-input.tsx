import { TextField } from "@mui/material";
import type { TextFieldProps } from "@mui/material/TextField";

import React from "react";

type InputTextProps = {
  placeholder?: string;
  width?: number | string;
  height?: number;
} & TextFieldProps;

export default function InputText({
  placeholder = "Nhập văn bản...",
  width = "100%",
  height = 50,
  ...rest
}: InputTextProps) {
  return (
    <TextField
      placeholder={placeholder}
      fullWidth
      {...rest}
      sx={{
        width: width,
        "& .MuiInputBase-root": {
          height: height,
        },
        "& .MuiInputBase-input": {
          padding: "8px",
        },
        ...rest.sx,
      }}
    />
  );
}

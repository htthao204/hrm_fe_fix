import React from "react";
import { Box, Typography } from "@mui/material";
import { theme } from "../theme";

type TextIconProps = {
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  label?: string;
  containerStyle?: React.CSSProperties;
  textStyle?: React.CSSProperties;
  onClick?: () => void;
};

export default function TextIcon({
  iconLeft,
  iconRight,
  label,
  containerStyle,
  textStyle,
  onClick,
}: TextIconProps) {
  const defaultContainerStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    height: 45,

    padding: 20,
    gap: 8,
  };

  return (
    <Box
      style={{ ...defaultContainerStyle, ...containerStyle }}
      onClick={onClick}
    >
      {iconLeft && <Box>{iconLeft}</Box>}
      {label && <Typography style={textStyle}>{label}</Typography>}
      {iconRight && <Box>{iconRight}</Box>}
    </Box>
  );
}

import React, { useState } from "react";
import Box from "@mui/material/Box";
import CssBaseline from "@mui/material/CssBaseline";
import Header from "../components/header/header";

import { theme } from "../theme";
import { useLayout } from "../theme/layout";
import SideDrawer, {
  drawerWidthClosed,
  drawerWidthOpen,
} from "../components/side-bar";

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const [open, setOpen] = useState(false);
  const { width, height } = useLayout();

  return (
    <Box
      sx={{
        display: "flex",
        width: "100vw",
        height: "100vh",
        overflow: "hidden",
        backgroundColor: theme.light.colors.bgLightGray,
      }}
    >
      <CssBaseline />

      <SideDrawer open={open} setOpen={setOpen} />

      <Header open={open} setOpen={setOpen} />

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
          width: `calc(100% - ${open ? drawerWidthOpen : drawerWidthClosed}px)`,
          mt: "60px",
          height: `calc(100vh - 64px)`,
          transition: "all 0.3s ease",
          backgroundColor: theme.light.colors.bgLightGray,
          overflow: "auto",
        }}
      >
        <Box
          sx={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            backgroundColor: theme.light.colors.bgWhite,

            borderRadius: 0,
            overflow: "hidden",
            boxShadow: "0 0 20px rgba(0, 0, 0, 0.1)",
            m: 2,
            mb: 0,
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}

import { useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect, useMemo } from "react";
import { Typography } from "@mui/material";
import { styled, useTheme } from "@mui/material/styles";
import { useAuth } from "../../contexts/AuthContext";
import { adminMenu, employeeMenu } from "./component/menuConfig";
import {
  Drawer,
  DrawerHeader,
  drawerWidthOpen,
  drawerWidthClosed,
} from "./component/DrawerComponents";
import DrawerToggle from "./component/DrawerToggle";
import MenuList from "./component/MenuList";
import DrawerFooter from "./component/DrawerFooter";
import "./SideDrawer.css";
import type { MenuItem, SubMenuItem } from "./component/types";

type SideDrawerProps = {
  open: boolean;
  setOpen: (open: boolean) => void;
};

export default function SideDrawer({ open, setOpen }: SideDrawerProps) {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [openSubmenus, setOpenSubmenus] = useState<{ [key: string]: boolean }>(
    {}
  );
  const { user, logout } = useAuth();

  // Memoize menu để tránh re-render không cần thiết
  const mainList = useMemo(() => {
    if (!user) return [];
    if (user.roles.includes("Admin")) return adminMenu;
    if (user.roles.includes("Employee")) return employeeMenu;
    return [];
  }, [user]);

  // Check if user has required role for menu item
  const hasRole = (requiredRoles?: string[]) => {
    if (!requiredRoles || requiredRoles.length === 0) return true;
    if (!user) return false;
    return requiredRoles.some((role) => user.roles.includes(role));
  };

  // Tự động mở submenu khi trang hiện tại thuộc submenu đó
  useEffect(() => {
    const newOpenSubmenus: { [key: string]: boolean } = {};

    mainList.forEach((item) => {
      if (item.hasSubmenu && item.submenu) {
        const isActive = isSubmenuActive(item.submenu);
        newOpenSubmenus[item.text] = isActive;
        console.log(`🔍 Menu "${item.text}": isActive = ${isActive}`);
      }
    });

    console.log("🔄 Initializing openSubmenus:", newOpenSubmenus);
    setOpenSubmenus(newOpenSubmenus);
  }, [location.pathname, mainList]);

  const toggleDrawer = () => {
    setOpen(!open);
  };

  const handleSubmenuClick = (item: MenuItem) => {
    console.log("📱 Menu item clicked:", item.text);
    console.log("📱 Has submenu:", item.hasSubmenu);
    console.log("📱 Current openSubmenus state:", openSubmenus);
    console.log("📱 Current value for this item:", openSubmenus[item.text]);

    if (item.hasSubmenu) {
      if (open) {
        console.log(
          `🔄 Toggling submenu for "${item.text}" from ${
            openSubmenus[item.text]
          } to ${!openSubmenus[item.text]}`
        );

        setOpenSubmenus((prev) => {
          const newState = {
            ...prev,
            [item.text]: !prev[item.text],
          };
          console.log("📝 New openSubmenus state:", newState);
          return newState;
        });
      } else {
        setOpen(true);
        setTimeout(() => {
          setOpenSubmenus((prev) => ({
            ...prev,
            [item.text]: true,
          }));
        }, 300);
      }
    } else {
      navigate(item.route);
      if (!open) {
        setOpen(true);
      }
    }
  };

  const handleSubmenuItemClick = (route: string) => {
    if (route === "/logout") {
      logout();
      navigate("/login");
    } else {
      navigate(route);
    }
  };

  const isSubmenuActive = (submenu: SubMenuItem[] = []) => {
    return submenu.some((item) => location.pathname === item.route);
  };

  const isItemActive = (item: MenuItem) => {
    if (item.hasSubmenu && item.submenu) {
      return isSubmenuActive(item.submenu);
    }
    return location.pathname === item.route;
  };

  const isSubItemActive = (route: string) => {
    return location.pathname === route;
  };

  return (
    <Drawer
      variant="permanent"
      open={open}
      sx={{
        width: open ? drawerWidthOpen : drawerWidthClosed,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: open ? drawerWidthOpen : drawerWidthClosed,
          boxSizing: "border-box",
          transition: "all 0.3s ease",
          overflowX: "hidden",
        },
      }}
    >
      <DrawerHeader>
        <DrawerToggle open={open} onToggle={toggleDrawer} />
      </DrawerHeader>

      <MenuList
        open={open}
        mainList={mainList}
        openSubmenus={openSubmenus}
        user={user}
        hasRole={hasRole}
        isItemActive={isItemActive}
        isSubItemActive={isSubItemActive}
        handleSubmenuClick={handleSubmenuClick}
        handleSubmenuItemClick={handleSubmenuItemClick}
      />

      <DrawerFooter open={open} user={user} />
    </Drawer>
  );
}

export type { MenuItem, SubMenuItem };

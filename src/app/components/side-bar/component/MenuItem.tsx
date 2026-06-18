import {
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Collapse,
  List,
} from "@mui/material";
import { ExpandLess, ExpandMore } from "@mui/icons-material";
import SubMenuGroup from "./SubMenuGroup";
import type { MenuItem as MenuItemType, SubMenuItem } from "./types";

interface MenuItemProps {
  item: MenuItemType;
  open: boolean;
  user: any;
  openSubmenus: { [key: string]: boolean };
  isItemActive: (item: MenuItemType) => boolean;
  isSubItemActive: (route: string) => boolean;
  handleSubmenuClick: (item: MenuItemType) => void;
  handleSubmenuItemClick: (route: string) => void;
}

export default function MenuItem({
  item,
  open,
  user,
  openSubmenus,
  isItemActive,
  isSubItemActive,
  handleSubmenuClick,
  handleSubmenuItemClick,
}: MenuItemProps) {
  const getGroupedSubmenu = (submenu: SubMenuItem[]) => {
    const groups = {
      configuration: submenu.filter(
        (item) =>
          item.route.includes("rules") ||
          item.route.includes("config") ||
          item.text.includes("Quy định") ||
          item.text.includes("Ca làm việc") ||
          item.text.includes("ngày lễ")
      ),
      data: submenu.filter(
        (item) =>
          item.route.includes("assignment") ||
          item.route.includes("data") ||
          item.text.includes("Phân ca") ||
          item.text.includes("Dữ liệu")
      ),
      approval: submenu.filter(
        (item) =>
          item.route.includes("approval") ||
          item.route.includes("processing") ||
          item.text.includes("Phê duyệt") ||
          item.text.includes("Xử lý")
      ),
      reports: submenu.filter(
        (item) =>
          item.route.includes("report") || item.text.includes("Bảng chấm công")
      ),
    };

    return groups;
  };

  return (
    <div className="sidebar-menu-item">
      <ListItem disablePadding sx={{ display: "block" }}>
        <ListItemButton
          className={`sidebar-main-btn ${isItemActive(item) ? "active" : ""} ${
            open ? "open" : "closed"
          }`}
          onClick={() => handleSubmenuClick(item)}
          sx={{
            "&:hover": {
              backgroundColor: "rgba(255, 255, 255, 0.1)",
            },
          }}
        >
          <ListItemIcon className="sidebar-icon" sx={{ color: "white" }}>
            {item.icon}
          </ListItemIcon>
          <ListItemText
            primary={item.text}
            className="sidebar-text"
            sx={{ color: "white" }}
          />
          {item.hasSubmenu &&
            open &&
            (openSubmenus[item.text] ? (
              <ExpandLess
                className="sidebar-expand-icon"
                sx={{ color: "white" }}
              />
            ) : (
              <ExpandMore
                className="sidebar-expand-icon"
                sx={{ color: "white" }}
              />
            ))}
        </ListItemButton>
      </ListItem>

      {/* Submenu */}
      {item.hasSubmenu && item.submenu && openSubmenus[item.text] && open && (
        <Collapse
          in={openSubmenus[item.text]}
          timeout="auto"
          unmountOnExit
          className="sidebar-submenu"
        >
          <List component="div" disablePadding>
            {user?.roles.includes("Admin") ? (
              <SubMenuGroup
                submenu={item.submenu}
                getGroupedSubmenu={getGroupedSubmenu}
                isSubItemActive={isSubItemActive}
                handleSubmenuItemClick={handleSubmenuItemClick}
              />
            ) : (
              item.submenu.map((subItem) => (
                <ListItemButton
                  key={subItem.text}
                  className={`sidebar-subitem ${
                    isSubItemActive(subItem.route) ? "active" : ""
                  }`}
                  onClick={() => handleSubmenuItemClick(subItem.route)}
                  sx={{
                    pl: 4,
                    "&:hover": {
                      backgroundColor: "rgba(255, 255, 255, 0.05)",
                    },
                  }}
                >
                  {subItem.icon && (
                    <ListItemIcon
                      className="sidebar-subicon"
                      sx={{ color: "white", minWidth: 35 }}
                    >
                      {subItem.icon}
                    </ListItemIcon>
                  )}
                  <ListItemText
                    primary={subItem.text}
                    className="sidebar-subtext"
                    sx={{ color: "white" }}
                  />
                </ListItemButton>
              ))
            )}
          </List>
        </Collapse>
      )}
    </div>
  );
}

import {
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from "@mui/material";
import type { SubMenuItem } from "./types";

interface SubMenuGroupProps {
  submenu: SubMenuItem[];
  getGroupedSubmenu: (submenu: SubMenuItem[]) => any;
  isSubItemActive: (route: string) => boolean;
  handleSubmenuItemClick: (route: string) => void;
}

export default function SubMenuGroup({
  submenu,
  getGroupedSubmenu,
  isSubItemActive,
  handleSubmenuItemClick,
}: SubMenuGroupProps) {
  const groupedSubmenu = getGroupedSubmenu(submenu);

  const renderSubmenuGroup = (items: SubMenuItem[], title: string) => {
    if (items.length === 0) return null;

    return (
      <>
        <div className="sidebar-submenu-group">
          <Typography className="sidebar-submenu-group-title">
            {title}
          </Typography>
        </div>
        {items.map((subItem) => (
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
        ))}
      </>
    );
  };

  return (
    <>
      {renderSubmenuGroup(groupedSubmenu.configuration, "CẤU HÌNH")}
      {renderSubmenuGroup(groupedSubmenu.data, "DỮ LIỆU & PHÂN CA")}
      {renderSubmenuGroup(groupedSubmenu.approval, "PHÊ DUYỆT")}
      {renderSubmenuGroup(groupedSubmenu.reports, "BÁO CÁO")}
    </>
  );
}

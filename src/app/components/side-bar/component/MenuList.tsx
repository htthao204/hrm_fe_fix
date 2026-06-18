import { List, Divider } from "@mui/material";
import MenuItem from "./MenuItem";
import type { MenuItem as MenuItemType } from "./types";

interface MenuListProps {
  open: boolean;
  mainList: MenuItemType[];
  openSubmenus: { [key: string]: boolean };
  user: any;
  hasRole: (requiredRoles?: string[]) => boolean;
  isItemActive: (item: MenuItemType) => boolean;
  isSubItemActive: (route: string) => boolean;
  handleSubmenuClick: (item: MenuItemType) => void;
  handleSubmenuItemClick: (route: string) => void;
}

export default function MenuList({
  open,
  mainList,
  openSubmenus,
  user,
  hasRole,
  isItemActive,
  isSubItemActive,
  handleSubmenuClick,
  handleSubmenuItemClick,
}: MenuListProps) {
  return (
    <>
      <Divider className="sidebar-divider" />
      <List className="sidebar-list" sx={{ p: 0 }}>
        {mainList.map((item) => {
          if (!hasRole(item.requiredRole)) return null;

          return (
            <MenuItem
              key={item.text}
              item={item}
              open={open}
              user={user}
              openSubmenus={openSubmenus}
              isItemActive={isItemActive}
              isSubItemActive={isSubItemActive}
              handleSubmenuClick={handleSubmenuClick}
              handleSubmenuItemClick={handleSubmenuItemClick}
            />
          );
        })}
      </List>
    </>
  );
}

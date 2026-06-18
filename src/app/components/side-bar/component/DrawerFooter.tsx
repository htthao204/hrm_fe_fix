import { Typography } from "@mui/material";
import { DrawerHeader } from "./DrawerComponents";

interface DrawerFooterProps {
  open: boolean;
  user: any;
}

export default function DrawerFooter({ open, user }: DrawerFooterProps) {
  const getUserRoleDisplay = () => {
    if (!user) return "";
    if (user.roles.includes("Admin")) return "Quản trị hệ thống";
    if (user.roles.includes("Employee")) return "Nhân viên";
    return user.roles.join(", ");
  };

  return (
    <>
      <DrawerHeader className="sidebar-footer">
        {open && (
          <div className="sidebar-footer-content">
            <Typography className="sidebar-footer-text">
              HR Management System
            </Typography>
            <Typography className="sidebar-footer-role">
              {getUserRoleDisplay()}
            </Typography>
          </div>
        )}
      </DrawerHeader>
    </>
  );
}

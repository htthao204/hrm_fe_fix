// components/Header.tsx
import * as React from "react";
import { useNavigate } from "react-router-dom";

import AccountCircle from "@mui/icons-material/AccountCircle";
import LogoutIcon from "@mui/icons-material/Logout";
import MenuIcon from "@mui/icons-material/Menu";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import SettingsIcon from "@mui/icons-material/Settings";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import { styled } from "@mui/material/styles";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";

import TextIcon from "../text-icon";

import "./Header.css";
import ConfirmDialog from "../confirm-dialog";
import NotificationMenu from "./NotificationMenu";
import { useAuth } from "../../contexts/AuthContext";
import { drawerWidthClosed, drawerWidthOpen } from "../side-bar";

type HeaderProps = {
  open: boolean;
  setOpen: (open: boolean) => void;
};

const StyledAppBar = styled(AppBar)(({ theme }) => ({
  background: "linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)",
  boxShadow: "0 2px 12px rgba(0, 0, 0, 0.1)",
  borderBottom: `1px solid ${theme.palette.divider}`,
  color: theme.palette.text.primary,
}));

export default function Header({ open, setOpen }: HeaderProps) {
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const [mobileMoreAnchorEl, setMobileMoreAnchorEl] =
    React.useState<null | HTMLElement>(null);
  const [logoutDialogOpen, setLogoutDialogOpen] = React.useState(false);

  const isMenuOpen = Boolean(anchorEl);
  const isMobileMenuOpen = Boolean(mobileMoreAnchorEl);

  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogoutConfirm = () => {
    console.log("🔄 Starting logout process...");
    handleMenuClose();
    logout();
    console.log("🔀 Navigating to login...");
    navigate("/login");
  };

  const handleLogoutClick = () => {
    handleMenuClose();
    setLogoutDialogOpen(true);
  };

  const handleLogoutCancel = () => {
    setLogoutDialogOpen(false);
  };

  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMobileMenuClose = () => {
    setMobileMoreAnchorEl(null);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    handleMobileMenuClose();
  };

  const handleMobileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setMobileMoreAnchorEl(event.currentTarget);
  };

  const handleProfileClick = () => {
    handleMenuClose();
    navigate("/profile");
  };

  const handleSettingsClick = () => {
    handleMenuClose();
    navigate("/settings");
  };

  const handleViewAllNotifications = () => {
    navigate("/employee/notifications");
  };

  const menuId = "primary-search-account-menu";
  const renderMenu = (
    <Menu
      anchorEl={anchorEl}
      anchorOrigin={{
        vertical: "bottom",
        horizontal: "right",
      }}
      transformOrigin={{
        vertical: "top",
        horizontal: "right",
      }}
      id={menuId}
      keepMounted
      open={isMenuOpen}
      onClose={handleMenuClose}
      className="header-menu"
      PaperProps={{
        sx: {
          borderRadius: 2,
          boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
          minWidth: 200,
        },
      }}
    >
      <MenuItem
        onClick={handleProfileClick}
        className="header-menu-item"
        sx={{
          py: 1.5,
          "&:hover": {
            backgroundColor: "primary.light",
            color: "primary.main",
          },
        }}
      >
        <TextIcon
          containerStyle={{ padding: 0, height: 30 }}
          iconLeft={<PersonOutlineIcon className="menu-icon" />}
          label="Thông tin cá nhân"
          textStyle={{ fontSize: "0.9rem", fontWeight: 500 }}
        />
      </MenuItem>
      <MenuItem
        onClick={handleSettingsClick}
        className="header-menu-item"
        sx={{
          py: 1.5,
          "&:hover": {
            backgroundColor: "primary.light",
            color: "primary.main",
          },
        }}
      >
        <TextIcon
          containerStyle={{ padding: 0, height: 30 }}
          iconLeft={<SettingsIcon className="menu-icon" />}
          label="Cài đặt"
          textStyle={{ fontSize: "0.9rem", fontWeight: 500 }}
        />
      </MenuItem>
      <Box sx={{ borderTop: 1, borderColor: "divider", my: 1 }} />
      <MenuItem
        onClick={handleLogoutClick}
        className="header-menu-item logout"
        sx={{
          py: 1.5,
          "&:hover": {
            color: "primary.main",
          },
        }}
      >
        <TextIcon
          containerStyle={{ padding: 0, height: 30 }}
          iconLeft={<LogoutIcon className="menu-icon" />}
          label="Đăng xuất"
          textStyle={{ fontSize: "0.9rem", fontWeight: 500 }}
        />
      </MenuItem>
    </Menu>
  );

  const mobileMenuId = "primary-search-account-menu-mobile";
  const renderMobileMenu = (
    <Menu
      anchorEl={mobileMoreAnchorEl}
      anchorOrigin={{
        vertical: "top",
        horizontal: "right",
      }}
      id={mobileMenuId}
      keepMounted
      transformOrigin={{
        vertical: "top",
        horizontal: "right",
      }}
      open={isMobileMenuOpen}
      onClose={handleMobileMenuClose}
      className="header-menu mobile"
      PaperProps={{
        sx: {
          borderRadius: 2,
          boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
        },
      }}
    >
      <MenuItem
        onClick={handleProfileMenuOpen}
        className="header-menu-item"
        sx={{
          py: 1.5,
          "&:hover": {
            backgroundColor: "primary.light",
            color: "white",
          },
        }}
      >
        <IconButton
          size="large"
          aria-label="account of current user"
          aria-controls="primary-search-account-menu"
          aria-haspopup="true"
          color="inherit"
          className="mobile-icon-btn"
          sx={{ mr: 2 }}
        >
          <AccountCircle className="mobile-icon" />
        </IconButton>
        <Typography className="mobile-menu-text">Thông tin cá nhân</Typography>
      </MenuItem>
      <MenuItem
        onClick={handleLogoutClick}
        className="header-menu-item"
        sx={{
          py: 1.5,
          "&:hover": {
            backgroundColor: "error.light",
            color: "white",
          },
        }}
      >
        <IconButton
          size="large"
          color="inherit"
          className="mobile-icon-btn"
          sx={{ mr: 2 }}
        >
          <LogoutIcon className="mobile-icon" />
        </IconButton>
        <Typography className="mobile-menu-text">Đăng xuất</Typography>
      </MenuItem>
    </Menu>
  );

  return (
    <Box>
      <StyledAppBar
        position="fixed"
        className="header-appbar"
        sx={{
          width: `calc(100% - ${open ? drawerWidthOpen : drawerWidthClosed}px)`,
          ml: `${open ? drawerWidthOpen : drawerWidthClosed}px`,
          transition: "all 0.3s ease",
          zIndex: (theme) => theme.zIndex.drawer + 1,
        }}
      >
        <Toolbar className="header-toolbar">
          {/* Left side - Menu toggle and title */}
          <Box className="header-left">
            <IconButton
              color="inherit"
              aria-label="open drawer"
              onClick={() => setOpen(!open)}
              edge="start"
              className="menu-toggle-btn"
              sx={{
                color: "primary.main",
                "&:hover": {
                  backgroundColor: "primary.light",
                  color: "white",
                },
              }}
            >
              <MenuIcon className="menu-toggle-icon" />
            </IconButton>
            <Typography
              variant="h6"
              className="header-title"
              sx={{
                color: "primary.main",
                fontWeight: "bold",
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              HR Management System
            </Typography>
          </Box>

          {/* Right side - Actions */}
          <Box className="header-right">
            {/* Notifications - Using API-connected component */}
            <NotificationMenu
              onViewAllNotifications={handleViewAllNotifications}
            />

            {/* User profile */}
            <IconButton
              size="large"
              edge="end"
              aria-label="account of current user"
              aria-controls={menuId}
              aria-haspopup="true"
              onClick={handleProfileMenuOpen}
              className="header-action-btn profile-btn"
              sx={{
                color: "primary.main",
                "&:hover": {
                  backgroundColor: "primary.light",
                  color: "white",
                },
              }}
            >
              <AccountCircle className="header-icon profile-icon" />
              <Box className="user-info">
                <Typography
                  variant="body2"
                  className="user-name"
                  sx={{
                    fontWeight: "500",
                    color: "primary.main",
                  }}
                >
                  {user?.username || "User"}
                </Typography>
                {user?.role && (
                  <Typography
                    variant="caption"
                    sx={{
                      color: "text.secondary",
                      display: "block",
                      lineHeight: 1,
                    }}
                  >
                    {user.role}
                  </Typography>
                )}
              </Box>
            </IconButton>

            {/* Mobile menu */}
            <Box sx={{ display: { xs: "flex", md: "none" } }}>
              <IconButton
                size="large"
                aria-label="show more"
                aria-controls={mobileMenuId}
                aria-haspopup="true"
                onClick={handleMobileMenuOpen}
                className="header-action-btn mobile-menu-btn"
                sx={{
                  color: "primary.main",
                  "&:hover": {
                    backgroundColor: "primary.light",
                    color: "white",
                  },
                }}
              >
                <MenuIcon className="header-icon" />
              </IconButton>
            </Box>
          </Box>
        </Toolbar>
      </StyledAppBar>
      {renderMobileMenu}
      {renderMenu}

      {/* Confirm Dialog for Logout */}
      <ConfirmDialog
        isVisible={logoutDialogOpen}
        title="Xác nhận đăng xuất"
        content="Bạn có chắc chắn muốn đăng xuất khỏi hệ thống?"
        acceptButton="Đăng xuất"
        cancelButton="Hủy"
        handleClose={handleLogoutCancel}
        handleAccept={handleLogoutConfirm}
      />
    </Box>
  );
}

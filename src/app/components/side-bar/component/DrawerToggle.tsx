import { IconButton } from "@mui/material";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import Logo from "../../../assets/images/logo.png";

interface DrawerToggleProps {
  open: boolean;
  onToggle: () => void;
}

export default function DrawerToggle({ open, onToggle }: DrawerToggleProps) {
  return (
    <>
      {open && <img src={Logo} alt="Logo" className="sidebar-logo" />}
      <IconButton
        onClick={onToggle}
        className="sidebar-toggle-btn"
        size="small"
        sx={{ color: "white" }}
      >
        {open ? <ChevronLeftIcon /> : <ChevronRightIcon />}
      </IconButton>
    </>
  );
}

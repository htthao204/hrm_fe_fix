import { ReactNode } from "react";

export interface MenuItem {
  text: string;
  icon: ReactNode;
  route: string;
  hasSubmenu?: boolean;
  submenu?: SubMenuItem[];
  requiredRole?: string[];
}

export interface SubMenuItem {
  text: string;
  route: string;
  icon?: ReactNode;
  requiredRole?: string[];
}

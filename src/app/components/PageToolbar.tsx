import React from "react";
import Toolbar from "./Toolbar";

interface PageToolbarProps {
  title?: string;
  subtitle?: string;
  breadcrumbs?: Array<{ label: string; href?: string; active?: boolean }>;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

const PageToolbar: React.FC<PageToolbarProps> = ({
  title,
  subtitle,
  breadcrumbs,
  actions,
  children,
}) => {
  return (
    <Toolbar
      title={title}
      subtitle={subtitle}
      breadcrumbs={breadcrumbs}
      actions={actions}
    >
      {children}
    </Toolbar>
  );
};

export default PageToolbar;

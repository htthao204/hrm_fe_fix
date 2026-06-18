import React from "react";
import { Box, Typography, Breadcrumbs, Link } from "@mui/material";
import { NavigateNext } from "@mui/icons-material";
import "./Toolbar.css";

interface BreadcrumbItem {
  label: string;
  href?: string;
  active?: boolean;
}

interface ToolbarProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

const Toolbar: React.FC<ToolbarProps> = ({
  title,
  subtitle,
  breadcrumbs = [],
  actions,
  children,
}) => {
  return (
    <Box className="toolbar-container">
      {/* Breadcrumbs */}
      {breadcrumbs.length > 0 && (
        <Box className="toolbar-breadcrumbs">
          <Breadcrumbs
            separator={<NavigateNext fontSize="small" />}
            aria-label="breadcrumb"
          >
            {breadcrumbs.map((item, index) =>
              item.active ? (
                <Typography key={index} className="breadcrumb-active">
                  {item.label}
                </Typography>
              ) : (
                <Link
                  key={index}
                  href={item.href}
                  className="breadcrumb-link"
                  underline="hover"
                >
                  {item.label}
                </Link>
              )
            )}
          </Breadcrumbs>
        </Box>
      )}

      {/* Main Header */}
      <Box className="toolbar-header">
        <Box className="toolbar-title-section">
          <Typography variant="h4" component="h1" className="toolbar-title">
            {title}
          </Typography>
          {subtitle && (
            <Typography
              variant="h6"
              component="h2"
              className="toolbar-subtitle"
            >
              {subtitle}
            </Typography>
          )}
        </Box>

        {/* Actions */}
        {actions && <Box className="toolbar-actions">{actions}</Box>}
      </Box>

      {children && <Box className="toolbar-content">{children}</Box>}
    </Box>
  );
};

export default Toolbar;

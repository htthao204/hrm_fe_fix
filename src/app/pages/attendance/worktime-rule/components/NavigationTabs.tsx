import React from "react";
import { Paper, Box, Button } from "@mui/material";
import { Schedule, WbSunny, AccessTime, NightsStay } from "@mui/icons-material";

interface NavigationTabsProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
}

const NavigationTabs: React.FC<NavigationTabsProps> = ({
  activeSection,
  onSectionChange,
}) => {
  const tabs = [
    { id: "basic", label: "Giờ làm việc cơ bản", icon: <Schedule /> },
    { id: "days", label: "Ngày làm việc", icon: <WbSunny /> },
    { id: "breaks", label: "Giờ nghỉ", icon: <AccessTime /> },
    { id: "advanced", label: "Tính năng nâng cao", icon: <NightsStay /> },
  ];

  return (
    <Paper sx={{ mb: 3, p: 1, borderRadius: 2 }}>
      <Box sx={{ display: "flex", gap: 1 }}>
        {tabs.map((tab) => (
          <Button
            key={tab.id}
            startIcon={tab.icon}
            onClick={() => onSectionChange(tab.id)}
            variant={activeSection === tab.id ? "contained" : "outlined"}
            sx={{ borderRadius: 2, flex: 1 }}
          >
            {tab.label}
          </Button>
        ))}
      </Box>
    </Paper>
  );
};

export default NavigationTabs;

import React from "react";
import { Paper, Button, Box } from "@mui/material";
import { Settings, Event, AutoAwesome, Warning } from "@mui/icons-material";
import type { TabConfig } from "../../../../../types/overtimeRulesType";

interface Props {
  activeTab: string;
  onTabChange: (tabId: string) => void;
}

const tabs: TabConfig[] = [
  { id: "general", label: "Cài đặt chung", icon: <Settings /> },
  { id: "rates", label: "Hệ số lương", icon: <Event /> },
  { id: "approval", label: "Phê duyệt", icon: <AutoAwesome /> },
  { id: "restrictions", label: "Hạn chế", icon: <Warning /> },
];

export default function NavigationTabs({ activeTab, onTabChange }: Props) {
  return (
    <Paper sx={{ mb: 3, p: 1, borderRadius: 2 }}>
      <Box sx={{ display: "flex", gap: 1 }}>
        {tabs.map((tab) => (
          <Button
            key={tab.id}
            startIcon={tab.icon}
            onClick={() => onTabChange(tab.id)}
            variant={activeTab === tab.id ? "contained" : "outlined"}
            sx={{ borderRadius: 2, flex: 1 }}
          >
            {tab.label}
          </Button>
        ))}
      </Box>
    </Paper>
  );
}

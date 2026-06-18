import React, { useState, useEffect } from "react";
import { Box, Paper, Alert, Grid } from "@mui/material";
import { Save, Restore } from "@mui/icons-material";
import "./WorkTimeRulesPage.css";
import { workTimeRulesApi } from "../services/workTimeRulesApi";
import type { WorkTimeRules } from "./types/workTimeTypes";
import HeaderSection from "./components/HeaderSection";
import NavigationTabs from "./components/NavigationTabs";
import BasicWorkTimeSection from "./components/BasicWorkTimeSection";
import WorkingDaysSection from "./components/WorkingDaysSection";
import AdvancedFeaturesSection from "./components/AdvancedFeaturesSection";
import BreakTimesSection from "./components/BreakTimesSection";
import ActionButtons from "./components/ActionButtons";

const defaultRules: WorkTimeRules = {
  companyName: "Công ty của bạn",
  startTime: "08:00",
  endTime: "17:00",
  workingDays: [2, 3, 4, 5, 6],
  isFlexibleTime: false,
  flexibleStart: "07:00",
  flexibleEnd: "09:00",
  overtimeEnabled: true,
  nightShiftEnabled: false,
  nightShiftStart: "22:00",
  nightShiftEnd: "06:00",
  breakTimes: [
    {
      name: "Nghỉ trưa",
      startTime: "12:00",
      endTime: "13:00",
      duration: 60,
      isPaid: false,
    },
  ],
  specialDays: [],
};

export default function WorkTimeRulesPage() {
  const [rules, setRules] = useState<WorkTimeRules>(defaultRules);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [activeSection, setActiveSection] = useState("basic");

  useEffect(() => {
    loadRules();
  }, []);

  const loadRules = async () => {
    try {
      const response = await workTimeRulesApi.get();
      if (response.data.success) {
        setRules(response.data.data || defaultRules);
      }
    } catch (error) {
      console.error("Lỗi tải quy định:", error);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const response = await workTimeRulesApi.update(rules);
      if (response.data.success) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch (error) {
      console.error("Lỗi lưu quy định:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setRules(defaultRules);
  };

  const updateRules = (updates: Partial<WorkTimeRules>) => {
    setRules((prev) => ({ ...prev, ...updates }));
  };

  const calculateWorkingHours = () => {
    const start = new Date(`1970-01-01T${rules.startTime}`);
    const end = new Date(`1970-01-01T${rules.endTime}`);
    const diffMs = end.getTime() - start.getTime();
    const totalMinutes = diffMs / (1000 * 60);

    const breakMinutes = rules.breakTimes.reduce(
      (total, breakTime) => total + breakTime.duration,
      0
    );

    return (totalMinutes - breakMinutes) / 60;
  };

  return (
    <Box className="work-time-rules-container">
      {/* Header */}
      <HeaderSection saved={saved} />

      {/* Navigation Tabs */}
      <NavigationTabs
        activeSection={activeSection}
        onSectionChange={setActiveSection}
      />

      <Grid container spacing={3}>
        {/* Giờ làm việc cơ bản */}
        {(activeSection === "basic" || activeSection === "all") && (
          <BasicWorkTimeSection
            rules={rules}
            onRulesChange={updateRules}
            workingHours={calculateWorkingHours()}
          />
        )}

        {/* Ngày làm việc trong tuần */}
        {(activeSection === "days" || activeSection === "all") && (
          <WorkingDaysSection rules={rules} onRulesChange={updateRules} />
        )}

        {/* Tính năng bổ sung */}
        {(activeSection === "advanced" || activeSection === "all") && (
          <AdvancedFeaturesSection rules={rules} onRulesChange={updateRules} />
        )}

        {/* Thời gian nghỉ */}
        {(activeSection === "breaks" || activeSection === "all") && (
          <BreakTimesSection rules={rules} onRulesChange={updateRules} />
        )}
      </Grid>

      {/* Action buttons */}
      <ActionButtons
        loading={loading}
        onReset={handleReset}
        onSave={handleSave}
      />
    </Box>
  );
}

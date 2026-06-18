import React, { useState, useEffect } from "react";
import { Box, Grid, Typography, CircularProgress } from "@mui/material";
import "./OvertimeRulesPage.css";
import overtimeApi from "../../../../api/overtimeApi";

import NavigationTabs from "./components/NavigationTabs";
import GeneralSettings from "./components/GeneralSettings";
import RateConfigurations from "./components/RateConfigurations";
import RateConfigurationForm from "./components/RateConfigurationForm";
import AutoApprovalSettings from "./components/AutoApprovalSettings";
import RestrictionsSettings from "./components/RestrictionsSettings";
import ActionButtons from "./components/ActionButtons";

import OvertimeToolbar from "./components/OvertimeToolbar";
import type {
  OvertimeRules,
  RateConfiguration,
} from "../services/overtimeRulesApi";

// Default rules
const defaultRules: OvertimeRules = {
  companyName: "Công ty của bạn",
  enabled: true,
  requireApproval: true,
  maxDailyHours: 4,
  maxWeeklyHours: 12,
  maxMonthlyHours: 40,
  rateConfigurations: [],
  specialDayRates: [],
  restrictions: [
    {
      type: "consecutive_days",
      value: 7,
      message: "Không được làm thêm quá 7 ngày liên tiếp",
    },
  ],
  autoApprovalSettings: [
    {
      condition: "overtime_under_2_hours",
      enabled: true,
      maxHours: 2,
      requireManagerCheck: false,
    },
  ],
};

// Helper functions
const parseMultiplier = (multiplier: any): number => {
  if (typeof multiplier === "string") {
    return parseFloat(multiplier) || 1.5;
  }
  return multiplier || 1.5;
};

const parseMinHours = (minHours: any): number => {
  if (typeof minHours === "string") {
    return parseFloat(minHours) || 1;
  }
  return minHours || 1;
};

export default function OvertimeRulesPage() {
  const [rules, setRules] = useState<OvertimeRules>(defaultRules);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [editingRate, setEditingRate] = useState<RateConfiguration | null>(
    null
  );
  const [showRateForm, setShowRateForm] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const [activeTab, setActiveTab] = useState("general");
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  useEffect(() => {
    loadRules();
  }, []);

  const loadRules = async () => {
    try {
      setLoading(true);
      const response = await overtimeApi.getAll();

      if (response.success && response.data && response.data.length > 0) {
        const rulesData = response.data;

        //  Map data chính xác từ backend
        const mappedRules: OvertimeRules = {
          companyName: "Công ty của bạn",
          enabled: true,
          requireApproval: true,
          maxDailyHours: 4,
          maxWeeklyHours: 12,
          maxMonthlyHours: 40,
          rateConfigurations: rulesData.map((rule: any) => ({
            id: rule.id,
            name: rule.name,
            multiplier: rule.multiplier,
            startTime: rule.startTime,
            endTime: rule.endTime,
            applyDays: rule.applyDays,
            minHours: rule.minHours,
            description: rule.description,
            isActive: rule.isActive,
            created_at: rule.created_at,
            updated_at: rule.updated_at,
          })),
          specialDayRates: [],
          restrictions: [
            {
              type: "consecutive_days",
              value: 7,
              message: "Không được làm thêm quá 7 ngày liên tiếp",
            },
          ],
          autoApprovalSettings: [
            {
              condition: "overtime_under_2_hours",
              enabled: true,
              maxHours: 2,
              requireManagerCheck: false,
            },
          ],
        };

        setRules(mappedRules);
      } else {
        setRules(defaultRules);
      }
    } catch (error) {
      console.error("Lỗi tải quy định:", error);
      setRules(defaultRules);
    } finally {
      setLoading(false);
      setInitialized(true);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      // Convert frontend format sang backend format
      const backendRules = rules.rateConfigurations.map((rate) => {
        // Xác định applyDays dựa trên dayType
        let applyDays = "1,2,3,4,5"; // Mặc định ngày thường
        if (rate.dayType === "weekend") {
          applyDays = "6,7";
        } else if (rate.dayType === "holiday") {
          applyDays = "holiday";
        }

        return {
          name: rate.name,
          multiplier: rate.rate,
          startTime: rate.startTime ? `${rate.startTime}:00` : "17:00:00",
          endTime: rate.endTime ? `${rate.endTime}:00` : "22:00:00",
          applyDays: applyDays,
          minHours: rate.minHours,
          description: `${getDayTypeLabel(rate.dayType)} - ${getTimePeriodLabel(
            rate.timePeriod
          )} - Hệ số ${rate.rate}x`,
          isActive: true,
        };
      });

      // Kiểm tra và xử lý từng rule
      const savePromises = backendRules.map(async (rule) => {
        try {
          // Nếu rule có id, thực hiện update, ngược lại tạo mới
          const originalRate = rules.rateConfigurations.find(
            (r) =>
              r.name === rule.name &&
              r.dayType ===
                (rule.applyDays === "6,7"
                  ? "weekend"
                  : rule.applyDays === "holiday"
                  ? "holiday"
                  : "normal")
          );

          if (originalRate?.id) {
            // Update existing rule
            return await overtimeApi.update(originalRate.id, rule);
          } else {
            // Create new rule
            return await overtimeApi.create(rule);
          }
        } catch (error) {
          console.error(`Lỗi lưu rule ${rule.name}:`, error);
          throw error;
        }
      });

      await Promise.all(savePromises);

      // Reload data sau khi save
      await loadRules();

      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error("Lỗi lưu quy định:", error);
      alert("Có lỗi xảy ra khi lưu quy định. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setRules(defaultRules);
  };

  // Validation function
  const validateRateConfiguration = (rate: RateConfiguration): string[] => {
    const errors: string[] = [];

    if (!rate.name.trim()) {
      errors.push("Tên cấu hình không được để trống");
    }

    if (rate.rate < 1 || rate.rate > 5) {
      errors.push("Hệ số lương phải từ 1 đến 5");
    }

    if (rate.minHours < 0.5) {
      errors.push("Số giờ tối thiểu phải lớn hơn 0.5");
    }

    if (rate.maxHours < rate.minHours) {
      errors.push("Số giờ tối đa phải lớn hơn số giờ tối thiểu");
    }

    if (rate.startTime && rate.endTime && rate.startTime >= rate.endTime) {
      errors.push("Giờ kết thúc phải sau giờ bắt đầu");
    }

    return errors;
  };

  const saveRateConfiguration = () => {
    if (editingRate) {
      const errors = validateRateConfiguration(editingRate);
      if (errors.length > 0) {
        alert("Lỗi validation:\n" + errors.join("\n"));
        return;
      }

      const currentRates = rules.rateConfigurations || [];
      const newRates = editingRate.id
        ? currentRates.map((rate) =>
            rate.id === editingRate.id ? editingRate : rate
          )
        : [...currentRates, { ...editingRate, id: Date.now() }];

      setRules({ ...rules, rateConfigurations: newRates });
      setShowRateForm(false);
      setEditingRate(null);
    }
  };

  const editRateConfiguration = (rate: RateConfiguration) => {
    setEditingRate(rate);
    setShowRateForm(true);
  };

  // Xóa rate configuration
  const removeRateConfiguration = async (index: number) => {
    const rateToDelete = rules.rateConfigurations[index];

    if (!rateToDelete.id) {
      // Nếu không có id, chỉ xóa locally
      const newRates = rules.rateConfigurations.filter((_, i) => i !== index);
      setRules({ ...rules, rateConfigurations: newRates });
      return;
    }

    try {
      setActionLoading(rateToDelete.id);
      await overtimeApi.delete(rateToDelete.id);

      // Cập nhật local state sau khi xóa thành công
      const newRates = rules.rateConfigurations.filter((_, i) => i !== index);
      setRules({ ...rules, rateConfigurations: newRates });

      alert("Đã xóa cấu hình thành công!");
    } catch (error) {
      console.error("Lỗi xóa cấu hình:", error);
      alert("Có lỗi xảy ra khi xóa cấu hình. Vui lòng thử lại.");
    } finally {
      setActionLoading(null);
    }
  };

  // Toggle active status
  const toggleRuleActive = async (ruleId: number, isActive: boolean) => {
    try {
      await overtimeApi.update(ruleId, { isActive });
      await loadRules(); // Reload data
    } catch (error) {
      console.error("Lỗi cập nhật trạng thái:", error);
    }
  };

  // Helper functions
  const getDayTypeLabel = (type: string) => {
    switch (type) {
      case "normal":
        return "Ngày thường";
      case "weekend":
        return "Cuối tuần";
      case "holiday":
        return "Ngày lễ";
      default:
        return type;
    }
  };

  const getTimePeriodLabel = (period: string) => {
    switch (period) {
      case "normal":
        return "Giờ hành chính";
      case "night":
        return "Ban đêm";
      default:
        return period;
    }
  };

  const getDayTypeColor = (type: string) => {
    switch (type) {
      case "normal":
        return "primary";
      case "weekend":
        return "warning";
      case "holiday":
        return "error";
      default:
        return "default";
    }
  };

  if (!initialized) {
    return (
      <Box className="overtime-rules-container">
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "50vh",
          }}
        >
          <CircularProgress />
          <Typography sx={{ ml: 2 }}>
            Đang tải quy định làm thêm giờ...
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box className="overtime-rules-container">
      <OvertimeToolbar />
      <NavigationTabs activeTab={activeTab} onTabChange={setActiveTab} />

      <Grid container spacing={3}>
        {activeTab === "general" && (
          <Grid item xs={12} style={{ width: "100%" }}>
            <GeneralSettings rules={rules} onRulesChange={setRules} />
          </Grid>
        )}

        {/* Hệ số lương */}
        {activeTab === "rates" && (
          <Grid item xs={12} sx={{ width: "100%" }}>
            <Box sx={{ overflow: "auto" }}>
              <RateConfigurations
                rules={rules}
                loading={loading}
                actionLoading={actionLoading}
                onAddRate={() => {
                  setEditingRate({
                    name: "",
                    dayType: "normal",
                    timePeriod: "normal",
                    rate: 1.5,
                    startTime: "17:00",
                    endTime: "22:00",
                    minHours: 1,
                    maxHours: 4,
                  });
                  setShowRateForm(true);
                }}
                onEditRate={editRateConfiguration}
                onDeleteRate={removeRateConfiguration}
                getDayTypeLabel={getDayTypeLabel}
                getTimePeriodLabel={getTimePeriodLabel}
                getDayTypeColor={getDayTypeColor}
              />
            </Box>
          </Grid>
        )}

        {/* Phê duyệt tự động */}
        {activeTab === "approval" && (
          <Grid item xs={12} md={6} style={{ width: "100%" }}>
            <AutoApprovalSettings rules={rules} onRulesChange={setRules} />
          </Grid>
        )}

        {/* Hạn chế */}
        {activeTab === "restrictions" && (
          <Grid item xs={12} md={6} style={{ width: "100%" }}>
            <RestrictionsSettings rules={rules} onRulesChange={setRules} />
          </Grid>
        )}
      </Grid>

      {/* Form cấu hình hệ số lương */}
      <RateConfigurationForm
        open={showRateForm}
        editingRate={editingRate}
        onClose={() => {
          setShowRateForm(false);
          setEditingRate(null);
        }}
        onSave={saveRateConfiguration}
        onRateChange={setEditingRate}
      />

      {/* Nút hành động */}
      <ActionButtons
        loading={loading}
        onSave={handleSave}
        onReset={handleReset}
      />
    </Box>
  );
}

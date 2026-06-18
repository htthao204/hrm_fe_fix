// src/components/salary/SalaryRuleConfiguration.tsx
import React, { useState } from "react";
import type {
  Allowance,
  BonusRule,
  InsuranceConfig,
  OTRule,
  PayrollSchedule,
  SalaryStructure,
  TaxConfig,
} from "./components/types/salary.types";
import TabNavigation from "./components/tabs/TabNavigation";
import BasicTab from "./components/tabs/BasicTab";
import AllowanceTab from "./components/tabs/AllowanceTab";
import StructureTab from "./components/tabs/StructureTab";
import TaxInsuranceTab from "./components/tabs/TaxInsuranceTab";
import ScheduleTab from "./components/tabs/ScheduleTab";
import AdvancedTab from "./components/tabs/AdvancedTab";
import FormulaTab from "./components/tabs/FormulaTab";
import ActionButtons from "./components/tabs/ActionButtons";
import BonusTab from "./components/tabs/BonusTab";
import "./SalaryRuleConfiguration.css";
const SalaryRuleConfiguration: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>("basic");

  // === States ===
  const [workingDays, setWorkingDays] = useState<number>(26);
  const [dailyHours, setDailyHours] = useState<number>(8);

  const [otRules, setOtRules] = useState<OTRule[]>([
    {
      dayType: "weekday",
      multiplier: 1.5,
      startTime: "18:00",
      endTime: "22:00",
      minimumHours: 1,
    },
    {
      dayType: "weekend",
      multiplier: 2.0,
      startTime: "08:00",
      endTime: "22:00",
      minimumHours: 4,
    },
    {
      dayType: "holiday",
      multiplier: 3.0,
      startTime: "00:00",
      endTime: "24:00",
      minimumHours: 0,
    },
  ]);

  const [allowances, setAllowances] = useState<Allowance[]>([
    {
      id: "1",
      name: "Phụ cấp ăn trưa",
      type: "fixed",
      value: 730000,
      applicableTo: "all",
      isTaxable: false,
    },
    {
      id: "2",
      name: "Phụ cấp xăng xe",
      type: "fixed",
      value: 500000,
      applicableTo: "sales",
      isTaxable: true,
    },
  ]);

  const [bonusRules, setBonusRules] = useState<BonusRule[]>([
    {
      id: "1",
      name: "Thưởng doanh số",
      formula: "5% trên doanh số vượt 100%",
      applicableTo: "sales",
      type: "individual",
      conditions: [{ field: "revenue", operator: ">=", value: 100000000 }],
      isTaxable: true,
    },
  ]);

  const [salaryStructures, setSalaryStructures] = useState<SalaryStructure[]>([
    {
      id: "1",
      name: "Cấu trúc Nhân viên",
      type: "monthly",
      components: ["1", "2"],
      applicableTo: ["employee"],
      isActive: true,
    },
    {
      id: "2",
      name: "Cấu trúc Kinh doanh",
      type: "hybrid",
      components: ["1", "2"],
      applicableTo: ["sales"],
      isActive: true,
    },
  ]);

  const [taxConfig, setTaxConfig] = useState<TaxConfig>({
    personalDeduction: 11000000,
    dependentDeduction: 4400000,
    region: "Miền Bắc",
    taxBrackets: [
      { min: 0, max: 5000000, rate: 0.05 },
      { min: 5000000, max: 10000000, rate: 0.1 },
      { min: 10000000, max: 18000000, rate: 0.15 },
      { min: 18000000, max: 32000000, rate: 0.2 },
      { min: 32000000, max: 52000000, rate: 0.25 },
      { min: 52000000, max: 80000000, rate: 0.3 },
      { min: 80000000, max: Infinity, rate: 0.35 },
    ],
  });

  const [insuranceConfig, setInsuranceConfig] = useState<InsuranceConfig>({
    socialInsurance: {
      companyRate: 17.5,
      employeeRate: 8,
      maxSalary: 29800000,
    },
    healthInsurance: { companyRate: 3, employeeRate: 1.5, maxSalary: 29800000 },
    unemploymentInsurance: {
      companyRate: 1,
      employeeRate: 1,
      maxSalary: 88400000,
    },
  });

  const [payrollSchedule, setPayrollSchedule] = useState<PayrollSchedule>({
    calculationDay: 25,
    approvalDay: 28,
    paymentDay: 5,
    cutoffDate: 20,
  });

  const [advancedSettings, setAdvancedSettings] = useState({
    roundingMethod: "round" as "round" | "floor" | "ceil",
    decimalPlaces: 0,
    autoCalculate: true,
    notifyOnCompletion: true,
    backupBeforeCalculation: true,
    auditLogRetention: 365,
  });

  // === Tabs Config ===
  const tabs = [
    { id: "basic", label: "Lương Cơ Bản & Công", icon: "chart" },
    { id: "allowance", label: "Phụ cấp", icon: "pizza" },
    { id: "bonus", label: "Quy tắc Thưởng", icon: "trophy" },
    { id: "structure", label: "Cấu trúc Lương", icon: "building" },
    { id: "tax", label: "Thuế & Bảo hiểm", icon: "bank" },
    { id: "schedule", label: "Lịch Tính lương", icon: "calendar" },
    { id: "advanced", label: "Cài đặt Nâng cao", icon: "gear" },
    { id: "formula", label: "Công thức Tổng hợp", icon: "calculator" },
  ];

  // === Handlers ===
  const handleOTRuleChange = (
    index: number,
    field: keyof OTRule,
    value: any
  ) => {
    const newRules = [...otRules];
    newRules[index] = { ...newRules[index], [field]: value };
    setOtRules(newRules);
  };

  const addAllowance = () => {
    setAllowances([
      ...allowances,
      {
        id: Date.now().toString(),
        name: "Phụ cấp mới",
        type: "fixed",
        value: 0,
        applicableTo: "all",
        isTaxable: false,
      },
    ]);
  };

  const updateAllowance = (id: string, field: keyof Allowance, value: any) => {
    setAllowances(
      allowances.map((a) => (a.id === id ? { ...a, [field]: value } : a))
    );
  };

  const deleteAllowance = (id: string) => {
    setAllowances(allowances.filter((a) => a.id !== id));
  };

  const addBonusRule = () => {
    setBonusRules([
      ...bonusRules,
      {
        id: Date.now().toString(),
        name: "Quy tắc thưởng mới",
        formula: "",
        applicableTo: "all",
        type: "individual",
        conditions: [],
        isTaxable: true,
      },
    ]);
  };

  const addSalaryStructure = () => {
    setSalaryStructures([
      ...salaryStructures,
      {
        id: Date.now().toString(),
        name: "Cấu trúc mới",
        type: "monthly",
        components: [],
        applicableTo: ["all"],
        isActive: true,
      },
    ]);
  };

  const updateInsuranceConfig = (
    category: keyof InsuranceConfig,
    field: "companyRate" | "employeeRate" | "maxSalary",
    value: number
  ) => {
    setInsuranceConfig((prev) => ({
      ...prev,
      [category]: { ...prev[category], [field]: value },
    }));
  };

  return (
    <div className="salary-rule-configuration">
      <h1>Quản lý Quy tắc Tính lương</h1>

      <TabNavigation
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      <div className="tab-content">
        {/* Tab: Basic */}
        {activeTab === "basic" && (
          <BasicTab
            workingDays={workingDays}
            dailyHours={dailyHours}
            otRules={otRules}
            onWorkingDaysChange={setWorkingDays}
            onDailyHoursChange={setDailyHours}
            onOTRuleChange={handleOTRuleChange}
          />
        )}

        {/* Tab: Allowance */}
        {activeTab === "allowance" && (
          <AllowanceTab
            allowances={allowances}
            onAdd={addAllowance}
            onUpdate={updateAllowance}
            onDelete={deleteAllowance}
          />
        )}

        {/* Tab: Bonus */}
        {activeTab === "bonus" && (
          <BonusTab bonusRules={bonusRules} onAdd={addBonusRule} />
        )}

        {/* Tab: Structure */}
        {activeTab === "structure" && (
          <StructureTab
            salaryStructures={salaryStructures}
            allowances={allowances}
            bonusRules={bonusRules}
            onAdd={addSalaryStructure}
          />
        )}

        {/* Tab: Tax & Insurance */}
        {activeTab === "tax" && (
          <TaxInsuranceTab
            taxConfig={taxConfig}
            insuranceConfig={insuranceConfig}
            onTaxConfigChange={(field, value) =>
              setTaxConfig({ ...taxConfig, [field]: value })
            }
            onInsuranceChange={updateInsuranceConfig}
          />
        )}

        {/* Tab: Schedule */}
        {activeTab === "schedule" && (
          <ScheduleTab
            schedule={payrollSchedule}
            onChange={(field, value) =>
              setPayrollSchedule({ ...payrollSchedule, [field]: value })
            }
          />
        )}

        {/* Tab: Advanced */}
        {activeTab === "advanced" && (
          <AdvancedTab
            settings={advancedSettings}
            onChange={(field, value) =>
              setAdvancedSettings({ ...advancedSettings, [field]: value })
            }
          />
        )}

        {/* Tab: Formula */}
        {activeTab === "formula" && (
          <FormulaTab
            workingDays={workingDays}
            allowances={allowances}
            bonusRules={bonusRules}
          />
        )}
      </div>

      <ActionButtons />
    </div>
  );
};

export default SalaryRuleConfiguration;

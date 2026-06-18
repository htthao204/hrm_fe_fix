// src/components/salary/tabs/BasicTab.tsx
import React from "react";
import type { OTRule } from "../types/salary.types";

interface BasicTabProps {
  workingDays: number;
  dailyHours: number;
  otRules: OTRule[];
  onWorkingDaysChange: (value: number) => void;
  onDailyHoursChange: (value: number) => void;
  onOTRuleChange: (index: number, field: keyof OTRule, value: any) => void;
}

const BasicTab: React.FC<BasicTabProps> = ({
  workingDays,
  dailyHours,
  otRules,
  onWorkingDaysChange,
  onDailyHoursChange,
  onOTRuleChange,
}) => {
  return (
    <div className="config-card">
      <h3>Lương Cơ Bản & Công</h3>

      <div className="form-group">
        <label>Ngày công chuẩn / tháng:</label>
        <input
          type="number"
          value={workingDays}
          onChange={(e) => onWorkingDaysChange(Number(e.target.value))}
        />
      </div>

      <div className="form-group">
        <label>Giờ làm việc tiêu chuẩn / ngày:</label>
        <input
          type="number"
          value={dailyHours}
          onChange={(e) => onDailyHoursChange(Number(e.target.value))}
        />
      </div>

      <div className="form-group">
        <label>Công thức tính lương cơ bản:</label>
        <select>
          <option>(Lương cơ bản / Ngày công chuẩn) * Ngày công thực tế</option>
          <option>(Lương cơ bản * Ngày công thực tế) / Ngày công chuẩn</option>
        </select>
      </div>

      <div className="form-group">
        <label>Quy tắc làm thêm giờ (OT):</label>
        <div className="data-table-container">
          <table className="rule-table">
            <thead>
              <tr>
                <th>Loại ngày</th>
                <th>Hệ số lương</th>
                <th>Giờ bắt đầu</th>
                <th>Giờ kết thúc</th>
                <th>Giờ tối thiểu</th>
              </tr>
            </thead>
            <tbody>
              {otRules.map((rule, index) => (
                <tr key={rule.dayType}>
                  <td>
                    {rule.dayType === "weekday" && "Ngày thường"}
                    {rule.dayType === "weekend" && "Thứ 7, Chủ nhật"}
                    {rule.dayType === "holiday" && "Ngày lễ"}
                  </td>
                  <td>
                    <input
                      type="number"
                      step="0.1"
                      value={rule.multiplier}
                      onChange={(e) =>
                        onOTRuleChange(
                          index,
                          "multiplier",
                          Number(e.target.value)
                        )
                      }
                    />{" "}
                    x
                  </td>
                  <td>
                    <input
                      type="time"
                      value={rule.startTime}
                      onChange={(e) =>
                        onOTRuleChange(index, "startTime", e.target.value)
                      }
                    />
                  </td>
                  <td>
                    <input
                      type="time"
                      value={rule.endTime}
                      onChange={(e) =>
                        onOTRuleChange(index, "endTime", e.target.value)
                      }
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={rule.minimumHours}
                      onChange={(e) =>
                        onOTRuleChange(
                          index,
                          "minimumHours",
                          Number(e.target.value)
                        )
                      }
                    />{" "}
                    giờ
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default BasicTab;

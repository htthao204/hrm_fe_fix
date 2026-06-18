// src/components/salary/tabs/AdvancedTab.tsx
import React from "react";

interface AdvancedSettings {
  roundingMethod: "round" | "floor" | "ceil";
  decimalPlaces: number;
  autoCalculate: boolean;
  notifyOnCompletion: boolean;
  backupBeforeCalculation: boolean;
  auditLogRetention: number;
}

interface AdvancedTabProps {
  settings: AdvancedSettings;
  onChange: <K extends keyof AdvancedSettings>(
    field: K,
    value: AdvancedSettings[K]
  ) => void;
}

const AdvancedTab: React.FC<AdvancedTabProps> = ({ settings, onChange }) => {
  return (
    <div className="config-card">
      <h3>Cài đặt Nâng cao</h3>

      <div className="advanced-settings">
        <div className="setting-group">
          <h4>Tính toán & Làm tròn</h4>
          <div className="form-group">
            <label>Phương pháp làm tròn:</label>
            <select
              value={settings.roundingMethod}
              onChange={(e) =>
                onChange("roundingMethod", e.target.value as any)
              }
            >
              <option value="round">Làm tròn gần nhất</option>
              <option value="floor">Làm tròn xuống</option>
              <option value="ceil">Làm tròn lên</option>
            </select>
          </div>

          <div className="form-group">
            <label>Số chữ số thập phân:</label>
            <input
              type="number"
              min="0"
              max="2"
              value={settings.decimalPlaces}
              onChange={(e) =>
                onChange("decimalPlaces", Number(e.target.value))
              }
            />
          </div>
        </div>

        <div className="setting-group">
          <h4>Tự động hóa</h4>
          <div className="checkbox-group">
            <label>
              <input
                type="checkbox"
                checked={settings.autoCalculate}
                onChange={(e) => onChange("autoCalculate", e.target.checked)}
              />
              Tự động tính lương theo lịch
            </label>
            <label>
              <input
                type="checkbox"
                checked={settings.notifyOnCompletion}
                onChange={(e) =>
                  onChange("notifyOnCompletion", e.target.checked)
                }
              />
              Thông báo khi hoàn thành tính lương
            </label>
            <label>
              <input
                type="checkbox"
                checked={settings.backupBeforeCalculation}
                onChange={(e) =>
                  onChange("backupBeforeCalculation", e.target.checked)
                }
              />
              Sao lưu trước khi tính lương
            </label>
          </div>
        </div>

        <div className="setting-group">
          <h4>Bảo mật & Lưu trữ</h4>
          <div className="form-group">
            <label>Thời gian lưu trữ nhật ký (ngày):</label>
            <input
              type="number"
              min="30"
              max="1095"
              value={settings.auditLogRetention}
              onChange={(e) =>
                onChange("auditLogRetention", Number(e.target.value))
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdvancedTab;

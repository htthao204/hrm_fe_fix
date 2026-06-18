// src/components/salary/tabs/TaxInsuranceTab.tsx
import React from "react";
import type { InsuranceConfig, TaxConfig } from "../types/salary.types";

interface TaxInsuranceTabProps {
  taxConfig: TaxConfig;
  insuranceConfig: InsuranceConfig;
  onTaxConfigChange: (field: keyof TaxConfig, value: any) => void;
  onInsuranceChange: (
    category: keyof InsuranceConfig,
    field: "companyRate" | "employeeRate" | "maxSalary",
    value: number
  ) => void;
}

const TaxInsuranceTab: React.FC<TaxInsuranceTabProps> = ({
  taxConfig,
  insuranceConfig,
  onTaxConfigChange,
  onInsuranceChange,
}) => {
  const formatNumber = (num: number) => num.toLocaleString("vi-VN");

  return (
    <div className="config-card">
      <h3>Cấu hình Thuế & Bảo hiểm</h3>

      <div className="form-group">
        <label>Giảm trừ gia cảnh bản thân:</label>
        <input
          type="text"
          value={`${formatNumber(taxConfig.personalDeduction)} đ/tháng`}
          onChange={(e) => {
            const value = parseInt(e.target.value.replace(/\D/g), "") || 0;
            onTaxConfigChange("personalDeduction", value);
          }}
        />
      </div>

      <div className="form-group">
        <label>Giảm trừ người phụ thuộc:</label>
        <input
          type="text"
          value={`${formatNumber(taxConfig.dependentDeduction)} đ/tháng/người`}
          onChange={(e) => {
            const value = parseInt(e.target.value.replace(/\D/g), "") || 0;
            onTaxConfigChange("dependentDeduction", value);
          }}
        />
      </div>

      <div className="insurance-section">
        <h4>Bảo hiểm</h4>
        <div className="data-table-container">
          <table className="rule-table">
            <thead>
              <tr>
                <th>Loại bảo hiểm</th>
                <th>Tỷ lệ công ty</th>
                <th>Tỷ lệ NLĐ</th>
                <th>Mức lương tối đa</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>BHXH</td>
                <td>
                  <input
                    type="number"
                    step="0.1"
                    value={insuranceConfig.socialInsurance.companyRate}
                    onChange={(e) =>
                      onInsuranceChange(
                        "socialInsurance",
                        "companyRate",
                        Number(e.target.value)
                      )
                    }
                  />{" "}
                  %
                </td>
                <td>
                  <input
                    type="number"
                    step="0.1"
                    value={insuranceConfig.socialInsurance.employeeRate}
                    onChange={(e) =>
                      onInsuranceChange(
                        "socialInsurance",
                        "employeeRate",
                        Number(e.target.value)
                      )
                    }
                  />{" "}
                  %
                </td>
                <td>
                  <input
                    type="number"
                    value={insuranceConfig.socialInsurance.maxSalary}
                    onChange={(e) =>
                      onInsuranceChange(
                        "socialInsurance",
                        "maxSalary",
                        Number(e.target.value)
                      )
                    }
                  />
                </td>
              </tr>
              <tr>
                <td>BHYT</td>
                <td>
                  <input
                    type="number"
                    step="0.1"
                    value={insuranceConfig.healthInsurance.companyRate}
                    onChange={(e) =>
                      onInsuranceChange(
                        "healthInsurance",
                        "companyRate",
                        Number(e.target.value)
                      )
                    }
                  />{" "}
                  %
                </td>
                <td>
                  <input
                    type="number"
                    step="0.1"
                    value={insuranceConfig.healthInsurance.employeeRate}
                    onChange={(e) =>
                      onInsuranceChange(
                        "healthInsurance",
                        "employeeRate",
                        Number(e.target.value)
                      )
                    }
                  />{" "}
                  %
                </td>
                <td>
                  <input
                    type="number"
                    value={insuranceConfig.healthInsurance.maxSalary}
                    onChange={(e) =>
                      onInsuranceChange(
                        "healthInsurance",
                        "maxSalary",
                        Number(e.target.value)
                      )
                    }
                  />
                </td>
              </tr>
              <tr>
                <td>BHTN</td>
                <td>
                  <input
                    type="number"
                    step="0.1"
                    value={insuranceConfig.unemploymentInsurance.companyRate}
                    onChange={(e) =>
                      onInsuranceChange(
                        "unemploymentInsurance",
                        "companyRate",
                        Number(e.target.value)
                      )
                    }
                  />{" "}
                  %
                </td>
                <td>
                  <input
                    type="number"
                    step="0.1"
                    value={insuranceConfig.unemploymentInsurance.employeeRate}
                    onChange={(e) =>
                      onInsuranceChange(
                        "unemploymentInsurance",
                        "employeeRate",
                        Number(e.target.value)
                      )
                    }
                  />{" "}
                  %
                </td>
                <td>
                  <input
                    type="number"
                    value={insuranceConfig.unemploymentInsurance.maxSalary}
                    onChange={(e) =>
                      onInsuranceChange(
                        "unemploymentInsurance",
                        "maxSalary",
                        Number(e.target.value)
                      )
                    }
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TaxInsuranceTab;

// src/components/salary/tabs/BonusTab.tsx
import React from "react";
import type { BonusRule } from "../types/salary.types";

interface BonusTabProps {
  bonusRules: BonusRule[];
  onAdd: () => void;
  /** Optional: nếu muốn hỗ trợ edit/delete ngay trong tab */
  onUpdate?: (id: string, field: keyof BonusRule, value: any) => void;
  onDelete?: (id: string) => void;
}

const BonusTab: React.FC<BonusTabProps> = ({
  bonusRules,
  onAdd,
  onUpdate,
  onDelete,
}) => {
  const getApplicableLabel = (applicableTo: string) => {
    const map: Record<string, string> = {
      all: "Tất cả",
      sales: "NV Kinh doanh",
    };
    return map[applicableTo] ?? applicableTo;
  };

  const getTypeLabel = (type: BonusRule["type"]) => {
    const map: Record<BonusRule["type"], string> = {
      individual: "Cá nhân",
      team: "Nhóm",
      department: "Phòng ban",
    };
    return map[type];
  };

  return (
    <div className="config-card">
      <h3>Quy tắc Tính Thưởng</h3>

      <div className="rule-section">
        <h4>Thưởng Năng suất Cá nhân</h4>
        <button className="btn-add" onClick={onAdd}>
          + Thêm Quy tắc
        </button>

        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Tên chỉ tiêu</th>
                <th>Công thức tính</th>
                <th>Áp dụng cho</th>
                <th>Loại</th>
                <th>Chịu thuế</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {bonusRules.map((rule) => (
                <tr key={rule.id}>
                  <td>
                    {/* Nếu muốn edit inline */}
                    {onUpdate ? (
                      <input
                        value={rule.name}
                        onChange={(e) =>
                          onUpdate(rule.id, "name", e.target.value)
                        }
                      />
                    ) : (
                      rule.name
                    )}
                  </td>
                  <td>
                    {onUpdate ? (
                      <input
                        value={rule.formula}
                        onChange={(e) =>
                          onUpdate(rule.id, "formula", e.target.value)
                        }
                      />
                    ) : (
                      rule.formula
                    )}
                  </td>
                  <td>{getApplicableLabel(rule.applicableTo)}</td>
                  <td>{getTypeLabel(rule.type)}</td>
                  <td>
                    <input
                      type="checkbox"
                      checked={rule.isTaxable}
                      disabled={!onUpdate}
                      onChange={(e) =>
                        onUpdate?.(rule.id, "isTaxable", e.target.checked)
                      }
                    />
                  </td>
                  <td>
                    {onUpdate && (
                      <button
                        className="btn-secondary"
                        style={{ marginRight: "8px" }}
                        onClick={() => {
                          /* mở modal edit nếu cần */
                        }}
                      >
                        Sửa
                      </button>
                    )}
                    {onDelete && (
                      <button
                        className="btn-delete"
                        onClick={() => onDelete(rule.id)}
                      >
                        Xóa
                      </button>
                    )}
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

export default BonusTab;

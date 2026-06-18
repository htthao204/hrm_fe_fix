// src/components/salary/tabs/StructureTab.tsx
import React from "react";
import type {
  Allowance,
  BonusRule,
  SalaryStructure,
} from "../types/salary.types";

interface StructureTabProps {
  salaryStructures: SalaryStructure[];
  allowances: Allowance[];
  bonusRules: BonusRule[];
  onAdd: () => void;
}

const StructureTab: React.FC<StructureTabProps> = ({
  salaryStructures,
  allowances,
  bonusRules,
  onAdd,
}) => {
  const getComponentName = (id: string) => {
    const allowance = allowances.find((a) => a.id === id);
    const bonus = bonusRules.find((b) => b.id === id);
    return allowance?.name || bonus?.name || "Không xác định";
  };

  const getTypeLabel = (type: SalaryStructure["type"]) => {
    const map: Record<SalaryStructure["type"], string> = {
      monthly: "Theo tháng",
      hourly: "Theo giờ",
      commission: "Theo hoa hồng",
      project: "Theo dự án",
      hybrid: "Hỗn hợp",
    };
    return map[type];
  };

  return (
    <div className="config-card">
      <h3>Quản lý Cấu trúc Lương</h3>
      <button className="btn-add" onClick={onAdd}>
        + Thêm Cấu trúc Mới
      </button>

      <div className="structures-grid">
        {salaryStructures.map((structure) => (
          <div key={structure.id} className="structure-card">
            <div className="structure-header">
              <h4>{structure.name}</h4>
              <span
                className={`status-badge ${
                  structure.isActive ? "active" : "inactive"
                }`}
              >
                {structure.isActive ? "Đang kích hoạt" : "Ngừng kích hoạt"}
              </span>
            </div>
            <div className="  structure-details">
              <p>
                <strong>Loại lương:</strong> {getTypeLabel(structure.type)}
              </p>
              <p>
                <strong>Áp dụng cho:</strong>{" "}
                {structure.applicableTo.join(", ")}
              </p>
              <div className="structure-components">
                <strong>Thành phần:</strong>
                <ul>
                  {structure.components.length > 0 ? (
                    structure.components.map((compId) => (
                      <li key={compId}>{getComponentName(compId)}</li>
                    ))
                  ) : (
                    <li>Chưa có thành phần</li>
                  )}
                </ul>
              </div>
            </div>
            <div className="structure-actions">
              <button className="btn-secondary">Sửa</button>
              <button className="btn-delete">Xóa</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StructureTab;

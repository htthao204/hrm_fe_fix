// src/components/salary/tabs/FormulaTab.tsx
import React from "react";
import type { Allowance, BonusRule } from "../types/salary.types";

interface FormulaTabProps {
  workingDays: number;
  allowances: Allowance[];
  bonusRules: BonusRule[];
}

const FormulaTab: React.FC<FormulaTabProps> = ({
  workingDays,
  allowances,
  bonusRules,
}) => {
  return (
    <div className="config-card">
      <h3>Công thức Tính lương Tổng hợp</h3>

      <div className="formula-preview">
        <h4>Tổng lương thực nhận =</h4>
        <div className="formula-breakdown">
          <div>
            (<strong>Lương cơ bản</strong> / {workingDays} ngày) ×{" "}
            <strong>Ngày công thực tế</strong>
          </div>
          <div>
            + <strong>Lương OT</strong> (theo hệ số)
          </div>
          <div>
            + <strong>Phụ cấp</strong> ({allowances.length} loại)
          </div>
          <div>
            + <strong>Thưởng</strong> ({bonusRules.length} loại)
          </div>
          <div>
            - <strong>Bảo hiểm</strong> (BHXH, BHYT, BHTN)
          </div>
          <div>
            - <strong>Thuế TNCN</strong> (nếu có)
          </div>
        </div>
      </div>

      <div className="formula-notes">
        <h4>Ghi chú:</h4>
        <ul>
          <li>Các công thức được áp dụng tự động khi chạy tính lương</li>
          <li>Thay đổi quy tắc sẽ ảnh hưởng đến kỳ lương tiếp theo</li>
          <li>Kiểm tra kỹ trước khi lưu thay đổi</li>
        </ul>
      </div>
    </div>
  );
};

export default FormulaTab;

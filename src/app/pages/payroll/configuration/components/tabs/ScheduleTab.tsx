// src/components/salary/tabs/ScheduleTab.tsx
import React from "react";
import type { PayrollSchedule } from "../types/salary.types";

interface ScheduleTabProps {
  schedule: PayrollSchedule;
  onChange: (field: keyof PayrollSchedule, value: number) => void;
}

const ScheduleTab: React.FC<ScheduleTabProps> = ({ schedule, onChange }) => {
  return (
    <div className="config-card">
      <h3>Lịch trình Tính lương</h3>

      <div className="schedule-grid">
        <div className="schedule-item">
          <label>Ngày cắt dữ liệu chấm công:</label>
          <input
            type="number"
            min="1"
            max="31"
            value={schedule.cutoffDate}
            onChange={(e) => onChange("cutoffDate", Number(e.target.value))}
          />
          <span className="helper-text">Hàng tháng (1-31)</span>
        </div>

        <div className="schedule-item">
          <label>Ngày tính lương tự động:</label>
          <input
            type="number"
            min="1"
            max="31"
            value={schedule.calculationDay}
            onChange={(e) => onChange("calculationDay", Number(e.target.value))}
          />
          <span className="helper-text">Hàng tháng (1-31)</span>
        </div>

        <div className="schedule-item">
          <label>Hạn phê duyệt bảng lương:</label>
          <input
            type="number"
            min="1"
            max="31"
            value={schedule.approvalDay}
            onChange={(e) => onChange("approvalDay", Number(e.target.value))}
          />
          <span className="helper-text">Hàng tháng (1-31)</span>
        </div>

        <div className="schedule-item">
          <label>Ngày chi trả lương:</label>
          <input
            type="number"
            min="1"
            max="31"
            value={schedule.paymentDay}
            onChange={(e) => onChange("paymentDay", Number(e.target.value))}
          />
          <span className="helper-text">Hàng tháng (1-31)</span>
        </div>
      </div>

      <div className="schedule-preview">
        <h4>Lịch trình dự kiến:</h4>
        <div className="timeline">
          <div className="timeline-item">
            <span className="timeline-date">Ngày {schedule.cutoffDate}</span>
            <span className="timeline-action">Cắt dữ liệu chấm công</span>
          </div>
          <div className="timeline-item">
            <span className="timeline-date">
              Ngày {schedule.calculationDay}
            </span>
            <span className="timeline-action">Tính lương tự động</span>
          </div>
          <div className="timeline-item">
            <span className="timeline-date">Ngày {schedule.approvalDay}</span>
            <span className="timeline-action">Hạn phê duyệt</span>
          </div>
          <div className="timeline-item">
            <span className="timeline-date">Ngày {schedule.paymentDay}</span>
            <span className="timeline-action">Chi trả lương</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScheduleTab;

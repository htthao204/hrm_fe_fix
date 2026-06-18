// src/components/salary/common/ActionButtons.tsx
import React from "react";

const ActionButtons: React.FC = () => {
  return (
    <div className="action-buttons">
      <button className="btn-primary">Lưu tất cả thay đổi</button>
      <button className="btn-secondary">Hủy bỏ</button>
      <button className="btn-outline">Xem trước tính lương</button>
    </div>
  );
};

export default ActionButtons;

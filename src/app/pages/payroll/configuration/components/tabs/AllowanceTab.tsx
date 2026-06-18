// src/components/salary/tabs/AllowanceTab.tsx
import React from "react";
import type { Allowance } from "../types/salary.types";

interface AllowanceTabProps {
  allowances: Allowance[];
  onAdd: () => void;
  onUpdate: (id: string, field: keyof Allowance, value: any) => void;
  onDelete: (id: string) => void;
}

const AllowanceTab: React.FC<AllowanceTabProps> = ({
  allowances,
  onAdd,
  onUpdate,
  onDelete,
}) => {
  return (
    <div className="config-card">
      <h3>Quản lý Danh mục Phụ cấp</h3>
      <button className="btn-add" onClick={onAdd}>
        + Thêm Phụ cấp Mới
      </button>

      <div className="data-table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Tên phụ cấp</th>
              <th>Loại</th>
              <th>Giá trị</th>
              <th>Áp dụng cho</th>
              <th>Chịu thuế</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {allowances.map((a) => (
              <tr key={a.id}>
                <td>
                  <input
                    value={a.name}
                    onChange={(e) => onUpdate(a.id, "name", e.target.value)}
                  />
                </td>
                <td>
                  <select
                    value={a.type}
                    onChange={(e) =>
                      onUpdate(
                        a.id,
                        "type",
                        e.target.value as "fixed" | "percentage"
                      )
                    }
                  >
                    <option value="fixed">Cố định</option>
                    <option value="percentage">Theo % lương</option>
                  </select>
                </td>
                <td>
                  <input
                    type="number"
                    value={a.value}
                    onChange={(e) =>
                      onUpdate(a.id, "value", Number(e.target.value))
                    }
                  />
                  {a.type === "percentage" ? " %" : " đ"}
                </td>
                <td>
                  <select
                    value={a.applicableTo}
                    onChange={(e) =>
                      onUpdate(a.id, "applicableTo", e.target.value)
                    }
                  >
                    <option value="all">Tất cả</option>
                    <option value="sales">NV Kinh doanh</option>
                    <option value="manager">Quản lý</option>
                  </select>
                </td>
                <td>
                  <input
                    type="checkbox"
                    checked={a.isTaxable}
                    onChange={(e) =>
                      onUpdate(a.id, "isTaxable", e.target.checked)
                    }
                  />
                </td>
                <td>
                  <button className="btn-delete" onClick={() => onDelete(a.id)}>
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AllowanceTab;

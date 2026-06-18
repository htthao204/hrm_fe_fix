import { useEffect, useState } from "react";

import { departmentApi } from "../../../../api/departmentApi";
import "./DepartmentList.css";
import ExpandLess from "../../../assets/icons/ExpandLess";
import ExpandMore from "../../../assets/icons/ExpandMore";

interface Department {
  id: string;
  name: string;
  manager?: {
    fullName: string;
  };
}

interface DepartmentListProps {
  onDepartmentSelect: (departmentId: string) => void;
  selectedDepartment: string;
}

export default function DepartmentList({
  onDepartmentSelect,
  selectedDepartment,
}: DepartmentListProps) {
  const [open, setOpen] = useState(true);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const res = await departmentApi.getAll(1, 50);
      const data = Array.isArray(res?.data?.data) ? res.data.data : [];
      setDepartments(data);
    } catch (error) {
      console.error("Lỗi khi tải danh sách phòng ban:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const handleDepartmentClick = (deptId: string) => {
    onDepartmentSelect(deptId);
    console.log("Selected department:", deptId);
  };

  const handleToggle = () => {
    setOpen(!open);
    handleDepartmentClick("all");
  };

  return (
    <div className="department-list-container">
      <div className="department-list">
        {/* Header */}
        <div className="department-list-header">
          <span className="department-header-text">Phòng ban</span>
        </div>

        {/* List Content */}
        <div className="department-list-content">
          <nav className="department-nav">
            {/* All Departments */}
            <button
              onClick={handleToggle}
              className={`department-item ${
                selectedDepartment === "all" ? "active" : ""
              }`}
            >
              <span className="department-item-text">Tất cả phòng ban</span>
              {open ? <ExpandLess /> : <ExpandMore />}
            </button>

            <div className={`department-collapse ${open ? "open" : "closed"}`}>
              {loading ? (
                <div className="department-loading">
                  <div className="loading-spinner"></div>
                </div>
              ) : departments.length === 0 ? (
                <div className="department-empty">Không có dữ liệu</div>
              ) : (
                departments.map((dept) => (
                  <div
                    key={dept.id}
                    className={`department-item ${
                      selectedDepartment === dept.id ? "active" : ""
                    }`}
                    onClick={() => handleDepartmentClick(dept.id)}
                  >
                    <div className="department-info">
                      <span className="department-name">{dept.name}</span>
                      {dept.manager?.fullName && (
                        <span className="department-manager">
                          Quản lý: {dept.manager.fullName}
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </nav>
        </div>
      </div>
    </div>
  );
}

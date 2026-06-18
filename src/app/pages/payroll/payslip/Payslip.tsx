import React from "react";
import "./Payslip.css";
interface PayslipProps {
  employeeId: string;
  period: string;
}

const PayslipDetail: React.FC<PayslipProps> = () => {
  // Sample data
  const payslipData = {
    employeeInfo: {
      code: "NV001",
      name: "Nguyễn Văn A",
      department: "Kinh doanh",
      position: "Nhân viên",
      bankAccount: "0123456789",
      bankName: "Vietcombank",
    },
    period: "Tháng 11/2024",
    earnings: [
      { name: "Lương cơ bản", amount: 10000000, type: "basic" },
      { name: "Lương OT", amount: 1500000, type: "overtime" },
      { name: "Phụ cấp ăn trưa", amount: 730000, type: "allowance" },
      { name: "Thưởng KPI", amount: 2000000, type: "bonus" },
    ],
    deductions: [
      { name: "BHXH (8%)", amount: 800000, type: "insurance" },
      { name: "BHYT (1.5%)", amount: 150000, type: "insurance" },
      { name: "BHTN (1%)", amount: 100000, type: "insurance" },
      { name: "Thuế TNCN", amount: 500000, type: "tax" },
    ],
    summary: {
      totalEarnings: 14230000,
      totalDeductions: 1550000,
      netSalary: 12680000,
      actualReceived: 12680000,
    },
    workingDays: {
      standard: 26,
      actual: 22,
      overtime: 8,
      leave: 2,
    },
  };

  return (
    <div className="payslip-container">
      {/* Header */}
      <div className="payslip-header">
        <div className="company-info">
          <h2>CÔNG TY ABC</h2>
          <p>PHIẾU LƯƠNG THÁNG 11/2024</p>
        </div>
        <div className="payslip-meta">
          <div className="payslip-id">Mã phiếu: PS-202411-001</div>
          <div className="issue-date">Ngày xuất: 05/12/2024</div>
        </div>
      </div>

      {/* Employee Info */}
      <div className="employee-section">
        <h3>Thông tin nhân viên</h3>
        <div className="info-grid">
          <div className="info-item">
            <label>Mã NV:</label>
            <span>{payslipData.employeeInfo.code}</span>
          </div>
          <div className="info-item">
            <label>Họ tên:</label>
            <span>{payslipData.employeeInfo.name}</span>
          </div>
          <div className="info-item">
            <label>Phòng ban:</label>
            <span>{payslipData.employeeInfo.department}</span>
          </div>
          <div className="info-item">
            <label>Chức vụ:</label>
            <span>{payslipData.employeeInfo.position}</span>
          </div>
          <div className="info-item">
            <label>Tài khoản NH:</label>
            <span>
              {payslipData.employeeInfo.bankAccount} -{" "}
              {payslipData.employeeInfo.bankName}
            </span>
          </div>
        </div>
      </div>

      {/* Working Days Summary */}
      <div className="working-days-section">
        <h3>Chi tiết ngày công</h3>
        <div className="days-grid">
          <div className="day-item">
            <div className="day-label">Ngày công chuẩn</div>
            <div className="day-value">{payslipData.workingDays.standard}</div>
          </div>
          <div className="day-item">
            <div className="day-label">Ngày công thực tế</div>
            <div className="day-value">{payslipData.workingDays.actual}</div>
          </div>
          <div className="day-item">
            <div className="day-label">Giờ OT</div>
            <div className="day-value">{payslipData.workingDays.overtime}h</div>
          </div>
          <div className="day-item">
            <div className="day-label">Ngày nghỉ phép</div>
            <div className="day-value">{payslipData.workingDays.leave}</div>
          </div>
        </div>
      </div>

      {/* Earnings & Deductions */}
      <div className="salary-details">
        <div className="earnings-section">
          <h3>📈 Thu nhập</h3>
          <table className="details-table">
            <tbody>
              {payslipData.earnings.map((item, index) => (
                <tr key={index}>
                  <td className="item-name">{item.name}</td>
                  <td className="item-amount">
                    {item.amount.toLocaleString()} đ
                  </td>
                </tr>
              ))}
              <tr className="total-row">
                <td className="item-name">
                  <strong>Tổng thu nhập</strong>
                </td>
                <td className="item-amount total">
                  <strong>
                    {payslipData.summary.totalEarnings.toLocaleString()} đ
                  </strong>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="deductions-section">
          <h3>📉 Khấu trừ</h3>
          <table className="details-table">
            <tbody>
              {payslipData.deductions.map((item, index) => (
                <tr key={index}>
                  <td className="item-name">{item.name}</td>
                  <td className="item-amount">
                    -{item.amount.toLocaleString()} đ
                  </td>
                </tr>
              ))}
              <tr className="total-row">
                <td className="item-name">
                  <strong>Tổng khấu trừ</strong>
                </td>
                <td className="item-amount total">
                  <strong>
                    -{payslipData.summary.totalDeductions.toLocaleString()} đ
                  </strong>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Final Summary */}
      <div className="final-summary">
        <div className="net-salary">
          <div className="net-label">LƯƠNG THỰC NHẬN</div>
          <div className="net-amount">
            {payslipData.summary.netSalary.toLocaleString()} VNĐ
          </div>
        </div>
        <div className="summary-notes">
          <p>
            Bằng chữ: <em>Mười hai triệu sáu trăm tám mươi nghìn đồng chẵn</em>
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="payslip-actions">
        <button className="btn-primary">🖨️ In Phiếu Lương</button>
        <button className="btn-secondary">📥 Tải PDF</button>
        <button className="btn-outline">📧 Gửi Email</button>
      </div>

      {/* Signature */}
      <div className="signature-section">
        <div className="signature-block">
          <p>Người lập biểu</p>
          <div className="signature-line"></div>
          <p>
            <em>(Ký, ghi rõ họ tên)</em>
          </p>
        </div>
        <div className="signature-block">
          <p>Kế toán trưởng</p>
          <div className="signature-line"></div>
          <p>
            <em>(Ký, ghi rõ họ tên)</em>
          </p>
        </div>
      </div>
    </div>
  );
};

export default PayslipDetail;

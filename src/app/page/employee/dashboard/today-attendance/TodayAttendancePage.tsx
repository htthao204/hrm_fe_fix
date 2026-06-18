// src/pages/employee/TodayAttendancePage.tsx
import React, { useState, useEffect } from "react";
import PageToolbar from "../../../../components/PageToolbar";
import "./TodayAttendancePage.css";
import { useAuth } from "../../../../contexts/AuthContext";
import {
  handleGetAttendanceHistory,
  handleStartRecognition,
} from "../../../../../api/faceRecognitionApi";

interface TodayAttendance {
  date: string;
  checkIn?: {
    time: string;
    location: string;
    method: "qr" | "fingerprint" | "manual" | "face";
    status: "ontime" | "late";
  };
  checkOut?: {
    time: string;
    location: string;
    method: "qr" | "fingerprint" | "manual" | "face";
  };
  totalHours?: number;
  status: "checked_in" | "checked_out" | "not_checked";
}

interface AttendanceRecord {
  id: string;
  employee_id: string;
  employee_code: string;
  name: string;
  timestamp: string;
  date: string;
  time: string;
  confidence: number;
  status: "present" | "absent" | "late" | "early_leave";
  location?: string;
  device_id?: string;
  image_url?: string;
  method?: "face" | "qr" | "fingerprint" | "manual";
}

const TodayAttendancePage: React.FC = () => {
  const { employee } = useAuth();
  const [attendance, setAttendance] = useState<TodayAttendance | null>(null);
  const [todayRecords, setTodayRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [qrDialogOpen, setQrDialogOpen] = useState(false);
  const [manualDialogOpen, setManualDialogOpen] = useState(false);
  const [manualReason, setManualReason] = useState("");

  const fetchTodayAttendance = async () => {
    if (!employee?.id) {
      setError("Không tìm thấy thông tin nhân viên");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const today = new Date().toISOString().split("T")[0];

      const response = await handleGetAttendanceHistory({
        date: today,
        employee_id: employee.id.toString(),
        page_size: 50,
      });

      console.log("response khi lay lich su:", response);
      const records = response.data.records || [];
      setTodayRecords(records);

      console.log("📊 Today's attendance records:", records);

      // Phân tích records để xác định trạng thái hiện tại
      const checkInRecord = records.find(
        (record) => record.time && parseInt(record.time.split(":")[0]) < 12
      );

      const checkOutRecord = records.find(
        (record) => record.time && parseInt(record.time.split(":")[0]) >= 12
      );

      const currentStatus = checkOutRecord
        ? "checked_out"
        : checkInRecord
        ? "checked_in"
        : "not_checked";

      // Tính tổng giờ làm việc
      let totalHours = undefined;
      if (checkInRecord && checkOutRecord) {
        const checkInTime = new Date(`${today}T${checkInRecord.time}`);
        const checkOutTime = new Date(`${today}T${checkOutRecord.time}`);
        const diffMs = checkOutTime.getTime() - checkInTime.getTime();
        totalHours = Math.round((diffMs / (1000 * 60 * 60)) * 10) / 10;
      }

      // Xác định trạng thái check-in (ontime/late)
      const getCheckInStatus = (
        record: AttendanceRecord
      ): "ontime" | "late" => {
        if (!record.time) return "ontime";

        const checkInHour = parseInt(record.time.split(":")[0]);
        const checkInMinute = parseInt(record.time.split(":")[1]);

        // Giờ check-in chuẩn: 8:00
        if (checkInHour > 8 || (checkInHour === 8 && checkInMinute > 0)) {
          return "late";
        }
        return "ontime";
      };

      const todayAttendance: TodayAttendance = {
        date: today,
        checkIn: checkInRecord
          ? {
              time: checkInRecord.time,
              location: checkInRecord.location || "Văn phòng công ty",
              method: checkInRecord.method || "face",
              status: getCheckInStatus(checkInRecord),
            }
          : undefined,
        checkOut: checkOutRecord
          ? {
              time: checkOutRecord.time,
              location: checkOutRecord.location || "Văn phòng công ty",
              method: checkOutRecord.method || "face",
            }
          : undefined,
        totalHours,
        status: currentStatus,
      };

      setAttendance(todayAttendance);
    } catch (error: any) {
      console.error("Lỗi khi tải thông tin chấm công:", error);
      setError(error.message || "Lỗi kết nối khi tải dữ liệu");
    } finally {
      setLoading(false);
    }
  };

  const handleFaceRecognition = async () => {
    if (!employee?.id) {
      setError("Không tìm thấy thông tin nhân viên");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const result = await handleStartRecognition();

      if (
        result.success &&
        result.recognized_faces &&
        result.recognized_faces.length > 0
      ) {
        const recognizedEmployee = result.recognized_faces.find(
          (face) => face.employee_id === employee.id
        );

        if (recognizedEmployee) {
          setSuccess(
            `Nhận diện thành công! ${
              recognizedEmployee.attendance_message || "Đã điểm danh"
            }`
          );
          // Refresh data sau 2 giây để backend có thời gian xử lý
          setTimeout(() => {
            fetchTodayAttendance();
          }, 2000);
        } else {
          setError("Không nhận diện được khuôn mặt của bạn. Vui lòng thử lại.");
        }
      } else {
        setError("Không nhận diện được khuôn mặt. Vui lòng thử lại.");
      }
    } catch (error: any) {
      console.error("Lỗi nhận diện khuôn mặt:", error);
      setError(error.message || "Nhận diện khuôn mặt thất bại!");
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async (
    method: "qr" | "fingerprint" | "manual" | "face"
  ) => {
    if (!employee?.id) {
      setError("Không tìm thấy thông tin nhân viên");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      if (method === "face") {
        await handleFaceRecognition();
        return;
      }

      // TODO: Thay thế bằng API call thực tế cho các phương thức khác
      // Hiện tại sử dụng mock data
      await new Promise((resolve) => setTimeout(resolve, 1000));

      setSuccess(
        `Check-in ${method === "manual" ? "thủ công" : ""} thành công!`
      );
      setManualDialogOpen(false);
      setManualReason("");

      // Refresh data sau khi check-in thành công
      setTimeout(() => {
        fetchTodayAttendance();
      }, 1000);
    } catch (error: any) {
      setError(
        error.message ||
          `Check-in ${method === "manual" ? "thủ công " : ""}thất bại!`
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCheckOut = async (
    method: "qr" | "fingerprint" | "manual" | "face"
  ) => {
    if (!employee?.id) {
      setError("Không tìm thấy thông tin nhân viên");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      if (method === "face") {
        await handleFaceRecognition();
        return;
      }

      // TODO: Thay thế bằng API call thực tế cho các phương thức khác
      // Hiện tại sử dụng mock data
      await new Promise((resolve) => setTimeout(resolve, 1000));

      setSuccess(
        `Check-out ${method === "manual" ? "thủ công" : ""} thành công!`
      );
      setManualDialogOpen(false);
      setManualReason("");

      // Refresh data sau khi check-out thành công
      setTimeout(() => {
        fetchTodayAttendance();
      }, 1000);
    } catch (error: any) {
      setError(
        error.message ||
          `Check-out ${method === "manual" ? "thủ công " : ""}thất bại!`
      );
    } finally {
      setLoading(false);
    }
  };

  const getMethodIcon = (method: string) => {
    switch (method) {
      case "qr":
        return "📱";
      case "fingerprint":
        return "👆";
      case "manual":
        return "⏰";
      case "face":
        return "👤";
      default:
        return "⏰";
    }
  };

  const getMethodText = (method: string) => {
    switch (method) {
      case "qr":
        return "QR Code";
      case "fingerprint":
        return "Vân tay";
      case "manual":
        return "Thủ công";
      case "face":
        return "Nhận diện khuôn mặt";
      default:
        return "Không xác định";
    }
  };

  useEffect(() => {
    fetchTodayAttendance();
  }, [employee?.id]);

  if (loading && !attendance) {
    return (
      <div className="today-attendance-container">
        <PageToolbar
          breadcrumbs={[
            { label: "Trang chủ", href: "/" },
            { label: "Chấm công hôm nay", active: true },
          ]}
        />
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Đang tải dữ liệu...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="today-attendance-container">
      <PageToolbar
        breadcrumbs={[
          { label: "Trang chủ", href: "/" },
          { label: "Chấm công hôm nay", active: true },
        ]}
        actions={
          <button
            className="refresh-btn"
            onClick={fetchTodayAttendance}
            disabled={loading}
          >
            🔄 Làm mới
          </button>
        }
      />

      {error && (
        <div className="alert error">
          <span>{error}</span>
          <button className="close-btn" onClick={() => setError(null)}>
            ×
          </button>
        </div>
      )}

      {success && (
        <div className="alert success">
          <span>{success}</span>
          <button className="close-btn" onClick={() => setSuccess(null)}>
            ×
          </button>
        </div>
      )}

      {attendance && (
        <>
          {/* Current Status */}
          <div className="status-grid">
            <div className="status-card">
              <div className="status-content">
                {attendance.status === "not_checked" ? (
                  <>
                    <div className="status-icon warning">⏰</div>
                    <h3 className="status-title warning">Chưa check-in</h3>
                    <p className="status-description">
                      Hãy check-in để bắt đầu ngày làm việc
                    </p>
                  </>
                ) : attendance.status === "checked_in" ? (
                  <>
                    <div className="status-icon success"></div>
                    <h3 className="status-title success">Đang làm việc</h3>
                    <p className="status-description">
                      {attendance.checkIn &&
                        `Đã check-in lúc ${attendance.checkIn.time}`}
                    </p>
                  </>
                ) : (
                  <>
                    <div className="status-icon info">🏁</div>
                    <h3 className="status-title info">Đã kết thúc</h3>
                    <p className="status-description">
                      {attendance.checkOut &&
                        `Đã check-out lúc ${attendance.checkOut.time}`}
                    </p>
                  </>
                )}
              </div>
            </div>

            <div className="info-card">
              <h3 className="card-title">Thông tin hôm nay</h3>
              <div className="info-list">
                <div className="info-item">
                  <span>Ngày:</span>
                  <strong>
                    {new Date(attendance.date).toLocaleDateString("vi-VN")}
                  </strong>
                </div>
                <div className="info-item">
                  <span>Thứ:</span>
                  <strong>
                    {new Date(attendance.date).toLocaleDateString("vi-VN", {
                      weekday: "long",
                    })}
                  </strong>
                </div>
                {attendance.totalHours && (
                  <div className="info-item">
                    <span>Tổng giờ:</span>
                    <strong className="primary">
                      {attendance.totalHours} giờ
                    </strong>
                  </div>
                )}
                <div className="info-item">
                  <span>Giờ làm chuẩn:</span>
                  <strong>08:00 - 17:00</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Check-in/Check-out Actions */}
          {attendance.status !== "checked_out" && (
            <div className="actions-card">
              <h3 className="card-title">
                {attendance.status === "not_checked" ? "Check-in" : "Check-out"}
              </h3>
              <div className="actions-grid">
                <button
                  className="btn primary"
                  onClick={() =>
                    attendance.status === "not_checked"
                      ? handleCheckIn("face")
                      : handleCheckOut("face")
                  }
                  disabled={loading}
                >
                  <span className="btn-icon">👤</span>
                  Nhận diện khuôn mặt
                </button>

                <button
                  className="btn outline"
                  onClick={() => setQrDialogOpen(true)}
                >
                  <span className="btn-icon">📱</span>
                  Quét QR Code
                </button>

                <button
                  className="btn outline"
                  onClick={() =>
                    attendance.status === "not_checked"
                      ? handleCheckIn("fingerprint")
                      : handleCheckOut("fingerprint")
                  }
                  disabled={loading}
                >
                  <span className="btn-icon">👆</span>
                  Vân tay
                </button>

                <button
                  className="btn outline"
                  onClick={() => setManualDialogOpen(true)}
                >
                  <span className="btn-icon">⏰</span>
                  Thủ công
                </button>
              </div>
            </div>
          )}

          {/* Attendance Details */}
          <div className="details-card">
            <h3 className="card-title">Chi tiết chấm công hôm nay</h3>
            <div className="table-container">
              <table className="attendance-table">
                <thead>
                  <tr>
                    <th>Loại</th>
                    <th>Thời gian</th>
                    <th>Địa điểm</th>
                    <th>Phương thức</th>
                    <th>Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {attendance.checkIn && (
                    <tr>
                      <td>
                        <strong>Check-in</strong>
                      </td>
                      <td>{attendance.checkIn.time}</td>
                      <td>
                        <div className="location">
                          <span className="location-icon">📍</span>
                          {attendance.checkIn.location}
                        </div>
                      </td>
                      <td>
                        <div className="method">
                          <span className="method-icon">
                            {getMethodIcon(attendance.checkIn.method)}
                          </span>
                          {getMethodText(attendance.checkIn.method)}
                        </div>
                      </td>
                      <td>
                        <span
                          className={`status-badge ${
                            attendance.checkIn.status === "ontime"
                              ? "success"
                              : "warning"
                          }`}
                        >
                          {attendance.checkIn.status === "ontime"
                            ? "Đúng giờ"
                            : "Đi muộn"}
                        </span>
                      </td>
                    </tr>
                  )}

                  {attendance.checkOut && (
                    <tr>
                      <td>
                        <strong>Check-out</strong>
                      </td>
                      <td>{attendance.checkOut.time}</td>
                      <td>
                        <div className="location">
                          <span className="location-icon">📍</span>
                          {attendance.checkOut.location}
                        </div>
                      </td>
                      <td>
                        <div className="method">
                          <span className="method-icon">
                            {getMethodIcon(attendance.checkOut.method)}
                          </span>
                          {getMethodText(attendance.checkOut.method)}
                        </div>
                      </td>
                      <td>
                        <span className="status-badge success">Hoàn thành</span>
                      </td>
                    </tr>
                  )}

                  {!attendance.checkIn && !attendance.checkOut && (
                    <tr>
                      <td colSpan={5} className="no-data">
                        Chưa có thông tin chấm công hôm nay
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Hiển thị tất cả records hôm nay để debug */}
            {todayRecords.length > 0 && (
              <div className="debug-section">
                <h4 className="debug-title">Tất cả bản ghi hôm nay (Debug)</h4>
                <div className="table-container">
                  <table className="debug-table">
                    <thead>
                      <tr>
                        <th>Thời gian</th>
                        <th>Phương thức</th>
                        <th>Trạng thái</th>
                        <th>Confidence</th>
                      </tr>
                    </thead>
                    <tbody>
                      {todayRecords.map((record, index) => (
                        <tr key={index}>
                          <td>{record.time}</td>
                          <td>{record.method || "face"}</td>
                          <td>{record.status}</td>
                          <td>{record.confidence}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* QR Code Dialog */}
      {qrDialogOpen && (
        <div className="dialog-overlay">
          <div className="dialog">
            <div className="dialog-header">
              <h3>
                Quét QR Code để{" "}
                {attendance?.status === "not_checked"
                  ? "check-in"
                  : "check-out"}
              </h3>
              <button
                className="close-btn"
                onClick={() => setQrDialogOpen(false)}
              >
                ×
              </button>
            </div>
            <div className="dialog-content">
              <div className="qr-icon">📱</div>
              <p>
                Đưa camera vào mã QR để{" "}
                {attendance?.status === "not_checked"
                  ? "check-in"
                  : "check-out"}
              </p>
            </div>
            <div className="dialog-actions">
              <button
                className="btn outline"
                onClick={() => setQrDialogOpen(false)}
              >
                Hủy
              </button>
              <button
                className="btn primary"
                onClick={() =>
                  attendance?.status === "not_checked"
                    ? handleCheckIn("qr")
                    : handleCheckOut("qr")
                }
                disabled={loading}
              >
                {loading ? "Đang xử lý..." : "Xác nhận"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Manual Check Dialog */}
      {manualDialogOpen && (
        <div className="dialog-overlay">
          <div className="dialog">
            <div className="dialog-header">
              <h3>Chấm công thủ công</h3>
              <button
                className="close-btn"
                onClick={() => {
                  setManualDialogOpen(false);
                  setManualReason("");
                }}
              >
                ×
              </button>
            </div>
            <div className="dialog-content">
              <p>Vui lòng cung cấp lý do cho việc chấm công thủ công:</p>
              <textarea
                className="reason-textarea"
                placeholder="Nhập lý do chấm công thủ công..."
                value={manualReason}
                onChange={(e) => setManualReason(e.target.value)}
                rows={3}
              />
            </div>
            <div className="dialog-actions">
              <button
                className="btn outline"
                onClick={() => {
                  setManualDialogOpen(false);
                  setManualReason("");
                }}
              >
                Hủy
              </button>
              <button
                className="btn primary"
                onClick={() =>
                  attendance?.status === "not_checked"
                    ? handleCheckIn("manual")
                    : handleCheckOut("manual")
                }
                disabled={loading || !manualReason.trim()}
              >
                {loading ? "Đang xử lý..." : "Xác nhận"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TodayAttendancePage;

import io from "socket.io-client";

class SocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
  }

  connect() {
    if (this.socket) return this.socket;

    this.socket = io("http://localhost:5002/realtime", {
      transports: ["websocket", "polling"],
    });

    this.socket.on("connect", () => {
      console.log(" Connected to real-time recognition server");
      this.isConnected = true;
    });

    this.socket.on("disconnect", () => {
      console.log("🔴 Disconnected from real-time recognition server");
      this.isConnected = false;
    });

    this.socket.on("connected", (data) => {
      console.log("Server connection confirmed:", data);
    });

    return this.socket;
  }

  // Gửi frame để nhận diện
  sendFrame(employeeId, imageData) {
    if (!this.socket || !this.isConnected) {
      throw new Error("Socket not connected");
    }

    this.socket.emit("send_frame", {
      employee_id: employeeId,
      image: imageData,
    });
  }

  // Bắt đầu session nhận diện
  startRecognition(employeeId) {
    if (!this.socket || !this.isConnected) {
      throw new Error("Socket not connected");
    }

    this.socket.emit("start_recognition", {
      employee_id: employeeId,
    });
  }

  // Dừng session nhận diện
  stopRecognition() {
    if (!this.socket || !this.isConnected) return;

    this.socket.emit("stop_recognition");
  }

  // Lắng nghe kết quả nhận diện
  onRecognitionResult(callback) {
    if (!this.socket) return;

    this.socket.on("recognition_result", callback);
  }

  // Lắng nghe sự kiện session
  onSessionEvent(callback) {
    if (!this.socket) return;

    this.socket.on("session_started", callback);
    this.socket.on("session_stopped", callback);
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }
}

export default new SocketService();

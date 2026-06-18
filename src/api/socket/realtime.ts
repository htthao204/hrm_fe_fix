// src/realTimeSocketService.ts
import { io, Socket } from "socket.io-client";

export interface RecognitionResult {
  success: boolean;
  employeeId?: string;
  confidence?: number;
  message?: string;
  error?: string;
  timestamp?: string;
  action?: "CHECKIN" | "CHECKOUT";
}

class RealTimeSocketService {
  private socket: Socket | null = null;
  private isConnected: boolean = false;
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 5;

  // Kết nối đến server
  connect(): Promise<boolean> {
    return new Promise((resolve) => {
      if (this.socket) {
        this.socket.disconnect();
      }

      const wsUrl = process.env.REACT_APP_WS_URL || "http://localhost:5002";
      console.log(`🔗 Connecting to WebSocket: ${wsUrl}`);

      this.socket = io(wsUrl, {
        transports: ["websocket", "polling"],
        timeout: 10000,
        reconnection: true,
        reconnectionAttempts: this.maxReconnectAttempts,
        reconnectionDelay: 1000,
      });

      this.socket.on("connect", () => {
        console.log(" Connected to Real-time WebSocket server");
        this.isConnected = true;
        this.reconnectAttempts = 0;
        resolve(true);
      });

      this.socket.on("disconnect", (reason) => {
        console.log("🔴 Disconnected from Real-time WebSocket:", reason);
        this.isConnected = false;
      });

      this.socket.on("connect_error", (error) => {
        console.error("❌ Real-time WebSocket connection error:", error);
        this.isConnected = false;
        this.reconnectAttempts++;

        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
          console.log("🔄 Max reconnection attempts reached");
          resolve(false);
        }
      });

      // Timeout sau 10 giây
      setTimeout(() => {
        if (!this.isConnected) {
          console.log("⏰ Real-time WebSocket connection timeout");
          resolve(false);
        }
      }, 10000);
    });
  }

  // Bắt đầu session nhận diện
  startRecognition(employeeId: string) {
    if (!this.isConnected || !this.socket) {
      throw new Error("WebSocket not connected");
    }
    console.log(`🎬 Starting recognition for employee: ${employeeId}`);
    this.socket.emit("start_recognition", { employeeId });
  }

  // Gửi frame để nhận diện
  sendFrame(employeeId: string, frameData: string) {
    if (!this.isConnected || !this.socket) {
      throw new Error("WebSocket not connected");
    }
    this.socket.emit("process_frame", {
      employeeId,
      frame: frameData,
      timestamp: new Date().toISOString(),
    });
  }

  // Dừng nhận diện
  stopRecognition() {
    if (this.socket) {
      console.log("🛑 Stopping recognition");
      this.socket.emit("stop_recognition");
    }
  }

  // Lắng nghe kết quả nhận diện
  onRecognitionResult(callback: (result: RecognitionResult) => void) {
    this.socket?.on("recognition_result", callback);
  }

  // Lắng nghe lỗi
  onRecognitionError(callback: (error: any) => void) {
    this.socket?.on("recognition_error", callback);
  }

  // Lắng nghe trạng thái
  onStatusUpdate(callback: (status: any) => void) {
    this.socket?.on("status_update", callback);
  }

  // Generic event listener
  on(event: string, callback: (...args: any[]) => void) {
    this.socket?.on(event, callback);
  }

  // Remove event listener
  off(event: string, callback?: (...args: any[]) => void) {
    if (callback) {
      this.socket?.off(event, callback);
    } else {
      this.socket?.off(event);
    }
  }

  // Remove all listeners
  removeAllListeners() {
    this.socket?.removeAllListeners();
  }

  // Ngắt kết nối
  disconnect() {
    if (this.socket) {
      console.log("🔌 Disconnecting Real-time WebSocket");
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }

  // Kiểm tra trạng thái kết nối
  getConnectionStatus(): boolean {
    return this.isConnected;
  }
}

export const realTimeSocketService = new RealTimeSocketService();

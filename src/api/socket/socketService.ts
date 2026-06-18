// src/services/socketService.ts (cập nhật)
import { io, Socket } from "socket.io-client";

class SocketService {
  private socket: Socket | null = null;
  private isConnected: boolean = false;
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 5;

  connect(userId: number): Promise<boolean> {
    return new Promise((resolve) => {
      if (this.socket) {
        this.socket.disconnect();
      }

      this.socket = io(
        process.env.REACT_APP_WS_URL || "http://localhost:5002",
        {
          transports: ["websocket", "polling"],
          timeout: 10000,
          reconnection: true,
          reconnectionAttempts: this.maxReconnectAttempts,
          reconnectionDelay: 1000,
        }
      );

      this.socket.on("connect", () => {
        console.log("🔗 Connected to WebSocket server");
        this.isConnected = true;
        this.reconnectAttempts = 0;

        // Gửi user info để join room
        this.socket?.emit("user_connect", userId);
        resolve(true);
      });

      this.socket.on("disconnect", (reason) => {
        console.log("🔴 Disconnected from WebSocket server:", reason);
        this.isConnected = false;
      });

      this.socket.on("connect_error", (error) => {
        console.error("❌ WebSocket connection error:", error);
        this.isConnected = false;
        this.reconnectAttempts++;

        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
          console.log("🔄 Max reconnection attempts reached");
          resolve(false);
        }
      });

      this.socket.on("connection_established", (data) => {
        console.log(" WebSocket connection established:", data);
      });

      this.socket.on("pong", (data) => {
        console.log("🏓 Pong received:", data);
      });

      // Timeout sau 10 giây
      setTimeout(() => {
        if (!this.isConnected) {
          console.log("⏰ WebSocket connection timeout");
          resolve(false);
        }
      }, 10000);
    });
  }

  // Lắng nghe thông báo mới
  onNotification(callback: (notification: any) => void) {
    this.socket?.on("new_notification", callback);
  }

  // Ngừng lắng nghe
  offNotification() {
    this.socket?.off("new_notification");
  }

  // Ping server
  ping() {
    this.socket?.emit("ping");
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }

  getConnectionStatus(): boolean {
    return this.isConnected;
  }
}

export const socketService = new SocketService();

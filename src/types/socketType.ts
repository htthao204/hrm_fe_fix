// src/types/socket.ts

// Notification Data Interface
export interface NotificationData {
  id: number;
  type: string;
  title: string;
  message: string;
  data?: any;
  is_realtime?: boolean;
  is_broadcast?: boolean;
  received_at: string;
  created_at: string;
  user_id?: number;
}

// Socket Error Data Interface
export interface SocketErrorData {
  message: string;
  error: string;
  code?: string;
  timestamp?: string;
}

// Connection Established Data Interface
export interface ConnectionEstablishedData {
  message: string;
  userId: number;
  socketId: string;
  timestamp: string;
}

// Pong Data Interface
export interface PongData {
  timestamp: string;
  serverTime: string;
}

// User Session Update Interface
export interface UserSessionUpdateData {
  type: "new_connection" | "connection_lost";
  socketId: string;
  timestamp: string;
}

// Socket Service Options Interface
export interface SocketServiceOptions {
  maxReconnectAttempts?: number;
  connectionTimeout?: number;
  reconnectionDelay?: number;
  autoConnect?: boolean;
}

// Event Callbacks Interface
export interface SocketEventCallbacks {
  onNotification?: (notification: NotificationData) => void;
  onConnectionChange?: (status: boolean) => void;
  onError?: (error: SocketErrorData) => void;
  onConnectionEstablished?: (data: ConnectionEstablishedData) => void;
  onPong?: (data: PongData) => void;
}

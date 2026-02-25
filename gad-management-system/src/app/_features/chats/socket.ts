import { io, Socket } from "socket.io-client";
import {
  Message,
  SendMessagePayload,
  MessageReadPayload,
  ConversationReadPayload,
  TypingPayload,
  StatusChangePayload,
  MessageSentResponse,
  MessageReadResponse,
  ConversationReadResponse,
  UserStatusData,
  OnlineUser,
} from "./types";

const SOCKET_URL =
  import.meta.env.VITE_PUBLIC_API_URL || "http://localhost:3000";

export class ChatSocket {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;

  /**
   * Initialize Socket.IO connection
   */
  connect(accessToken: string): void {
    if (this.socket?.connected) {
      console.log("Socket already connected");
      return;
    }

    this.socket = io(SOCKET_URL, {
      auth: {
        token: accessToken,
      },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: this.maxReconnectAttempts,
    });

    this.setupConnectionListeners();
  }

  /**
   * Setup connection event listeners
   */
  private setupConnectionListeners(): void {
    if (!this.socket) return;

    this.socket.on("connect", () => {
      console.log("✅ Connected to chat server");
      this.reconnectAttempts = 0;
    });

    this.socket.on("disconnect", (reason: string) => {
      console.log("❌ Disconnected from chat server:", reason);
    });

    this.socket.on("connect_error", (error: Error) => {
      console.error("❌ Connection error:", error.message);
      this.reconnectAttempts++;

      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        console.error("Max reconnection attempts reached");
      }
    });
  }

  /**
   * Disconnect from Socket.IO
   */
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  /**
   * Check if socket is connected
   */
  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  /**
   * Get socket instance
   */
  getSocket(): Socket | null {
    return this.socket;
  }

  // ========== EMIT EVENTS ==========

  /**
   * Send a message
   */
  sendMessage(
    payload: SendMessagePayload,
    callback?: (response: MessageSentResponse) => void
  ): void {
    if (!this.socket) {
      console.error("Socket not connected");
      callback?.({ success: false, error: "Socket not connected" });
      return;
    }

    this.socket.emit("message:send", payload, callback);
  }

  /**
   * Mark messages as read
   */
  markMessagesAsRead(
    payload: MessageReadPayload,
    callback?: (response: MessageReadResponse) => void
  ): void {
    if (!this.socket) return;
    this.socket.emit("message:read", payload, callback);
  }

  /**
   * Mark conversation as read
   */
  markConversationAsRead(
    payload: ConversationReadPayload,
    callback?: (response: ConversationReadResponse) => void
  ): void {
    if (!this.socket) return;
    this.socket.emit("conversation:read", payload, callback);
  }

  /**
   * Start typing indicator
   */
  startTyping(payload: TypingPayload): void {
    if (!this.socket) return;
    this.socket.emit("typing:start", payload);
  }

  /**
   * Stop typing indicator
   */
  stopTyping(payload: TypingPayload): void {
    if (!this.socket) return;
    this.socket.emit("typing:stop", payload);
  }

  /**
   * Change user status
   */
  changeStatus(payload: StatusChangePayload): void {
    if (!this.socket) return;
    this.socket.emit("status:change", payload);
  }

  // ========== LISTEN TO EVENTS ==========

  /**
   * Listen to message sent confirmation
   */
  onMessageSent(callback: (data: { message: Message }) => void): void {
    if (!this.socket) return;
    this.socket.on("message:sent", callback);
  }

  /**
   * Listen to incoming messages
   */
  onMessageReceived(callback: (message: Message) => void): void {
    if (!this.socket) return;
    this.socket.on("message:received", callback);
  }

  /**
   * Listen to message read status
   */
  onMessageRead(callback: (data: { messageIds: number[] }) => void): void {
    if (!this.socket) return;
    this.socket.on("message:read", callback);
  }

  /**
   * Listen to conversation read status
   */
  onConversationRead(callback: (data: { userId: number }) => void): void {
    if (!this.socket) return;
    this.socket.on("conversation:read", callback);
  }

  /**
   * Listen to typing start
   */
  onTypingStart(callback: (data: UserStatusData) => void): void {
    if (!this.socket) return;
    this.socket.on("typing:start", callback);
  }

  /**
   * Listen to typing stop
   */
  onTypingStop(callback: (data: { userId: number }) => void): void {
    if (!this.socket) return;
    this.socket.on("typing:stop", callback);
  }

  /**
   * Listen to user status changes
   */
  onUserStatus(callback: (data: UserStatusData) => void): void {
    if (!this.socket) return;
    this.socket.on("user:status", callback);
  }

  /**
   * Listen to online users list
   */
  onOnlineUsers(callback: (users: OnlineUser[]) => void): void {
    if (!this.socket) return;
    this.socket.on("users:online", callback);
  }

  // ========== REMOVE LISTENERS ==========

  /**
   * Remove all event listeners
   */
  removeAllListeners(): void {
    if (!this.socket) return;
    this.socket.removeAllListeners();
  }

  /**
   * Remove specific listener
   */
  removeListener(event: string): void {
    if (!this.socket) return;
    this.socket.off(event);
  }
}

// Export singleton instance
export const chatSocket = new ChatSocket();

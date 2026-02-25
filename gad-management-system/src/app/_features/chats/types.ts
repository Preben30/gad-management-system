// Chat types and interfaces (API Compatible)

export type UserStatus = "online" | "offline" | "away";

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  roleName: string | null;
  status: "Active" | "Inactive";
  avatar?: string;
}

export interface Message {
  id: number;
  senderId: number;
  receiverId: number;
  content: string;
  read: boolean;
  timestamp: string; // ISO 8601 datetime
  sender?: User;
  receiver?: User;
}

export interface Conversation {
  userId: number;
  firstName: string;
  lastName: string;
  email: string;
  roleName: string | null;
  status: "Active" | "Inactive";
  lastMessage?: {
    id: number;
    content: string;
    timestamp: string;
    senderId: number;
    read: boolean;
  };
  unreadCount: number;
}

export interface ConversationWithUser extends Conversation {
  id?: string; // For backwards compatibility with old components
  user: User;
}

export interface APIResponse<T> {
  success: boolean;
  message: string;
  data: T;
  error?: any;
}

// Socket.IO Event Payloads
export interface SendMessagePayload {
  receiverId: number;
  content: string;
}

export interface MessageReadPayload {
  messageIds: number[];
}

export interface ConversationReadPayload {
  otherUserId: number;
}

export interface TypingPayload {
  receiverId: number;
}

export interface StatusChangePayload {
  status: UserStatus;
}

export interface UserStatusData {
  userId: number;
  status: UserStatus;
  fullName?: string;
}

export interface OnlineUser {
  userId: number;
  status: UserStatus;
}

// Socket Event Callbacks
export interface MessageSentResponse {
  success: boolean;
  message?: Message;
  error?: string;
}

export interface MessageReadResponse {
  success: boolean;
  error?: string;
}

export interface ConversationReadResponse {
  success: boolean;
  error?: string;
}

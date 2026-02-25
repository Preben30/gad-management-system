// Export all components
export { ChatSidebar } from "./components/chat-sidebar";
export { ChatArea } from "./components/chat-area";
export { ChatHeader } from "./components/chat-header";
export { ChatEmptyState } from "./components/chat-empty-state";
export { ConversationItem } from "./components/conversation-item";
export { UserListItem } from "./components/user-list-item";
export { UserAvatar } from "./components/user-avatar";
export { MessageBubble } from "./components/message-bubble";
export { MessageList } from "./components/message-list";
export { MessageInput } from "./components/message-input";

// Export hooks
export { useChat } from "./use-chat";
export { useChatRealTime } from "./use-chat-realtime";

// Export API and Socket
export * as chatAPI from "./api";
export { chatSocket, ChatSocket } from "./socket";

// Export utilities
export * from "./utils";

// Export types
export type {
  User,
  Message,
  Conversation,
  ConversationWithUser,
  APIResponse,
  SendMessagePayload,
  MessageReadPayload,
  ConversationReadPayload,
  TypingPayload,
  StatusChangePayload,
  UserStatusData,
  OnlineUser,
  MessageSentResponse,
  MessageReadResponse,
  ConversationReadResponse,
} from "./types";

// Export mock data
export { mockUsers, mockMessages, currentUser } from "./mock-data";

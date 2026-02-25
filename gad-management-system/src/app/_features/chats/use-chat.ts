import { useState, useEffect, useRef } from "react";
import { User, Message, ConversationWithUser } from "./types";
import { mockMessages, currentUser, mockUsers } from "./mock-data";

export const useChat = (users: User[] = mockUsers) => {
  const [selectedUser, setSelectedUser] = useState<ConversationWithUser | null>(
    null
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [messageInput, setMessageInput] = useState("");
  const [messages, setMessages] = useState<Message[]>(mockMessages);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [selectedUser, messages]);

  // Get conversations with last message and unread count
  const getConversations = (): ConversationWithUser[] => {
    const conversations: Map<number, ConversationWithUser> = new Map();

    users.forEach((user) => {
      const userMessages = messages.filter(
        (msg) =>
          (msg.senderId === user.id && msg.receiverId === currentUser.id) ||
          (msg.senderId === currentUser.id && msg.receiverId === user.id)
      );

      if (userMessages.length > 0) {
        const sortedMessages = userMessages.sort((a, b) => {
          const aTime =
            typeof a.timestamp === "string"
              ? new Date(a.timestamp).getTime()
              : 0;
          const bTime =
            typeof b.timestamp === "string"
              ? new Date(b.timestamp).getTime()
              : 0;
          return bTime - aTime;
        });
        const unreadCount = userMessages.filter(
          (msg) => msg.senderId === user.id && !msg.read
        ).length;

        conversations.set(user.id, {
          userId: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          roleName: user.roleName,
          status: user.status,
          user: user,
          lastMessage: sortedMessages[0],
          unreadCount,
        });
      }
    });

    return Array.from(conversations.values()).sort((a, b) => {
      const aTime = a.lastMessage?.timestamp
        ? typeof a.lastMessage.timestamp === "string"
          ? new Date(a.lastMessage.timestamp).getTime()
          : 0
        : 0;
      const bTime = b.lastMessage?.timestamp
        ? typeof b.lastMessage.timestamp === "string"
          ? new Date(b.lastMessage.timestamp).getTime()
          : 0
        : 0;
      return bTime - aTime;
    });
  };

  // Filter users based on search
  const filteredUsers = users.filter((user) => {
    const searchLower = searchQuery.toLowerCase();
    return (
      user.firstName.toLowerCase().includes(searchLower) ||
      user.lastName.toLowerCase().includes(searchLower) ||
      user.email.toLowerCase().includes(searchLower)
    );
  });

  // Get messages for selected conversation
  const getConversationMessages = (userId: number): Message[] => {
    return messages
      .filter(
        (msg) =>
          (msg.senderId === userId && msg.receiverId === currentUser.id) ||
          (msg.senderId === currentUser.id && msg.receiverId === userId)
      )
      .sort((a, b) => {
        const aTime =
          typeof a.timestamp === "string" ? new Date(a.timestamp).getTime() : 0;
        const bTime =
          typeof b.timestamp === "string" ? new Date(b.timestamp).getTime() : 0;
        return aTime - bTime;
      });
  };

  const handleSendMessage = () => {
    if (!messageInput.trim() || !selectedUser) return;

    const newMessage: Message = {
      id: Date.now(),
      senderId: currentUser.id,
      receiverId: selectedUser.userId,
      content: messageInput.trim(),
      timestamp: new Date().toISOString(),
      read: false,
    };

    setMessages([...messages, newMessage]);
    setMessageInput("");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return {
    selectedUser,
    setSelectedUser,
    searchQuery,
    setSearchQuery,
    messageInput,
    setMessageInput,
    messages,
    messagesEndRef,
    conversations: getConversations(),
    filteredUsers,
    conversationMessages: selectedUser
      ? getConversationMessages(selectedUser.userId)
      : [],
    handleSendMessage,
    handleKeyPress,
  };
};

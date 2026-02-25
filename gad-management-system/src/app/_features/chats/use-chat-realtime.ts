import { useState, useEffect, useRef, useCallback } from "react";
import { User, Message, Conversation } from "./types";
import { chatSocket } from "./socket";
import * as chatAPI from "./api";

interface UseChatRealTimeProps {
  accessToken: string;
  currentUserId: number;
}

export const useChatRealTime = ({
  accessToken,
  currentUserId,
}: UseChatRealTimeProps) => {
  const [selectedUser, setSelectedUser] = useState<Conversation | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [messageInput, setMessageInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<Set<number>>(new Set());
  const [typingUsers, setTypingUsers] = useState<Set<number>>(new Set());
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initialize Socket.IO connection
  useEffect(() => {
    if (!accessToken) return;

    chatSocket.connect(accessToken);

    // Setup Socket.IO event listeners
    chatSocket.onMessageReceived((message) => {
      // If message is from currently selected user, add to messages
      if (message.senderId === selectedUser?.userId) {
        setMessages((prev) => [...prev, message]);

        // Auto-mark as read
        chatSocket.markConversationAsRead(
          { otherUserId: message.senderId },
          (response) => {
            if (response.success) {
              fetchUnreadCount();
            }
          }
        );
      } else {
        // Show notification for messages from other users
        showNotification(message);
        setUnreadCount((prev) => prev + 1);
      }

      // Refresh conversations list
      fetchConversations();
    });

    chatSocket.onMessageRead((data) => {
      setMessages((prev) =>
        prev.map((msg) =>
          data.messageIds.includes(msg.id) ? { ...msg, read: true } : msg
        )
      );
    });

    chatSocket.onConversationRead((data) => {
      if (data.userId === currentUserId) {
        setMessages((prev) => prev.map((msg) => ({ ...msg, read: true })));
      }
    });

    chatSocket.onTypingStart((data) => {
      if (data.userId === selectedUser?.userId) {
        setTypingUsers((prev) => new Set([...prev, data.userId]));
      }
    });

    chatSocket.onTypingStop((data) => {
      setTypingUsers((prev) => {
        const newSet = new Set(prev);
        newSet.delete(data.userId);
        return newSet;
      });
    });

    chatSocket.onUserStatus((data) => {
      if (data.status === "online") {
        setOnlineUsers((prev) => new Set([...prev, data.userId]));
      } else {
        setOnlineUsers((prev) => {
          const newSet = new Set(prev);
          newSet.delete(data.userId);
          return newSet;
        });
      }
    });

    chatSocket.onOnlineUsers((users) => {
      setOnlineUsers(new Set(users.map((u) => u.userId)));
    });

    return () => {
      chatSocket.disconnect();
    };
  }, [accessToken, selectedUser, currentUserId]);

  // Fetch initial data
  useEffect(() => {
    fetchConversations();
    fetchAllUsers();
    fetchUnreadCount();
  }, []);

  // Fetch conversation when user is selected
  useEffect(() => {
    if (selectedUser) {
      fetchConversation(selectedUser.userId);
      markConversationAsRead(selectedUser.userId);
    }
  }, [selectedUser]);

  const fetchConversations = async () => {
    try {
      const data = await chatAPI.getConversations();
      setConversations(data);
    } catch (err: any) {
      console.error("Failed to fetch conversations:", err);
      setError(err.message || "Failed to fetch conversations");
    }
  };

  const fetchConversation = async (userId: number) => {
    setIsLoading(true);
    try {
      const data = await chatAPI.getConversation(userId);
      setMessages(data);
    } catch (err: any) {
      console.error("Failed to fetch conversation:", err);
      setError(err.message || "Failed to fetch conversation");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAllUsers = async () => {
    try {
      const data = await chatAPI.getAllUsers();
      setAllUsers(data);
    } catch (err: any) {
      console.error("Failed to fetch users:", err);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const count = await chatAPI.getUnreadCount();
      setUnreadCount(count);
    } catch (err: any) {
      console.error("Failed to fetch unread count:", err);
    }
  };

  const sendMessage = useCallback(() => {
    if (!messageInput.trim() || !selectedUser) return;

    const content = messageInput.trim();
    setMessageInput(""); // Clear input immediately

    if (chatSocket.isConnected()) {
      // Use Socket.IO
      chatSocket.sendMessage(
        {
          receiverId: selectedUser.userId,
          content,
        },
        (response) => {
          if (response.success && response.message) {
            setMessages((prev) => [...prev, response.message!]);
            fetchConversations(); // Update last message in sidebar
          } else {
            alert("Failed to send message: " + response.error);
            setMessageInput(content); // Restore input on error
          }
        }
      );
    } else {
      // Fallback to REST API
      chatAPI
        .sendMessage(selectedUser.userId, content)
        .then((message) => {
          setMessages((prev) => [...prev, message]);
          fetchConversations();
        })
        .catch((err) => {
          alert("Failed to send message");
          setMessageInput(content); // Restore input on error
          console.error(err);
        });
    }
  }, [messageInput, selectedUser]);

  const markConversationAsRead = useCallback((userId: number) => {
    if (chatSocket.isConnected()) {
      chatSocket.markConversationAsRead({ otherUserId: userId }, (response) => {
        if (response.success) {
          fetchUnreadCount();
        }
      });
    } else {
      chatAPI.markConversationAsRead(userId).then(() => {
        fetchUnreadCount();
      });
    }
  }, []);

  const handleTyping = useCallback(() => {
    if (!selectedUser || !chatSocket.isConnected()) return;

    // Emit typing start
    chatSocket.startTyping({ receiverId: selectedUser.userId });

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout to stop typing
    typingTimeoutRef.current = setTimeout(() => {
      chatSocket.stopTyping({ receiverId: selectedUser.userId });
    }, 2000);
  }, [selectedUser]);

  const showNotification = (message: Message) => {
    if ("Notification" in window && Notification.permission === "granted") {
      const sender = message.sender;
      if (sender) {
        new Notification(`${sender.firstName} ${sender.lastName}`, {
          body: message.content,
          icon: "/logo.png",
        });
      }
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Filter users based on search
  const filteredUsers = allUsers.filter((user) => {
    const searchLower = searchQuery.toLowerCase();
    return (
      user.firstName.toLowerCase().includes(searchLower) ||
      user.lastName.toLowerCase().includes(searchLower) ||
      user.email.toLowerCase().includes(searchLower)
    );
  });

  return {
    selectedUser,
    setSelectedUser,
    searchQuery,
    setSearchQuery,
    messageInput,
    setMessageInput,
    messages,
    conversations,
    allUsers,
    filteredUsers,
    onlineUsers,
    typingUsers,
    unreadCount,
    isLoading,
    error,
    messagesEndRef,
    handleSendMessage: sendMessage,
    handleKeyPress,
    handleTyping,
    isSocketConnected: chatSocket.isConnected(),
  };
};

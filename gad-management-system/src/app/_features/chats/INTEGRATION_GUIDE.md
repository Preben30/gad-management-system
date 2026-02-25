# Real-Time Chat Integration Guide

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install socket.io-client
# or
bun add socket.io-client
```

### 2. Basic Usage

```tsx
import { useChatRealTime } from "@/app/_features/chats";
import { useAuthStore } from "@/contexts/AuthContext";

function ChatPage() {
  const { accessToken, user } = useAuthStore();

  const {
    conversations,
    messages,
    selectedUser,
    setSelectedUser,
    messageInput,
    setMessageInput,
    handleSendMessage,
    handleKeyPress,
    handleTyping,
    onlineUsers,
    typingUsers,
    unreadCount,
    isSocketConnected,
  } = useChatRealTime({
    accessToken: accessToken!,
    currentUserId: user!.id,
  });

  return <div className="chat-container">{/* Your chat UI here */}</div>;
}
```

## 📚 API Reference

### REST API Functions

All functions are available via `chatAPI`:

```typescript
import { chatAPI } from "@/app/_features/chats";

// Get all conversations
const conversations = await chatAPI.getConversations();

// Get conversation history
const messages = await chatAPI.getConversation(userId, limit, offset);

// Send message (fallback when Socket.IO unavailable)
const message = await chatAPI.sendMessage(receiverId, content);

// Mark messages as read
await chatAPI.markMessagesAsRead([messageId1, messageId2]);

// Mark conversation as read
await chatAPI.markConversationAsRead(userId);

// Get unread count
const count = await chatAPI.getUnreadCount();

// Delete message
await chatAPI.deleteMessage(messageId);

// Get all users
const users = await chatAPI.getAllUsers();
```

### Socket.IO Service

Direct socket access (advanced usage):

```typescript
import { chatSocket } from "@/app/_features/chats";

// Connect
chatSocket.connect(accessToken);

// Send message
chatSocket.sendMessage({ receiverId: 1, content: "Hello!" }, (response) => {
  if (response.success) {
    console.log("Message sent:", response.message);
  }
});

// Listen to incoming messages
chatSocket.onMessageReceived((message) => {
  console.log("New message:", message);
});

// Typing indicators
chatSocket.startTyping({ receiverId: 1 });
chatSocket.stopTyping({ receiverId: 1 });

// Mark as read
chatSocket.markConversationAsRead({ otherUserId: 1 }, (response) =>
  console.log(response)
);

// Disconnect
chatSocket.disconnect();
```

## 🎣 Hook: useChatRealTime

### Parameters

```typescript
interface UseChatRealTimeProps {
  accessToken: string; // JWT access token
  currentUserId: number; // Current logged-in user ID
}
```

### Return Values

```typescript
{
  // Selection
  selectedUser: Conversation | null;
  setSelectedUser: (user: Conversation | null) => void;

  // Search
  searchQuery: string;
  setSearchQuery: (query: string) => void;

  // Messages
  messageInput: string;
  setMessageInput: (input: string) => void;
  messages: Message[];

  // Conversations
  conversations: Conversation[];
  allUsers: User[];
  filteredUsers: User[];

  // Real-time features
  onlineUsers: Set<number>;
  typingUsers: Set<number>;
  unreadCount: number;

  // States
  isLoading: boolean;
  error: string | null;
  isSocketConnected: boolean;

  // Actions
  handleSendMessage: () => void;
  handleKeyPress: (e: React.KeyboardEvent) => void;
  handleTyping: () => void;
  messagesEndRef: React.RefObject<HTMLDivElement>;
}
```

## 📝 Complete Example

```tsx
import { useChatRealTime } from "@/app/_features/chats";
import { useAuthStore } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send } from "lucide-react";

function ChatComponent() {
  const { accessToken, user } = useAuthStore();

  const {
    conversations,
    messages,
    selectedUser,
    setSelectedUser,
    messageInput,
    setMessageInput,
    handleSendMessage,
    handleKeyPress,
    handleTyping,
    onlineUsers,
    typingUsers,
    unreadCount,
    isLoading,
    messagesEndRef,
  } = useChatRealTime({
    accessToken: accessToken!,
    currentUserId: user!.id,
  });

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <div className="w-80 border-r">
        <div className="p-4 border-b">
          <h2 className="font-bold text-lg flex items-center gap-2">
            Messages
            {unreadCount > 0 && (
              <Badge variant="destructive">{unreadCount}</Badge>
            )}
          </h2>
        </div>

        <ScrollArea className="h-[calc(100vh-80px)]">
          {conversations.map((conv) => (
            <div
              key={conv.userId}
              className={`p-4 cursor-pointer hover:bg-gray-50 ${
                selectedUser?.userId === conv.userId ? "bg-blue-50" : ""
              }`}
              onClick={() => setSelectedUser(conv)}
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold">
                    {conv.firstName[0]}
                    {conv.lastName[0]}
                  </div>
                  {onlineUsers.has(conv.userId) && (
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-sm truncate">
                      {conv.firstName} {conv.lastName}
                    </p>
                    {conv.unreadCount > 0 && (
                      <Badge variant="destructive" className="ml-2">
                        {conv.unreadCount}
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 truncate">
                    {conv.lastMessage?.content || "No messages"}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </ScrollArea>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {selectedUser ? (
          <>
            {/* Header */}
            <div className="p-4 border-b">
              <h3 className="font-semibold">
                {selectedUser.firstName} {selectedUser.lastName}
              </h3>
              {onlineUsers.has(selectedUser.userId) && (
                <p className="text-sm text-green-600">● Online</p>
              )}
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1 p-4">
              {isLoading ? (
                <div className="flex justify-center">
                  <p>Loading messages...</p>
                </div>
              ) : (
                <>
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`mb-4 flex ${
                        msg.senderId === user!.id
                          ? "justify-end"
                          : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-md px-4 py-2 rounded-lg ${
                          msg.senderId === user!.id
                            ? "bg-blue-500 text-white"
                            : "bg-gray-200"
                        }`}
                      >
                        <p>{msg.content}</p>
                        <div className="flex items-center gap-2 mt-1 text-xs opacity-70">
                          <span>
                            {new Date(msg.timestamp).toLocaleTimeString()}
                          </span>
                          {msg.senderId === user!.id && (
                            <span>{msg.read ? "✓✓" : "✓"}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}

                  {typingUsers.has(selectedUser.userId) && (
                    <div className="text-sm text-gray-500 italic">
                      {selectedUser.firstName} is typing...
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </>
              )}
            </ScrollArea>

            {/* Input */}
            <div className="p-4 border-t">
              <div className="flex gap-2">
                <Input
                  placeholder="Type a message..."
                  value={messageInput}
                  onChange={(e) => {
                    setMessageInput(e.target.value);
                    handleTyping();
                  }}
                  onKeyPress={handleKeyPress}
                />
                <Button onClick={handleSendMessage}>
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            <p>Select a conversation to start chatting</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default ChatComponent;
```

## 🎯 Features

### ✅ Real-Time Messaging

- Instant message delivery via Socket.IO
- Automatic fallback to REST API if socket disconnected
- Message persistence in database

### ✅ User Presence

- Online/offline status tracking
- Real-time status updates
- Visual indicators in UI

### ✅ Typing Indicators

- Shows when other user is typing
- Automatic timeout after 2 seconds of inactivity
- Only visible to the recipient

### ✅ Read Receipts

- Single checkmark (✓) = sent
- Double checkmark (✓✓) = read
- Automatic read marking when conversation is opened

### ✅ Unread Counts

- Total unread count across all conversations
- Per-conversation unread counts
- Automatic updates on new messages

### ✅ Notifications

- Browser notifications for new messages
- Only when message is from non-selected user
- Requires notification permission

## 🔧 Configuration

### Environment Variables

```env
VITE_PUBLIC_API_URL=http://localhost:3000
```

### Request Notification Permission

```typescript
// Request permission on mount
useEffect(() => {
  if ("Notification" in window && Notification.permission === "default") {
    Notification.requestPermission();
  }
}, []);
```

## 🐛 Troubleshooting

### Socket not connecting

Check:

1. Valid access token
2. Backend server is running
3. CORS configuration allows WebSocket connections
4. Firewall not blocking WebSocket port

### Messages not sending

Check:

1. Socket connection status with `isSocketConnected`
2. Valid receiverId
3. Message content not empty
4. Network connectivity

### Typing indicators not working

Check:

1. Socket is connected
2. Calling `handleTyping()` on input change
3. Recipient is listening to typing events

## 📊 Type Definitions

### Message

```typescript
interface Message {
  id: number;
  senderId: number;
  receiverId: number;
  content: string;
  read: boolean;
  timestamp: string; // ISO 8601
  sender?: User;
  receiver?: User;
}
```

### Conversation

```typescript
interface Conversation {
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
```

### User

```typescript
interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  roleName: string | null;
  status: "Active" | "Inactive";
  avatar?: string;
}
```

## 🚀 Next Steps

1. **Install socket.io-client**: `bun add socket.io-client`
2. **Update your chat component** to use `useChatRealTime`
3. **Test the integration** with multiple users
4. **Customize the UI** to match your design system
5. **Add additional features** like file uploads, emojis, etc.

Happy chatting! 💬

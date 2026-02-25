# Chat Feature

A modular and maintainable chat system for the GAD Management System.

## 📁 Structure

```
chats/
├── components/           # Reusable UI components
│   ├── chat-area.tsx            # Main chat conversation area (orchestrates header, messages, input)
│   ├── chat-empty-state.tsx     # Empty state when no conversation is selected
│   ├── chat-header.tsx          # Chat header with user info and actions
│   ├── chat-sidebar.tsx         # Sidebar with search and conversation list
│   ├── conversation-item.tsx    # Individual conversation list item
│   ├── message-bubble.tsx       # Individual message component
│   ├── message-input.tsx        # Message input with emoji/attachment buttons
│   ├── message-list.tsx         # Scrollable message list container
│   ├── user-avatar.tsx          # User avatar with status indicator
│   └── user-list-item.tsx       # User search result item
├── types.ts              # TypeScript interfaces
├── mock-data.ts          # Mock users and messages
├── utils.ts              # Utility functions (formatTime, getInitials, getRoleLabel)
├── use-chat.ts           # Custom React hook for chat logic
└── index.ts              # Barrel export for clean imports
```

## 🎯 Key Features

### Components

- **ChatSidebar**: Left panel with search and conversation list
- **ChatArea**: Main chat area (header, messages, input)
- **UserAvatar**: Reusable avatar with online/away/offline status
- **MessageBubble**: Message display with timestamp
- **ConversationItem**: Conversation preview with unread count

### Hook: `useChat`

Centralized state management for:

- Selected user
- Search query
- Message input
- Message history
- Filtered users and conversations
- Send message handler
- Keyboard shortcuts (Enter to send)

### Utilities

- `formatTime`: Smart time formatting (12:30 PM, Yesterday, Jan 15)
- `getInitials`: Extract user initials for avatars
- `getRoleLabel`: Convert role codes to display labels

## 💡 Usage

### Basic Implementation

```tsx
import {
  ChatSidebar,
  ChatArea,
  useChat,
  mockUsers,
  currentUser,
} from "@/app/_features/chats";

const ChatPage = () => {
  const {
    selectedUser,
    setSelectedUser,
    searchQuery,
    setSearchQuery,
    messageInput,
    setMessageInput,
    messagesEndRef,
    conversations,
    filteredUsers,
    conversationMessages,
    handleSendMessage,
    handleKeyPress,
  } = useChat(mockUsers);

  return (
    <div className="flex h-[calc(100vh-8rem)]">
      <ChatSidebar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        conversations={conversations}
        filteredUsers={filteredUsers}
        selectedUser={selectedUser}
        currentUserId={currentUser.id}
        onSelectUser={setSelectedUser}
      />
      <div className="flex-1">
        <ChatArea
          selectedUser={selectedUser}
          messages={conversationMessages}
          currentUserId={currentUser.id}
          messageInput={messageInput}
          onMessageInputChange={setMessageInput}
          onSendMessage={handleSendMessage}
          onKeyPress={handleKeyPress}
          messagesEndRef={messagesEndRef}
        />
      </div>
    </div>
  );
};
```

### Using Individual Components

```tsx
import { UserAvatar, MessageBubble } from "@/app/_features/chats";

// Reusable avatar
<UserAvatar user={user} showStatus={true} size="md" />

// Message display
<MessageBubble message={message} isCurrentUser={true} />
```

## 🔄 API Integration (Future)

To integrate with a real backend:

1. **Replace `mock-data.ts`** with API calls
2. **Update `useChat` hook** to use API endpoints
3. **Add WebSocket** for real-time messaging
4. **Implement message status** (sent, delivered, read)

Example:

```tsx
// Replace mockMessages with API call
const [messages, setMessages] = useState<Message[]>([]);

useEffect(() => {
  fetchMessages(selectedUser?.id).then(setMessages);
}, [selectedUser]);

// Send message via API
const handleSendMessage = async () => {
  const newMessage = await sendMessage({
    receiverId: selectedUser.id,
    content: messageInput,
  });
  setMessages([...messages, newMessage]);
};
```

## 🎨 Customization

### Styling

All components use Tailwind CSS and shadcn/ui. Customize by:

- Modifying `className` props
- Updating theme colors in `tailwind.config.js`
- Creating variant components

### Status Colors

```tsx
// In user-avatar.tsx
user.status === "online" && "bg-green-500";
user.status === "away" && "bg-yellow-500";
user.status === "offline" && "bg-gray-400";
```

### Message Bubble Styles

```tsx
// In message-bubble.tsx
isCurrentUser ? "bg-primary text-primary-foreground" : "bg-muted";
```

## 📦 Dependencies

- React 18+
- shadcn/ui (Avatar, Button, Input, ScrollArea, Badge, DropdownMenu)
- Lucide React (Icons)
- Tailwind CSS

## 🚀 Future Enhancements

- [ ] WebSocket integration for real-time messaging
- [ ] Message read receipts
- [ ] Typing indicators
- [ ] File attachments
- [ ] Emoji picker
- [ ] Group chats
- [ ] Message reactions
- [ ] Voice/video call integration
- [ ] Message search
- [ ] Message threading
- [ ] User blocking/muting

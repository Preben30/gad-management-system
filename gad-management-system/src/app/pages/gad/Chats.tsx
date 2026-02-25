import {
  ChatSidebar,
  ChatArea,
  useChatRealTime,
  currentUser,
  User,
  Conversation,
  ConversationWithUser,
} from "@/app/_features/chats";
import { useAuth } from "@/contexts/AuthContext";
import { useMemo } from "react";

const ChatPage = () => {
  const { user } = useAuth();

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
    messages,
    handleSendMessage,
    handleKeyPress,
  } = useChatRealTime({
    accessToken: "", // Will be handled by axios interceptor with cookies
    currentUserId: user?.user_id || currentUser.id,
  });

  // Convert API Conversation to ConversationWithUser for ChatSidebar
  const conversationsWithUser = useMemo<ConversationWithUser[]>(() => {
    return conversations.map(
      (conv): ConversationWithUser => ({
        ...conv, // Spread all Conversation properties
        id: String(conv.userId), // Old format compatibility
        user: {
          id: conv.userId,
          firstName: conv.firstName,
          lastName: conv.lastName,
          email: conv.email,
          roleName: conv.roleName,
          status: conv.status,
        },
      })
    );
  }, [conversations]);

  // Convert Conversation to User for ChatArea
  const selectedUserAsUser = useMemo<User | null>(() => {
    if (!selectedUser) return null;
    return {
      id: selectedUser.userId,
      firstName: selectedUser.firstName,
      lastName: selectedUser.lastName,
      email: selectedUser.email,
      roleName: selectedUser.roleName,
      status: selectedUser.status,
    };
  }, [selectedUser]);

  // Handle user selection
  const handleSelectUser = (selectedUserData: User) => {
    // Find the conversation for this user
    const conversation = conversations.find(
      (conv) => conv.userId === selectedUserData.id
    );

    if (conversation) {
      setSelectedUser(conversation);
    } else {
      // Create a temporary conversation object
      const tempConversation: Conversation = {
        userId: selectedUserData.id,
        firstName: selectedUserData.firstName,
        lastName: selectedUserData.lastName,
        email: selectedUserData.email,
        roleName: selectedUserData.roleName,
        status: selectedUserData.status,
        unreadCount: 0,
      };
      setSelectedUser(tempConversation);
    }
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] bg-background border rounded-lg overflow-hidden">
      <ChatSidebar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        conversations={conversationsWithUser}
        filteredUsers={filteredUsers}
        selectedUser={selectedUserAsUser}
        currentUserId={user?.user_id || currentUser.id}
        onSelectUser={handleSelectUser}
      />
      <ChatArea
        selectedUser={selectedUserAsUser}
        messages={messages}
        currentUserId={user?.user_id || currentUser.id}
        messageInput={messageInput}
        onMessageInputChange={setMessageInput}
        onSendMessage={handleSendMessage}
        onKeyPress={handleKeyPress}
        messagesEndRef={messagesEndRef}
      />
    </div>
  );
};

export default ChatPage;

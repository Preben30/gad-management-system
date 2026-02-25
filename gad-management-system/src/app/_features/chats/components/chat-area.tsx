import { User, Message } from "../types";
import { ChatHeader } from "./chat-header";
import { MessageList } from "./message-list";
import { MessageInput } from "./message-input";
import { ChatEmptyState } from "./chat-empty-state";

interface ChatAreaProps {
  selectedUser: User | null;
  messages: Message[];
  currentUserId: string | number;
  messageInput: string;
  onMessageInputChange: (value: string) => void;
  onSendMessage: () => void;
  onKeyPress: (e: React.KeyboardEvent) => void;
  messagesEndRef: React.RefObject<HTMLDivElement>;
}

export const ChatArea = ({
  selectedUser,
  messages,
  currentUserId,
  messageInput,
  onMessageInputChange,
  onSendMessage,
  onKeyPress,
  messagesEndRef,
}: ChatAreaProps) => {
  if (!selectedUser) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <ChatEmptyState />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
      <ChatHeader user={selectedUser} />
      <MessageList
        messages={messages}
        currentUserId={currentUserId}
        messagesEndRef={messagesEndRef}
      />
      <MessageInput
        value={messageInput}
        onChange={onMessageInputChange}
        onSend={onSendMessage}
        onKeyPress={onKeyPress}
      />
    </div>
  );
};

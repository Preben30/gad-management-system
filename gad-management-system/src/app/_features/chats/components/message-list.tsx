import { ScrollArea } from "@/components/ui/scroll-area";
import { Message } from "../types";
import { MessageBubble } from "./message-bubble";

interface MessageListProps {
  messages: Message[];
  currentUserId: string | number;
  messagesEndRef: React.RefObject<HTMLDivElement>;
}

export const MessageList = ({
  messages,
  currentUserId,
  messagesEndRef,
}: MessageListProps) => {
  return (
    <ScrollArea className="flex-1 p-4 overflow-y-auto">
      <div className="space-y-4 max-w-full">
        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            isCurrentUser={Number(message.senderId) === Number(currentUserId)}
          />
        ))}
        <div ref={messagesEndRef} />
      </div>
    </ScrollArea>
  );
};

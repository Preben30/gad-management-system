import { cn } from "@/lib/utils";
import { Message } from "../types";
import { formatTime } from "../utils";

interface MessageBubbleProps {
  message: Message;
  isCurrentUser: boolean;
}

export const MessageBubble = ({
  message,
  isCurrentUser,
}: MessageBubbleProps) => {
  return (
    <div
      className={cn("flex", isCurrentUser ? "justify-end" : "justify-start")}
    >
      <div
        className={cn(
          "max-w-[70%] rounded-lg px-4 py-2 break-words overflow-hidden",
          isCurrentUser ? "bg-primary text-primary-foreground" : "bg-muted"
        )}
      >
        <p className="text-sm break-words overflow-wrap-anywhere">
          {message.content}
        </p>
        <p
          className={cn(
            "text-xs mt-1 whitespace-nowrap",
            isCurrentUser
              ? "text-primary-foreground/70"
              : "text-muted-foreground"
          )}
        >
          {formatTime(message.timestamp)}
        </p>
      </div>
    </div>
  );
};

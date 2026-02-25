import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { ConversationWithUser } from "../types";
import { formatTime } from "../utils";
import { UserAvatar } from "./user-avatar";

interface ConversationItemProps {
  conversation: ConversationWithUser;
  isSelected: boolean;
  currentUserId: string | number;
  onSelect: () => void;
}

export const ConversationItem = ({
  conversation,
  isSelected,
  currentUserId,
  onSelect,
}: ConversationItemProps) => {
  const { user, lastMessage, unreadCount } = conversation;

  return (
    <button
      onClick={onSelect}
      className={cn(
        "w-full p-3 rounded-lg hover:bg-accent transition-colors text-left",
        isSelected && "bg-accent"
      )}
    >
      <div className="flex items-center gap-3">
        <UserAvatar user={user} />
        <div className="flex-1 min-w-0 overflow-hidden">
          <div className="flex items-center justify-between mb-1 gap-2">
            <span className="font-medium text-sm truncate min-w-0">
              {user.firstName} {user.lastName}
            </span>
            <span className="text-xs text-muted-foreground whitespace-nowrap flex-shrink-0">
              {lastMessage && formatTime(lastMessage.timestamp)}
            </span>
          </div>
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm text-muted-foreground flex-1 min-w-0 break-words line-clamp-2">
              {lastMessage &&
                Number(lastMessage.senderId) === Number(currentUserId) &&
                "You: "}
              {lastMessage?.content}
            </p>
            {unreadCount > 0 && (
              <Badge
                variant="default"
                className="h-5 min-w-5 rounded-full px-1.5 text-xs flex-shrink-0"
              >
                {unreadCount}
              </Badge>
            )}
          </div>
        </div>
      </div>
    </button>
  );
};

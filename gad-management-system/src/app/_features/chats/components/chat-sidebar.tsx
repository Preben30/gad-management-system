import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { User, ConversationWithUser } from "../types";
import { ConversationItem } from "./conversation-item";
import { UserListItem } from "./user-list-item";

interface ChatSidebarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  conversations: ConversationWithUser[];
  filteredUsers: User[];
  selectedUser: User | null;
  currentUserId: string | number;
  onSelectUser: (user: User) => void;
}

export const ChatSidebar = ({
  searchQuery,
  onSearchChange,
  conversations,
  filteredUsers,
  selectedUser,
  currentUserId,
  onSelectUser,
}: ChatSidebarProps) => {
  return (
    <div className="w-80 flex-shrink-0 border-r flex flex-col">
      {/* Search Header */}
      <div className="p-4 border-b flex-shrink-0">
        <h2 className="text-lg font-semibold mb-3">Messages</h2>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Conversations List */}
      <ScrollArea className="flex-1">
        {searchQuery ? (
          // Show all users when searching
          <div className="p-2">
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => (
                <UserListItem
                  key={user.id}
                  user={user}
                  isSelected={selectedUser?.id === user.id}
                  onSelect={() => {
                    onSelectUser(user);
                    onSearchChange("");
                  }}
                />
              ))
            ) : (
              <div className="p-8 text-center text-muted-foreground">
                <p>No users found</p>
              </div>
            )}
          </div>
        ) : (
          // Show conversations when not searching
          <div className="px-2">
            {conversations.length > 0 ? (
              conversations.map((conversation) => (
                <ConversationItem
                  key={conversation.user.id}
                  conversation={conversation}
                  isSelected={selectedUser?.id === conversation.user.id}
                  currentUserId={currentUserId}
                  onSelect={() => onSelectUser(conversation.user)}
                />
              ))
            ) : (
              <div className="p-8 text-center text-muted-foreground">
                <p className="mb-2">No conversations yet</p>
                <p className="text-xs">
                  Search for users above to start chatting
                </p>
              </div>
            )}
          </div>
        )}
      </ScrollArea>
    </div>
  );
};

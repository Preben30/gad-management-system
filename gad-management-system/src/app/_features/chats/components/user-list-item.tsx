import { cn } from "@/lib/utils";
import { User } from "../types";
import { getRoleLabel } from "../utils";
import { UserAvatar } from "./user-avatar";

interface UserListItemProps {
  user: User;
  isSelected: boolean;
  onSelect: () => void;
}

export const UserListItem = ({
  user,
  isSelected,
  onSelect,
}: UserListItemProps) => {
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
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <span className="font-medium text-sm truncate">
              {user.firstName} {user.lastName}
            </span>
          </div>
          <p className="text-sm text-muted-foreground truncate">
            {getRoleLabel(user.roleName)}
          </p>
        </div>
      </div>
    </button>
  );
};

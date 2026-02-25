import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { User } from "../types";
import { getInitials } from "../utils";

interface UserAvatarProps {
  user: User;
  showStatus?: boolean;
  size?: "sm" | "md" | "lg";
}

export const UserAvatar = ({
  user,
  showStatus = true,
  size = "md",
}: UserAvatarProps) => {
  const sizeClasses = {
    sm: "h-8 w-8",
    md: "h-10 w-10",
    lg: "h-12 w-12",
  };

  // Generate dummy avatar URL using DiceBear API if no avatar is available
  const avatarUrl =
    user.avatar ||
    `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.firstName}-${user.lastName}`;

  return (
    <div className="relative">
      <Avatar className={sizeClasses[size]}>
        <AvatarImage src={avatarUrl} />
        <AvatarFallback>
          {getInitials(user.firstName, user.lastName)}
        </AvatarFallback>
      </Avatar>
      {showStatus && (
        <span
          className={cn(
            "absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-background",
            user.status === "Active" && "bg-green-500",
            user.status === "Inactive" && "bg-gray-400"
          )}
        />
      )}
    </div>
  );
};

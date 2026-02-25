import { Phone, Video, MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { User } from "../types";
import { UserAvatar } from "./user-avatar";

interface ChatHeaderProps {
  user: User;
}

export const ChatHeader = ({ user }: ChatHeaderProps) => {
  const getStatusText = (status: User["status"]) => {
    switch (status) {
      case "Active":
        return "Active";
      case "Inactive":
        return "Inactive";
      default:
        return status;
    }
  };

  return (
    <div className="h-16 flex-shrink-0 border-b px-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <UserAvatar user={user} />
        <div>
          <h3 className="font-semibold">
            {user.firstName} {user.lastName}
          </h3>
          <p className="text-xs text-muted-foreground">
            {getStatusText(user.status)}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon">
          <Phone className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon">
          <Video className="h-5 w-5" />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreVertical className="h-5 w-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>View Profile</DropdownMenuItem>
            <DropdownMenuItem>Mute Notifications</DropdownMenuItem>
            <DropdownMenuItem className="text-red-600">
              Block User
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
};

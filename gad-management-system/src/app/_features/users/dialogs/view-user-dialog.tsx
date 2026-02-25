import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { User } from "@/app/schema";
import { format } from "date-fns";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Mail, User as UserIcon, Calendar, Shield } from "lucide-react";

interface ViewUserDialogProps {
  user: User;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ViewUserDialog({
  user,
  open,
  onOpenChange,
}: ViewUserDialogProps) {
  const statusConfig = {
    Active: {
      label: "Active",
      className:
        "bg-green-100 text-green-800 border-green-200 dark:bg-green-950 dark:text-green-300",
    },
    Inactive: {
      label: "Inactive",
      className:
        "bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-950 dark:text-gray-300",
    },
    Invited: {
      label: "Invited",
      className:
        "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950 dark:text-blue-300",
    },
    Suspended: {
      label: "Suspended",
      className:
        "bg-red-100 text-red-800 border-red-200 dark:bg-red-950 dark:text-red-300",
    },
  };

  const statusBadge = statusConfig[user.status] || {
    label: user.status,
    className: "bg-gray-100 text-gray-800",
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>User Details</DialogTitle>
          <DialogDescription>
            View complete information about this user
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[500px] pr-4">
          <div className="space-y-6">
            {/* User Name */}
            <div className="flex items-start gap-3">
              <UserIcon className="h-5 w-5 text-muted-foreground mt-1" />
              <div className="flex-1">
                <label className="text-sm font-medium text-muted-foreground">
                  Full Name
                </label>
                <p className="mt-1 text-base font-medium">
                  {[user.firstName, user.middleName, user.lastName, user.suffix]
                    .filter(Boolean)
                    .join(" ")}
                </p>
              </div>
            </div>

            {/* Name Details Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  First Name
                </label>
                <p className="mt-1 text-base">{user.firstName}</p>
              </div>
              {user.middleName && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Middle Name
                  </label>
                  <p className="mt-1 text-base">{user.middleName}</p>
                </div>
              )}
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Last Name
                </label>
                <p className="mt-1 text-base">{user.lastName}</p>
              </div>
              {user.suffix && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Suffix
                  </label>
                  <p className="mt-1 text-base">{user.suffix}</p>
                </div>
              )}
            </div>

            {/* Email */}
            <div className="flex items-start gap-3">
              <Mail className="h-5 w-5 text-muted-foreground mt-1" />
              <div className="flex-1">
                <label className="text-sm font-medium text-muted-foreground">
                  Email Address
                </label>
                <p className="mt-1 text-base">{user.email}</p>
              </div>
            </div>

            {/* Role */}
            <div className="flex items-start gap-3">
              <Shield className="h-5 w-5 text-muted-foreground mt-1" />
              <div className="flex-1">
                <label className="text-sm font-medium text-muted-foreground">
                  Role
                </label>
                <p className="mt-1 text-base">
                  {user.role?.name || user.roleName || "—"}
                </p>
              </div>
            </div>

            {/* Status */}
            <div>
              <label className="text-sm font-medium text-muted-foreground">
                Account Status
              </label>
              <div className="mt-1">
                <Badge variant="outline" className={statusBadge.className}>
                  {statusBadge.label}
                </Badge>
              </div>
            </div>

            {/* Timestamps */}
            <div className="grid grid-cols-2 gap-4 pt-4 border-t">
              <div className="flex items-start gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground mt-1" />
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Created At
                  </label>
                  <p className="mt-1 text-xs">
                    {format(new Date(user.createdAt), "MMM dd, yyyy HH:mm")}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground mt-1" />
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Last Updated
                  </label>
                  <p className="mt-1 text-xs">
                    {format(new Date(user.updatedAt), "MMM dd, yyyy HH:mm")}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

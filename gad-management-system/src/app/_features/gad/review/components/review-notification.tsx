import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, ClipboardCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { fetchPendingCount } from "@/app/_features/gad/review/api";

interface ReviewNotificationProps {
  userRole: string;
}

export const ReviewNotification = ({ userRole }: ReviewNotificationProps) => {
  const navigate = useNavigate();
  const [pendingCount, setPendingCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Only show notifications for roles that can review
  const canReview =
    userRole === "GAD Head" ||
    userRole === "Executive Committee" ||
    userRole === "Chairperson";

  useEffect(() => {
    if (canReview) {
      loadPendingCount();

      // Poll for updates every 30 seconds
      const interval = setInterval(loadPendingCount, 30000);

      return () => clearInterval(interval);
    }
  }, [canReview]);

  const loadPendingCount = async () => {
    try {
      const count = await fetchPendingCount();
      setPendingCount(count);
    } catch (error) {
      console.error("Error loading pending count:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!canReview || (pendingCount === 0 && !isLoading)) {
    return null; // Don't show notification if user can't review or no pending reviews
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative text-primary-foreground hover:bg-primary-foreground/10"
        >
          <Bell className="h-5 w-5" />
          {pendingCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs"
            >
              {pendingCount}
            </Badge>
          )}
          <span className="sr-only">Notifications</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center gap-2">
          <Bell className="h-4 w-4" />
          Notifications
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => navigate("/gad/review")}
          className="cursor-pointer py-3"
        >
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-full bg-orange-100 dark:bg-orange-900/20">
              <ClipboardCheck className="h-4 w-4 text-orange-600 dark:text-orange-400" />
            </div>
            <div className="flex-1">
              <div className="font-medium">Pending Plan Reviews</div>
              <div className="text-sm text-muted-foreground">
                {pendingCount} {pendingCount === 1 ? "plan" : "plans"} awaiting
                your approval
              </div>
            </div>
            <Badge variant="secondary" className="ml-auto">
              {pendingCount}
            </Badge>
          </div>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => navigate("/gad/review")}
          className="cursor-pointer text-center text-sm text-primary"
        >
          View All Reviews
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

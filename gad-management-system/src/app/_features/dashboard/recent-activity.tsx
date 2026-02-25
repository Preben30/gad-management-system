import { useEffect, useState } from "react";
import axios from "axios";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Loader2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface Activity {
  fullName: string;
  action: string;
  createdAt: string;
}

export function RecentActivity() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchRecentActivities();
  }, []);

  const fetchRecentActivities = async () => {
    setIsLoading(true);
    try {
      const res = await axios.get(
        `${
          import.meta.env.VITE_PUBLIC_API_URL
        }/api/dashboard/recent-activities?limit=5`,
        { withCredentials: true }
      );

      if (res.data.success) {
        setActivities(res.data.data);
      }
    } catch (error) {
      console.error("Error fetching recent activities:", error);
      setActivities([]);
    } finally {
      setIsLoading(false);
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const formatTimeAgo = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: true });
    } catch {
      return "Recently";
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-purple-600" />
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No recent activities
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {activities.map((activity, index) => (
        <div key={index} className="flex items-center gap-4">
          <Avatar className="h-9 w-9">
            <AvatarImage
              src={`/avatars/0${(index % 5) + 1}.png`}
              alt="Avatar"
            />
            <AvatarFallback>{getInitials(activity.fullName)}</AvatarFallback>
          </Avatar>
          <div className="flex flex-1 flex-wrap items-center justify-between gap-2">
            <div className="space-y-1 min-w-0 flex-1">
              <p className="text-sm leading-none font-medium truncate">
                {activity.fullName}
              </p>
              <p className="text-muted-foreground text-sm line-clamp-2">
                {activity.action}
              </p>
            </div>
            <div className="font-medium text-sm text-muted-foreground whitespace-nowrap">
              {formatTimeAgo(activity.createdAt)}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

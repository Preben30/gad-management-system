import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { GadActivity } from "@/app/schema";
import { format } from "date-fns";
import { ScrollArea } from "@/components/ui/scroll-area";

interface ViewActivityDialogProps {
  activity: GadActivity;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ViewActivityDialog({
  activity,
  open,
  onOpenChange,
}: ViewActivityDialogProps) {
  const statusConfig = {
    Pending: {
      label: "Pending",
      className:
        "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-950 dark:text-yellow-300",
    },
    InProgress: {
      label: "In Progress",
      className:
        "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950 dark:text-blue-300",
    },
    Completed: {
      label: "Completed",
      className:
        "bg-green-100 text-green-800 border-green-200 dark:bg-green-950 dark:text-green-300",
    },
    Cancelled: {
      label: "Cancelled",
      className:
        "bg-red-100 text-red-800 border-red-200 dark:bg-red-950 dark:text-red-300",
    },
  };

  const config = statusConfig[activity.status] || {
    label: activity.status,
    className: "bg-gray-100 text-gray-800",
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Activity Details</DialogTitle>
          <DialogDescription>
            View complete information about this GAD activity
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[500px] pr-4">
          <div className="space-y-6">
            {/* Activity Name */}
            <div>
              <label className="text-sm font-medium text-muted-foreground">
                Activity
              </label>
              <p className="mt-1 text-base font-medium">{activity.activity}</p>
            </div>

            {/* Status */}
            <div>
              <label className="text-sm font-medium text-muted-foreground">
                Status
              </label>
              <div className="mt-1">
                <Badge variant="outline" className={config.className}>
                  {config.label}
                </Badge>
              </div>
            </div>

            {/* GAD Issue/Mandates */}
            {activity.gadIssueOrMandates && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  GAD Issue/Mandates
                </label>
                <p className="mt-1 text-sm">{activity.gadIssueOrMandates}</p>
              </div>
            )}

            {/* GAD Objective */}
            {activity.objective && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  GAD Objective
                </label>
                <p className="mt-1 text-sm">{activity.objective}</p>
              </div>
            )}

            {/* Performance Indicator/Target */}
            {activity.indicator_target && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Indicator/Target
                </label>
                <p className="mt-1 text-sm">{activity.indicator_target}</p>
              </div>
            )}

            {/* Focus Type */}
            <div>
              <label className="text-sm font-medium text-muted-foreground">
                Focus Type
              </label>
              <p className="mt-1 text-sm">
                {activity.focusType === "Client_Focused"
                  ? "Client Focused"
                  : "Organization Focused"}
              </p>
            </div>

            {/* AI Generated */}
            <div>
              <label className="text-sm font-medium text-muted-foreground">
                AI Generated
              </label>
              <div className="mt-1">
                <Badge variant={activity.aiGenerated ? "default" : "outline"}>
                  {activity.aiGenerated ? "Yes" : "No"}
                </Badge>
              </div>
            </div>

            {/* Budget */}
            <div>
              <label className="text-sm font-medium text-muted-foreground">
                Budget
              </label>
              <p className="mt-1 text-base font-mono">
                {activity.budget != null
                  ? `₱${activity.budget.toLocaleString("en-PH", {
                      minimumFractionDigits: 2,
                    })}`
                  : "Not set"}
              </p>
            </div>

            {/* Timestamps */}
            <div className="grid grid-cols-2 gap-4 pt-4 border-t">
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Created At
                </label>
                <p className="mt-1 text-xs">
                  {format(new Date(activity.createdAt), "MMM dd, yyyy HH:mm")}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Last Updated
                </label>
                <p className="mt-1 text-xs">
                  {format(new Date(activity.updatedAt), "MMM dd, yyyy HH:mm")}
                </p>
              </div>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { GadPlan } from "@/app/schema";
import { format } from "date-fns";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FileText, Calendar, User, CheckCircle, Clock } from "lucide-react";

interface ViewPlanDialogProps {
  plan: GadPlan;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ViewPlanDialog({
  plan,
  open,
  onOpenChange,
}: ViewPlanDialogProps) {
  const statusConfig = {
    Draft: {
      label: "Draft",
      className:
        "bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-950 dark:text-gray-300",
    },
    ReturnForImprovement: {
      label: "Return for Improvement",
      className:
        "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-950 dark:text-yellow-300",
    },
    Approved: {
      label: "Approved",
      className:
        "bg-green-100 text-green-800 border-green-200 dark:bg-green-950 dark:text-green-300",
    },
    ForApproval: {
      label: "For Approval",
      className:
        "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950 dark:text-blue-300",
    },
  };

  const statusBadge = statusConfig[plan.status] || {
    label: plan.status,
    className: "bg-gray-100 text-gray-800",
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>GAD Plan Details</DialogTitle>
          <DialogDescription>
            View complete information about this GAD plan
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[500px] pr-4">
          <div className="space-y-6">
            {/* Plan Title */}
            <div className="flex items-start gap-3">
              <FileText className="h-5 w-5 text-muted-foreground mt-1" />
              <div className="flex-1">
                <label className="text-sm font-medium text-muted-foreground">
                  Plan Title
                </label>
                <p className="mt-1 text-lg font-semibold">{plan.title}</p>
              </div>
            </div>

            {/* Status */}
            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 text-muted-foreground mt-1" />
              <div className="flex-1">
                <label className="text-sm font-medium text-muted-foreground">
                  Status
                </label>
                <div className="mt-1">
                  <Badge variant="outline" className={statusBadge.className}>
                    {statusBadge.label}
                  </Badge>
                </div>
              </div>
            </div>

            {/* Description */}
            {plan.description && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Description
                </label>
                <p className="mt-1 text-sm text-muted-foreground whitespace-pre-wrap">
                  {plan.description}
                </p>
              </div>
            )}

            {/* Year */}
            <div>
              <label className="text-sm font-medium text-muted-foreground">
                Year
              </label>
              <p className="mt-1 text-base font-semibold">{plan.year}</p>
            </div>

            {/* AI Generated Badge */}
            <div>
              <label className="text-sm font-medium text-muted-foreground">
                AI Generated
              </label>
              <p className="mt-1">
                <Badge variant={plan.isAiGenerated ? "default" : "outline"}>
                  {plan.isAiGenerated ? "Yes" : "No"}
                </Badge>
              </p>
            </div>

            {/* Created By */}
            <div className="flex items-start gap-3">
              <User className="h-5 w-5 text-muted-foreground mt-1" />
              <div className="flex-1">
                <label className="text-sm font-medium text-muted-foreground">
                  Created By
                </label>
                <p className="mt-1 text-sm">
                  {typeof plan.createdBy === "number"
                    ? `User ID: ${plan.createdBy}`
                    : plan.createdBy}
                </p>
              </div>
            </div>

            {/* Approved By & Date */}
            {plan.status === "Approved" && (
              <div className="flex items-start gap-3 p-4 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-900">
                <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400 mt-1" />
                <div className="flex-1 space-y-2">
                  <div>
                    <label className="text-sm font-medium text-green-900 dark:text-green-300">
                      Approved By
                    </label>
                    <p className="mt-1 text-sm text-green-800 dark:text-green-400">
                      {plan.approvedBy || "N/A"}
                    </p>
                  </div>
                  {plan.approvalDate && (
                    <div>
                      <label className="text-sm font-medium text-green-900 dark:text-green-300">
                        Approval Date
                      </label>
                      <p className="mt-1 text-sm text-green-800 dark:text-green-400">
                        {format(new Date(plan.approvalDate), "MMMM dd, yyyy")}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Timestamps */}
            <div className="grid grid-cols-2 gap-4 pt-4 border-t">
              <div className="flex items-start gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground mt-1" />
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Created At
                  </label>
                  <p className="mt-1 text-xs">
                    {format(new Date(plan.createdAt), "MMM dd, yyyy HH:mm")}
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
                    {format(new Date(plan.updatedAt), "MMM dd, yyyy HH:mm")}
                  </p>
                </div>
              </div>
            </div>

            {/* Plan ID */}
            <div className="pt-2 border-t">
              <label className="text-xs font-medium text-muted-foreground">
                Plan ID
              </label>
              <p className="mt-1 text-xs font-mono text-muted-foreground">
                {plan.id}
              </p>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

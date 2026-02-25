import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Calendar,
  User,
  Briefcase,
  Banknote,
  Percent,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { PSAttribution } from "./types";

interface ViewPSAttributionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  attribution: PSAttribution | null;
}

export function ViewPSAttributionDialog({
  open,
  onOpenChange,
  attribution,
}: ViewPSAttributionDialogProps) {
  if (!attribution) return null;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusBadge = () => {
    const statusConfig = {
      Active: {
        variant: "default" as const,
        icon: CheckCircle,
        className: "bg-green-100 text-green-800 border-green-300",
      },
      Inactive: {
        variant: "secondary" as const,
        icon: Clock,
        className: "bg-yellow-100 text-yellow-800 border-yellow-300",
      },
      Completed: {
        variant: "outline" as const,
        icon: XCircle,
        className: "bg-gray-100 text-gray-800 border-gray-300",
      },
    };

    const config = statusConfig[attribution.status];
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className={`gap-1.5 ${config.className}`}>
        <Icon className="h-3.5 w-3.5" />
        {attribution.status}
      </Badge>
    );
  };

  const periodInMonths = () => {
    const start = new Date(attribution.periodStart);
    const end = new Date(attribution.periodEnd);
    const months =
      (end.getFullYear() - start.getFullYear()) * 12 +
      (end.getMonth() - start.getMonth()) +
      1;
    return months;
  };

  const totalCost = () => {
    return attribution.monthlyCost * periodInMonths();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            PS Attribution Details
          </DialogTitle>
          <DialogDescription>
            Complete information about this personnel services attribution
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Status Badge */}
          <div className="flex justify-between items-start">
            <div className="flex gap-3">
              <div>
                <p className="text-sm text-muted-foreground">Status</p>
                <div className="mt-1">{getStatusBadge()}</div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Type</p>
                <Badge variant="secondary" className="mt-1">
                  {attribution.isEventBased ? "Event-Based" : "Activity-Based"}
                </Badge>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Attribution ID</p>
              <p className="text-sm font-mono">#{attribution.id}</p>
            </div>
          </div>

          <Separator />

          {/* Personnel Information */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-base font-semibold">
              <User className="h-4 w-4" />
              Personnel Information
            </div>
            <div className="grid grid-cols-2 gap-4 pl-6">
              <div>
                <p className="text-sm text-muted-foreground">Name</p>
                <p className="font-medium">
                  {attribution.personnel.firstName}{" "}
                  {attribution.personnel.middleName &&
                    `${attribution.personnel.middleName} `}
                  {attribution.personnel.lastName}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="font-medium text-blue-600">
                  {attribution.personnel.email}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Position/Role</p>
                <p className="font-medium">
                  {attribution.personnel.roleName || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Personnel ID</p>
                <p className="font-medium font-mono">
                  #{attribution.personnelId}
                </p>
              </div>
            </div>
          </div>

          <Separator />

          {/* GAD Activity Information - Only for Activity-Based */}
          {!attribution.isEventBased && attribution.gadActivity && (
            <>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-base font-semibold">
                  <Briefcase className="h-4 w-4" />
                  GAD Activity Information
                </div>
                <div className="grid grid-cols-1 gap-4 pl-6">
                  <div>
                    <p className="text-sm text-muted-foreground">Activity</p>
                    <p className="font-medium">
                      {attribution.gadActivity.activity}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">GAD Plan</p>
                      <p className="font-medium">
                        {attribution.gadActivity.gadPlanTitle}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Activity Budget
                      </p>
                      <p className="font-medium">
                        ₱{attribution.gadActivity.budget.toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Activity ID</p>
                    <p className="font-medium font-mono">
                      #{attribution.gadActivityId}
                    </p>
                  </div>
                </div>
              </div>
              <Separator />
            </>
          )}

          {/* Attribution Details */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-base font-semibold">
              <Briefcase className="h-4 w-4" />
              Attribution Details
            </div>
            <div className="grid grid-cols-2 gap-4 pl-6">
              <div className="col-span-2">
                <p className="text-sm text-muted-foreground">
                  Role in {attribution.isEventBased ? "Event" : "Activity"}
                </p>
                <Badge variant="outline" className="mt-1 font-medium">
                  {attribution.role}
                </Badge>
              </div>

              {/* Activity-Based: Allocation Rate */}
              {!attribution.isEventBased && (
                <div>
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <Percent className="h-3 w-3" />
                    Allocation Rate
                  </p>
                  <p className="font-semibold text-lg">
                    {attribution.allocationRate}%
                  </p>
                </div>
              )}

              {/* Event-Based: Hours & Rate */}
              {attribution.isEventBased && (
                <>
                  <div>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      Hours Worked
                    </p>
                    <p className="font-semibold text-lg">
                      {attribution.hoursWorked || 0}h
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <Banknote className="h-3 w-3" />
                      Hourly Rate
                    </p>
                    <p className="font-semibold text-lg">
                      ₱{attribution.hourlyRate?.toLocaleString() || 0}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          <Separator />

          {/* Period Information */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-base font-semibold">
              <Calendar className="h-4 w-4" />
              Attribution Period
            </div>
            <div className="grid grid-cols-2 gap-4 pl-6">
              <div>
                <p className="text-sm text-muted-foreground">Start Date</p>
                <p className="font-medium">
                  {formatDate(attribution.periodStart)}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">End Date</p>
                <p className="font-medium">
                  {formatDate(attribution.periodEnd)}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-sm text-muted-foreground">Duration</p>
                <p className="font-medium">
                  {periodInMonths()}{" "}
                  {periodInMonths() === 1 ? "month" : "months"}
                </p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Cost Information */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-base font-semibold">
              <Banknote className="h-4 w-4" />
              {attribution.isEventBased ? "Compensation" : "Cost"} Information
            </div>
            <div className="grid grid-cols-2 gap-4 pl-6">
              {!attribution.isEventBased ? (
                // Activity-Based Cost
                <>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Monthly Cost
                    </p>
                    <p className="font-semibold text-lg">
                      ₱{attribution.monthlyCost.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Total Cost ({periodInMonths()} months)
                    </p>
                    <p className="font-semibold text-lg text-green-600">
                      ₱{totalCost().toLocaleString()}
                    </p>
                  </div>
                </>
              ) : (
                // Event-Based Compensation
                <div className="col-span-2">
                  <p className="text-sm text-muted-foreground">
                    Total Compensation
                  </p>
                  <p className="font-semibold text-2xl text-primary">
                    ₱{attribution.totalCompensation?.toLocaleString() || 0}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {attribution.hoursWorked || 0} hours × ₱
                    {attribution.hourlyRate?.toLocaleString() || 0} per hour
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Remarks */}
          {attribution.remarks && (
            <>
              <Separator />
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-base font-semibold">
                  <FileText className="h-4 w-4" />
                  Remarks
                </div>
                <div className="pl-6">
                  <p className="text-sm bg-muted p-3 rounded-md">
                    {attribution.remarks}
                  </p>
                </div>
              </div>
            </>
          )}

          <Separator />

          {/* Metadata */}
          <div className="space-y-3">
            <div className="text-sm font-semibold text-muted-foreground">
              Record Information
            </div>
            <div className="grid grid-cols-2 gap-4 pl-6 text-xs">
              <div>
                <p className="text-muted-foreground">Created At</p>
                <p className="font-medium">
                  {formatDateTime(attribution.createdAt)}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Last Updated</p>
                <p className="font-medium">
                  {formatDateTime(attribution.updatedAt)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

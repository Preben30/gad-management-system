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
  MapPin,
  Clock,
  Users,
  FileText,
  Briefcase,
} from "lucide-react";
import { Event } from "./types";

interface ViewEventDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  event: Event | null;
}

export function ViewEventDialog({
  open,
  onOpenChange,
  event,
}: ViewEventDialogProps) {
  if (!event) return null;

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
    const variants: Record<string, any> = {
      Scheduled: "default",
      Ongoing: "secondary",
      Completed: "outline",
      Cancelled: "destructive",
    };
    return (
      <Badge variant={variants[event.status]} className="text-sm">
        {event.status}
      </Badge>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            {event.title}
          </DialogTitle>
          <DialogDescription>Event details and information</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Status */}
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm text-muted-foreground">Status</p>
              <div className="mt-1">{getStatusBadge()}</div>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Event ID</p>
              <p className="text-sm font-mono">#{event.id}</p>
            </div>
          </div>

          <Separator />

          {/* Description */}
          {event.description && (
            <>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-base font-semibold">
                  <FileText className="h-4 w-4" />
                  Description
                </div>
                <p className="pl-6 text-sm">{event.description}</p>
              </div>
              <Separator />
            </>
          )}

          {/* GAD Plan & Activity */}
          {(event.gadPlan || event.gadActivity) && (
            <>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-base font-semibold">
                  <Briefcase className="h-4 w-4" />
                  Related GAD Information
                </div>
                <div className="grid grid-cols-2 gap-4 pl-6">
                  {event.gadPlan && (
                    <div>
                      <p className="text-sm text-muted-foreground">GAD Plan</p>
                      <p className="font-medium">
                        {event.gadPlan.title} ({event.gadPlan.year})
                      </p>
                    </div>
                  )}
                  {event.gadActivity && (
                    <div>
                      <p className="text-sm text-muted-foreground">
                        GAD Activity
                      </p>
                      <p className="font-medium">
                        {event.gadActivity.activity}
                      </p>
                    </div>
                  )}
                </div>
              </div>
              <Separator />
            </>
          )}

          {/* Location */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-base font-semibold">
              <MapPin className="h-4 w-4" />
              Location
            </div>
            <p className="pl-6 font-medium">{event.location}</p>
          </div>

          <Separator />

          {/* Schedule */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-base font-semibold">
              <Calendar className="h-4 w-4" />
              Schedule
            </div>
            <div className="grid grid-cols-2 gap-4 pl-6">
              <div>
                <p className="text-sm text-muted-foreground">Start</p>
                <p className="font-medium">
                  {formatDateTime(event.startDateTime)}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">End</p>
                <p className="font-medium">
                  {formatDateTime(event.endDateTime)}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  Duration
                </p>
                <p className="font-semibold text-lg">
                  {event.durationHours} hours
                </p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Attendance */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-base font-semibold">
              <Users className="h-4 w-4" />
              Attendance
            </div>
            <div className="grid grid-cols-2 gap-4 pl-6">
              <div>
                <p className="text-sm text-muted-foreground">Registered</p>
                <p className="font-semibold text-lg">
                  {event.attendanceCount || 0}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Attended</p>
                <p className="font-semibold text-lg text-green-600">
                  {event.attendedCount || 0}
                </p>
              </div>
              {event.maxAttendees && (
                <div className="col-span-2">
                  <p className="text-sm text-muted-foreground">
                    Maximum Capacity
                  </p>
                  <p className="font-medium">{event.maxAttendees} attendees</p>
                </div>
              )}
            </div>
          </div>

          {/* Remarks */}
          {event.remarks && (
            <>
              <Separator />
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-base font-semibold">
                  <FileText className="h-4 w-4" />
                  Remarks
                </div>
                <p className="pl-6 text-sm bg-muted p-3 rounded-md">
                  {event.remarks}
                </p>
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
              {event.creator && (
                <div>
                  <p className="text-muted-foreground">Created By</p>
                  <p className="font-medium">
                    {event.creator.firstName} {event.creator.lastName}
                  </p>
                </div>
              )}
              <div>
                <p className="text-muted-foreground">Created At</p>
                <p className="font-medium">{formatDateTime(event.createdAt)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Last Updated</p>
                <p className="font-medium">{formatDateTime(event.updatedAt)}</p>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

import { useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2, RefreshCw, Users, UserCheck } from "lucide-react";
import { Event } from "./types";
import { useEventAttendanceStore } from "@/app/_features/gad/event-attendance";
import { AttendanceStatus } from "@/app/_features/gad/event-attendance/types";

interface EventAttendeesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  event: Event | null;
}

export function EventAttendeesDialog({
  open,
  onOpenChange,
  event,
}: EventAttendeesDialogProps) {
  const { eventAttendees, isLoading, fetchEventAttendees } =
    useEventAttendanceStore();

  useEffect(() => {
    if (event && open) {
      fetchEventAttendees(event.id);
    }
  }, [event, open, fetchEventAttendees]);

  const handleRefresh = () => {
    if (event) {
      fetchEventAttendees(event.id);
    }
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusBadge = (status: AttendanceStatus) => {
    const config: Record<
      AttendanceStatus,
      { variant: any; className: string }
    > = {
      Registered: {
        variant: "default",
        className: "bg-blue-100 text-blue-800",
      },
      Attended: {
        variant: "default",
        className: "bg-green-100 text-green-800",
      },
      Absent: { variant: "secondary", className: "bg-gray-100 text-gray-800" },
      Cancelled: { variant: "destructive", className: "" },
    };
    return (
      <Badge
        variant={config[status].variant}
        className={config[status].className}
      >
        {status}
      </Badge>
    );
  };

  if (!event) return null;

  const registeredCount = eventAttendees.filter(
    (a) => a.status === "Registered" || a.status === "Attended"
  ).length;
  const attendedCount = eventAttendees.filter(
    (a) => a.status === "Attended"
  ).length;
  
  const personnelAttendees = eventAttendees.filter((a) => !a.isGuest);
  const guestAttendees = eventAttendees.filter((a) => a.isGuest);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Event Attendees</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleRefresh}
              disabled={isLoading}
            >
              <RefreshCw
                className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
              />
            </Button>
          </DialogTitle>
          <DialogDescription>
            Registered and attended users for <strong>{event.title}</strong>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Summary */}
          <div className="grid grid-cols-4 gap-4">
            <div className="p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-muted-foreground">Registered</p>
              <p className="text-2xl font-bold text-blue-600">
                {registeredCount}
              </p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <p className="text-sm text-muted-foreground">Attended</p>
              <p className="text-2xl font-bold text-green-600">
                {attendedCount}
              </p>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg">
              <p className="text-sm text-muted-foreground">Personnel</p>
              <p className="text-2xl font-bold text-purple-600">
                {personnelAttendees.length}
              </p>
            </div>
            <div className="p-3 bg-orange-50 rounded-lg">
              <p className="text-sm text-muted-foreground">Guests</p>
              <p className="text-2xl font-bold text-orange-600">
                {guestAttendees.length}
              </p>
            </div>
          </div>

          {/* Attendee List */}
          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
            </div>
          ) : eventAttendees.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p>No registrations yet</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Personnel Attendees */}
              {personnelAttendees.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <UserCheck className="h-5 w-5 text-purple-600" />
                    <h3 className="text-lg font-semibold">Personnel ({personnelAttendees.length})</h3>
                  </div>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Registered At</TableHead>
                        <TableHead>Marked At</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {personnelAttendees.map((attendance) => (
                        <TableRow key={attendance.id}>
                          <TableCell className="font-medium">
                            {attendance.user?.firstName} {attendance.user?.lastName}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {attendance.user?.email}
                          </TableCell>
                          <TableCell className="text-sm">
                            {attendance.role || "-"}
                          </TableCell>
                          <TableCell>{getStatusBadge(attendance.status)}</TableCell>
                          <TableCell className="text-sm">
                            {formatDateTime(attendance.createdAt)}
                          </TableCell>
                          <TableCell className="text-sm">
                            {attendance.markedAt
                              ? formatDateTime(attendance.markedAt)
                              : "-"}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}

              {/* Guest Attendees */}
              {guestAttendees.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Users className="h-5 w-5 text-orange-600" />
                    <h3 className="text-lg font-semibold">Guests ({guestAttendees.length})</h3>
                    <Badge variant="outline" className="ml-2">No PS Attribution</Badge>
                  </div>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Organization</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Registered At</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {guestAttendees.map((attendance) => (
                        <TableRow key={attendance.id}>
                          <TableCell className="font-medium">
                            {attendance.guestName}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {attendance.guestEmail}
                          </TableCell>
                          <TableCell className="text-sm">
                            {attendance.guestOrganization || "-"}
                          </TableCell>
                          <TableCell className="text-sm">
                            {attendance.guestPhone || "-"}
                          </TableCell>
                          <TableCell className="text-sm">
                            {attendance.role || "-"}
                          </TableCell>
                          <TableCell>{getStatusBadge(attendance.status)}</TableCell>
                          <TableCell className="text-sm">
                            {formatDateTime(attendance.createdAt)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

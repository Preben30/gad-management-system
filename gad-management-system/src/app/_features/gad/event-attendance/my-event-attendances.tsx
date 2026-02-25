import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2, CheckCircle, XCircle } from "lucide-react";
import { useEventAttendanceStore } from "./store";
import { EventAttendance, AttendanceStatus } from "./types";
import { MarkAttendanceDialog } from "./mark-attendance-dialog";

export function MyEventAttendances() {
  const {
    myAttendances,
    isLoading,
    error,
    fetchMyAttendances,
    cancelAttendance,
  } = useEventAttendanceStore();

  const [showMarkDialog, setShowMarkDialog] = useState(false);
  const [selectedAttendance, setSelectedAttendance] =
    useState<EventAttendance | null>(null);

  useEffect(() => {
    fetchMyAttendances();
  }, [fetchMyAttendances]);

  console.log("My attendances data:", myAttendances);
  console.log("Is loading:", isLoading);
  console.log("Error:", error);

  const handleMarkAttendance = (attendance: EventAttendance) => {
    setSelectedAttendance(attendance);
    setShowMarkDialog(true);
  };

  const handleCancel = async (id: number) => {
    if (!confirm("Are you sure you want to cancel this registration?")) {
      return;
    }
    try {
      await cancelAttendance(id);
      alert("Registration cancelled successfully");
    } catch (error) {
      alert("Failed to cancel registration");
    }
  };

  const formatDateTime = (dateString: string | null | undefined) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "Invalid Date";
    return date.toLocaleString("en-US", {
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

  if (error) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center text-red-500">
            <p>Error: {error}</p>
            <Button onClick={() => fetchMyAttendances()} className="mt-4">
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div>
            <CardTitle>My Event Registrations</CardTitle>
            <CardDescription>
              Events you have registered for or attended
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
            </div>
          ) : myAttendances.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p>No event registrations found</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Event</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Schedule</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Registered</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {myAttendances.map((attendance) => (
                  <TableRow key={attendance.id}>
                    <TableCell>
                      <div className="font-medium">
                        {attendance.event?.title || "Unknown Event"}
                      </div>
                    </TableCell>
                    <TableCell>{attendance.event?.location}</TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div>
                          {attendance.event?.startDateTime &&
                            formatDateTime(attendance.event.startDateTime)}
                        </div>
                        {attendance.event?.durationHours && (
                          <div className="text-muted-foreground">
                            {attendance.event.durationHours}h duration
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(attendance.status)}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDateTime(attendance.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        {attendance.status === "Registered" && (
                          <>
                            <Button
                              variant="default"
                              size="sm"
                              onClick={() => handleMarkAttendance(attendance)}
                            >
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Mark Attendance
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleCancel(attendance.id)}
                            >
                              <XCircle className="h-4 w-4 mr-1" />
                              Cancel
                            </Button>
                          </>
                        )}
                        {attendance.status === "Attended" && (
                          <span className="text-sm text-green-600 font-medium">
                            ✓ Attended
                          </span>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Mark Attendance Dialog */}
      <MarkAttendanceDialog
        open={showMarkDialog}
        onOpenChange={setShowMarkDialog}
        attendance={selectedAttendance}
        onSuccess={() => {
          fetchMyAttendances();
        }}
      />
    </div>
  );
}

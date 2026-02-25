import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { useEventAttendanceStore } from "./store";
import { EventAttendance } from "./types";
import { useEventStore } from "@/app/_features/gad/events/store";

interface MarkAttendanceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  attendance: EventAttendance | null;
  onSuccess?: () => void;
}

export function MarkAttendanceDialog({
  open,
  onOpenChange,
  attendance,
  onSuccess,
}: MarkAttendanceDialogProps) {
  const { markAttendance, isLoading } = useEventAttendanceStore();
  const { fetchEvents, fetchStatistics } = useEventStore();

  const [hourlyRate, setHourlyRate] = useState<number>(500);
  const [error, setError] = useState<string>("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!attendance) {
      setError("Attendance record is missing");
      return;
    }

    if (!attendance.eventId) {
      setError("Event ID is missing from attendance record");
      console.error("Attendance object:", attendance);
      return;
    }

    if (!hourlyRate || hourlyRate <= 0) {
      setError("Please enter a valid hourly rate");
      return;
    }

    const requestData = {
      eventId: attendance.eventId,
      hourlyRate: Number(hourlyRate),
    };

    console.log("Marking attendance with:", requestData);
    console.log("Full attendance object:", attendance);

    try {
      await markAttendance(requestData);
      // Refresh event list to update attendee counts
      await fetchEvents();
      await fetchStatistics();
      alert(
        "Attendance marked successfully! PS Attribution has been automatically created."
      );
      onSuccess?.();
      handleClose();
    } catch (error: any) {
      console.error("Mark attendance error:", error);
      console.error("Error response:", error.response?.data);
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error?.[0]?.message ||
        "Failed to mark attendance";
      setError(errorMessage);
    }
  };

  const handleClose = () => {
    setHourlyRate(500);
    setError("");
    onOpenChange(false);
  };

  if (!attendance) return null;

  const totalCompensation = (attendance.event?.durationHours || 0) * hourlyRate;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Mark Attendance</DialogTitle>
          <DialogDescription>
            Confirm your attendance at{" "}
            <span className="font-semibold">{attendance.event?.title}</span>
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Event Info */}
          <div className="bg-muted p-3 rounded-lg space-y-2 text-sm">
            <div>
              <span className="text-muted-foreground">Event:</span>
              <p className="font-medium">{attendance.event?.title}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Duration:</span>
              <p className="font-medium">
                {attendance.event?.durationHours} hours
              </p>
            </div>
          </div>

          {/* Hourly Rate */}
          <div className="space-y-2">
            <Label>
              Hourly Rate (₱) <span className="text-red-500">*</span>
            </Label>
            <Input
              type="number"
              min="1"
              step="0.01"
              placeholder="e.g., 500"
              value={hourlyRate}
              onChange={(e) => setHourlyRate(parseFloat(e.target.value) || 0)}
            />
            {error && <p className="text-sm text-red-500">{error}</p>}
            <p className="text-xs text-muted-foreground">
              Rate per hour for this event attendance
            </p>
          </div>

          {/* Total Compensation Preview */}
          <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
            <div className="flex justify-between items-center mb-2">
              <span className="font-medium">Total Compensation:</span>
              <span className="text-2xl font-bold text-primary">
                ₱{totalCompensation.toLocaleString()}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              {attendance.event?.durationHours} hours × ₱{hourlyRate} per hour
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              PS Attribution will be automatically created with these details.
            </p>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Confirming...
                </>
              ) : (
                "Confirm Attendance"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

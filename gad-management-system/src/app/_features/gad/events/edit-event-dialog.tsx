import { useEffect, useState } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { useEventStore } from "./store";
import { Event, UpdateEventRequest, EventStatus } from "./types";
import { PlanSelect } from "./plan-select";
import { Checkbox } from "@/components/ui/checkbox";
// import { ActivitySelect } from "./activity-select"; // Temporarily hidden - easy to restore

interface EditEventDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  event: Event | null;
  onSuccess?: () => void;
}

export function EditEventDialog({
  open,
  onOpenChange,
  event,
  onSuccess,
}: EditEventDialogProps) {
  const { updateEvent, isLoading } = useEventStore();

  const [formData, setFormData] = useState<UpdateEventRequest>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (event && open) {
      const formatDateTimeForInput = (isoString: string) => {
        const date = new Date(isoString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        const hours = String(date.getHours()).padStart(2, "0");
        const minutes = String(date.getMinutes()).padStart(2, "0");
        return `${year}-${month}-${day}T${hours}:${minutes}`;
      };

      setFormData({
        title: event.title,
        description: event.description || "",
        gadPlanId: event.gadPlanId || undefined,
        gadActivityId: event.gadActivityId || undefined,
        location: event.location,
        startDateTime: formatDateTimeForInput(event.startDateTime),
        endDateTime: formatDateTimeForInput(event.endDateTime),
        maxAttendees: event.maxAttendees || undefined,
        status: event.status,
        remarks: event.remarks || "",
        allowGuestRegistration: event.allowGuestRegistration || false,
        registrationLink: event.registrationLink || "",
      });
    }
  }, [event, open]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (formData.title && formData.title.trim() === "") {
      newErrors.title = "Title cannot be empty";
    }
    if (formData.location && formData.location.trim() === "") {
      newErrors.location = "Location cannot be empty";
    }
    if (formData.startDateTime && formData.endDateTime) {
      if (new Date(formData.endDateTime) <= new Date(formData.startDateTime)) {
        newErrors.endDateTime = "End date must be after start date";
      }
    }
    if (formData.maxAttendees && formData.maxAttendees < 1) {
      newErrors.maxAttendees = "Max attendees must be at least 1";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!event || !validateForm()) {
      return;
    }

    try {
      const data: UpdateEventRequest = {};

      if (formData.title) data.title = formData.title;
      if (formData.description !== undefined)
        data.description = formData.description;
      if (formData.gadPlanId !== undefined) data.gadPlanId = formData.gadPlanId;
      if (formData.gadActivityId !== undefined)
        data.gadActivityId = formData.gadActivityId;
      if (formData.location) data.location = formData.location;
      if (formData.startDateTime)
        data.startDateTime = new Date(formData.startDateTime).toISOString();
      if (formData.endDateTime)
        data.endDateTime = new Date(formData.endDateTime).toISOString();
      if (formData.maxAttendees !== undefined)
        data.maxAttendees = formData.maxAttendees;
      if (formData.status) data.status = formData.status;
      if (formData.remarks !== undefined) data.remarks = formData.remarks;
      if (formData.allowGuestRegistration !== undefined)
        data.allowGuestRegistration = formData.allowGuestRegistration;
      if (formData.registrationLink !== undefined)
        data.registrationLink = formData.registrationLink;

      await updateEvent(event.id, data);
      alert("Event updated successfully!");
      onSuccess?.();
      onOpenChange(false);
    } catch (error: any) {
      alert(error.response?.data?.message || "Failed to update event");
    }
  };

  if (!event) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Event</DialogTitle>
          <DialogDescription>Update event details</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <div className="space-y-2">
            <Label>Event Title *</Label>
            <Input
              value={formData.title || ""}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
            />
            {errors.title && (
              <p className="text-sm text-red-500">{errors.title}</p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              rows={3}
              value={formData.description || ""}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
            />
          </div>

          {/* GAD Plan - Full width now, Activity field hidden */}
          <PlanSelect
            value={formData.gadPlanId?.toString() || ""}
            onValueChange={(value) =>
              setFormData({
                ...formData,
                gadPlanId: parseInt(value) || undefined,
              })
            }
          />

          {/* Temporarily hidden - Activity field - Easy to restore */}
          {/* <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ActivitySelect
              value={formData.gadActivityId?.toString() || ""}
              onValueChange={(value) =>
                setFormData({
                  ...formData,
                  gadActivityId: parseInt(value) || undefined,
                })
              }
              planId={formData.gadPlanId}
            />
          </div> */}

          {/* Location */}
          <div className="space-y-2">
            <Label>Location *</Label>
            <Input
              value={formData.location || ""}
              onChange={(e) =>
                setFormData({ ...formData, location: e.target.value })
              }
            />
            {errors.location && (
              <p className="text-sm text-red-500">{errors.location}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Start Date & Time *</Label>
              <Input
                type="datetime-local"
                value={formData.startDateTime || ""}
                onChange={(e) =>
                  setFormData({ ...formData, startDateTime: e.target.value })
                }
              />
              {errors.startDateTime && (
                <p className="text-sm text-red-500">{errors.startDateTime}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>End Date & Time *</Label>
              <Input
                type="datetime-local"
                value={formData.endDateTime || ""}
                onChange={(e) =>
                  setFormData({ ...formData, endDateTime: e.target.value })
                }
              />
              {errors.endDateTime && (
                <p className="text-sm text-red-500">{errors.endDateTime}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Max Attendees</Label>
              <Input
                type="number"
                min="1"
                value={formData.maxAttendees || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    maxAttendees: parseInt(e.target.value) || undefined,
                  })
                }
              />
              {errors.maxAttendees && (
                <p className="text-sm text-red-500">{errors.maxAttendees}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value: EventStatus) =>
                  setFormData({ ...formData, status: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Scheduled">Scheduled</SelectItem>
                  <SelectItem value="Ongoing">Ongoing</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                  <SelectItem value="Cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Remarks */}
          <div className="space-y-2">
            <Label>Remarks</Label>
            <Textarea
              rows={2}
              value={formData.remarks || ""}
              onChange={(e) =>
                setFormData({ ...formData, remarks: e.target.value })
              }
            />
          </div>

          {/* Guest Registration Section */}
          <div className="space-y-4 p-4 border rounded-lg bg-muted/50">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="allowGuestRegistration"
                checked={formData.allowGuestRegistration}
                onCheckedChange={(checked) =>
                  setFormData({
                    ...formData,
                    allowGuestRegistration: checked as boolean,
                  })
                }
              />
              <div className="grid gap-1.5 leading-none">
                <Label
                  htmlFor="allowGuestRegistration"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Allow Guest Registration
                </Label>
                <p className="text-xs text-muted-foreground">
                  Enable public registration for non-personnel attendees
                </p>
              </div>
            </div>

            {formData.allowGuestRegistration && (
              <div className="space-y-2">
                <Label>Registration Link</Label>
                <Input
                  placeholder="e.g., training-2025"
                  value={formData.registrationLink || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      registrationLink: e.target.value,
                    })
                  }
                />
                <p className="text-xs text-muted-foreground">
                  Custom URL slug for public registration.
                </p>
                {event?.registrationLink && (
                  <p className="text-xs text-blue-600">
                    Current link: /register/{event.registrationLink}
                  </p>
                )}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

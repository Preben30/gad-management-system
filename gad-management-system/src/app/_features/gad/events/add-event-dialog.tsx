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
import { CreateEventRequest, EventStatus } from "./types";
import { PlanSelect } from "./plan-select";
import { Checkbox } from "@/components/ui/checkbox";
// import { ActivitySelect } from "./activity-select"; // Temporarily hidden - easy to restore

interface AddEventDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddEventDialog({ open, onOpenChange }: AddEventDialogProps) {
  const { createEvent, isLoading } = useEventStore();

  const [formData, setFormData] = useState<CreateEventRequest>({
    title: "",
    description: "",
    gadPlanId: undefined,
    gadActivityId: undefined,
    location: "",
    startDateTime: "",
    endDateTime: "",
    maxAttendees: undefined,
    status: "Scheduled",
    remarks: "",
    allowGuestRegistration: false,
    registrationLink: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.title || formData.title.trim() === "") {
      newErrors.title = "Title is required";
    }
    if (!formData.location || formData.location.trim() === "") {
      newErrors.location = "Location is required";
    }
    if (!formData.startDateTime) {
      newErrors.startDateTime = "Start date & time is required";
    }
    if (!formData.endDateTime) {
      newErrors.endDateTime = "End date & time is required";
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

    if (!validateForm()) {
      return;
    }

    try {
      const data: CreateEventRequest = {
        ...formData,
        startDateTime: new Date(formData.startDateTime).toISOString(),
        endDateTime: new Date(formData.endDateTime).toISOString(),
      };

      await createEvent(data);
      alert("Event created successfully!");
      handleClose();
    } catch (error: any) {
      alert(error.response?.data?.message || "Failed to create event");
    }
  };

  const handleClose = () => {
    setFormData({
      title: "",
      description: "",
      gadPlanId: undefined,
      gadActivityId: undefined,
      location: "",
      startDateTime: "",
      endDateTime: "",
      maxAttendees: undefined,
      status: "Scheduled",
      remarks: "",
      allowGuestRegistration: false,
      registrationLink: "",
    });
    setErrors({});
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Event</DialogTitle>
          <DialogDescription>
            Create a GAD event with schedule and attendance tracking
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <div className="space-y-2">
            <Label>
              Event Title <span className="text-red-500">*</span>
            </Label>
            <Input
              placeholder="e.g., Gender Sensitivity Training Workshop"
              value={formData.title}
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
              placeholder="Event description..."
              rows={3}
              value={formData.description}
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
            <Label>
              Location <span className="text-red-500">*</span>
            </Label>
            <Input
              placeholder="e.g., Main Conference Room"
              value={formData.location}
              onChange={(e) =>
                setFormData({ ...formData, location: e.target.value })
              }
            />
            {errors.location && (
              <p className="text-sm text-red-500">{errors.location}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Start DateTime */}
            <div className="space-y-2">
              <Label>
                Start Date & Time <span className="text-red-500">*</span>
              </Label>
              <Input
                type="datetime-local"
                value={formData.startDateTime}
                onChange={(e) =>
                  setFormData({ ...formData, startDateTime: e.target.value })
                }
              />
              {errors.startDateTime && (
                <p className="text-sm text-red-500">{errors.startDateTime}</p>
              )}
            </div>

            {/* End DateTime */}
            <div className="space-y-2">
              <Label>
                End Date & Time <span className="text-red-500">*</span>
              </Label>
              <Input
                type="datetime-local"
                value={formData.endDateTime}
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
            {/* Max Attendees */}
            <div className="space-y-2">
              <Label>Max Attendees (Optional)</Label>
              <Input
                type="number"
                min="1"
                placeholder="e.g., 50"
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

            {/* Status */}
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
            <Label>Remarks (Optional)</Label>
            <Textarea
              placeholder="Additional notes..."
              rows={2}
              value={formData.remarks}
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
                <Label>Registration Link (Optional)</Label>
                <Input
                  placeholder="e.g., training-2025 (leave empty for auto-generated link)"
                  value={formData.registrationLink}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      registrationLink: e.target.value,
                    })
                  }
                />
                <p className="text-xs text-muted-foreground">
                  Custom URL slug for public registration. Leave empty to
                  auto-generate.
                </p>
              </div>
            )}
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
                  Creating...
                </>
              ) : (
                "Create Event"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

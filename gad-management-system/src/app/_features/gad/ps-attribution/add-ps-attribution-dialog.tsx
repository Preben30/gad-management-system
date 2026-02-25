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
import { usePSAttributionStore } from "./store";
import { CreatePSAttributionRequest, PSAttributionStatus } from "./types";
import { UserSelect, User } from "./user-select";
import { ActivitySelect } from "./activity-select";

interface AddPSAttributionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddPSAttributionDialog({
  open,
  onOpenChange,
}: AddPSAttributionDialogProps) {
  const { createAttribution, isLoading } = usePSAttributionStore();

  const [formData, setFormData] = useState<CreatePSAttributionRequest>({
    personnelId: 0,
    gadActivityId: 0,
    periodStart: "",
    periodEnd: "",
    role: "",
    allocationRate: 0,
    monthlyCost: 0,
    remarks: "",
    status: "Active",
    isEventBased: false,
    hoursWorked: 0,
    hourlyRate: 0,
    totalCompensation: 0,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleUserSelect = (user: User) => {
    // Auto-populate role from user's role name
    console.log("Dialog - handleUserSelect called with user:", user);
    console.log("Dialog - user.role?.name:", user.role?.name);
    console.log("Dialog - current formData.role:", formData.role);

    if (user.role?.name) {
      console.log("Dialog - Setting role to:", user.role.name);
      setFormData((prev) => {
        const updated = { ...prev, role: user.role?.name || "" };
        console.log("Dialog - Updated formData:", updated);
        return updated;
      });
    } else {
      console.log("Dialog - user.role?.name is null/empty, not updating role");
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.personnelId || formData.personnelId === 0) {
      newErrors.personnelId = "Personnel is required";
    }

    // For activity-based PS, gadActivityId is required
    if (
      !formData.isEventBased &&
      (!formData.gadActivityId || formData.gadActivityId === 0)
    ) {
      newErrors.gadActivityId =
        "GAD Activity is required for activity-based PS";
    }

    if (!formData.periodStart) {
      newErrors.periodStart = "Start date is required";
    }
    if (!formData.periodEnd) {
      newErrors.periodEnd = "End date is required";
    }
    if (formData.periodStart && formData.periodEnd) {
      if (new Date(formData.periodEnd) <= new Date(formData.periodStart)) {
        newErrors.periodEnd = "End date must be after start date";
      }
    }
    if (!formData.role || formData.role.trim() === "") {
      newErrors.role = "Role is required";
    }

    // Validation differs based on type
    if (formData.isEventBased) {
      // Event-based validation
      if (!formData.hoursWorked || formData.hoursWorked <= 0) {
        newErrors.hoursWorked = "Hours worked must be greater than 0";
      }
      if (!formData.hourlyRate || formData.hourlyRate <= 0) {
        newErrors.hourlyRate = "Hourly rate must be greater than 0";
      }
    } else {
      // Activity-based validation
      if (formData.allocationRate <= 0 || formData.allocationRate > 100) {
        newErrors.allocationRate = "Allocation rate must be between 0 and 100";
      }
      if (formData.monthlyCost < 0) {
        newErrors.monthlyCost = "Monthly cost must be non-negative";
      }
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
      // Convert dates to ISO format and calculate total compensation for event-based
      const data: CreatePSAttributionRequest = {
        ...formData,
        periodStart: new Date(formData.periodStart).toISOString(),
        periodEnd: new Date(formData.periodEnd).toISOString(),
      };

      // Calculate total compensation for event-based PS
      if (data.isEventBased && data.hoursWorked && data.hourlyRate) {
        data.totalCompensation = data.hoursWorked * data.hourlyRate;
      }

      await createAttribution(data);
      alert("PS Attribution created successfully!");
      handleClose();
    } catch (error: any) {
      alert(error.response?.data?.message || "Failed to create PS attribution");
    }
  };

  const handleClose = () => {
    setFormData({
      personnelId: 0,
      gadActivityId: 0,
      periodStart: "",
      periodEnd: "",
      role: "",
      allocationRate: 0,
      monthlyCost: 0,
      remarks: "",
      status: "Active",
      isEventBased: false,
      hoursWorked: 0,
      hourlyRate: 0,
      totalCompensation: 0,
    });
    setErrors({});
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add PS Attribution</DialogTitle>
          <DialogDescription>
            Assign personnel to a GAD activity with allocation details. Note:
            Event-based PS attributions are typically auto-created when marking
            event attendance.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Attribution Type */}
          <div className="space-y-2">
            <Label>Attribution Type</Label>
            <Select
              value={formData.isEventBased ? "event" : "activity"}
              onValueChange={(value) =>
                setFormData({ ...formData, isEventBased: value === "event" })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="activity">
                  Activity-Based (Monthly Allocation)
                </SelectItem>
                <SelectItem value="event">
                  Event-Based (Hourly Payment)
                </SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              {formData.isEventBased
                ? "For event attendance with hourly compensation"
                : "For regular GAD activity work with monthly allocation"}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Personnel Select */}
            <div>
              <UserSelect
                value={
                  formData.personnelId === 0
                    ? ""
                    : formData.personnelId.toString()
                }
                onValueChange={(value) => {
                  // This will trigger, then handleUserSelect will also trigger
                  const userId = parseInt(value);
                  setFormData((prev) => ({ ...prev, personnelId: userId }));
                }}
                onUserSelect={handleUserSelect}
                required
              />
              {errors.personnelId && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.personnelId}
                </p>
              )}
            </div>

            {/* Activity Select - Only for activity-based */}
            {!formData.isEventBased && (
              <div>
                <ActivitySelect
                  value={formData.gadActivityId?.toString() || ""}
                  onValueChange={(value) =>
                    setFormData({ ...formData, gadActivityId: parseInt(value) })
                  }
                  required
                />
                {errors.gadActivityId && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.gadActivityId}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Role */}
          <div className="space-y-2">
            <Label>
              Role <span className="text-red-500">*</span>
            </Label>
            <Input
              placeholder="e.g., Project Manager, Coordinator, Resource Person"
              value={formData.role}
              onChange={(e) =>
                setFormData({ ...formData, role: e.target.value })
              }
            />
            {errors.role && (
              <p className="text-sm text-red-500">{errors.role}</p>
            )}
            <p className="text-xs text-muted-foreground">
              Auto-filled from selected personnel's role. You can modify if
              needed.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Period Start */}
            <div className="space-y-2">
              <Label>
                Period Start <span className="text-red-500">*</span>
              </Label>
              <Input
                type="date"
                value={formData.periodStart}
                onChange={(e) =>
                  setFormData({ ...formData, periodStart: e.target.value })
                }
              />
              {errors.periodStart && (
                <p className="text-sm text-red-500">{errors.periodStart}</p>
              )}
            </div>

            {/* Period End */}
            <div className="space-y-2">
              <Label>
                Period End <span className="text-red-500">*</span>
              </Label>
              <Input
                type="date"
                value={formData.periodEnd}
                onChange={(e) =>
                  setFormData({ ...formData, periodEnd: e.target.value })
                }
              />
              {errors.periodEnd && (
                <p className="text-sm text-red-500">{errors.periodEnd}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Allocation Rate - Only for activity-based */}
            {!formData.isEventBased && (
              <div className="space-y-2">
                <Label>
                  Allocation Rate (%) <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  placeholder="e.g., 50"
                  value={formData.allocationRate || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      allocationRate: parseFloat(e.target.value) || 0,
                    })
                  }
                />
                {errors.allocationRate && (
                  <p className="text-sm text-red-500">
                    {errors.allocationRate}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  Percentage of time allocated (0-100%)
                </p>
              </div>
            )}

            {/* Monthly Cost - Only for activity-based */}
            {!formData.isEventBased && (
              <div className="space-y-2">
                <Label>
                  Monthly Cost (₱) <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="e.g., 25000"
                  value={formData.monthlyCost || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      monthlyCost: parseFloat(e.target.value) || 0,
                    })
                  }
                />
                {errors.monthlyCost && (
                  <p className="text-sm text-red-500">{errors.monthlyCost}</p>
                )}
              </div>
            )}

            {/* Hours Worked - Only for event-based */}
            {formData.isEventBased && (
              <div className="space-y-2">
                <Label>
                  Hours Worked <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="number"
                  min="0"
                  step="0.5"
                  placeholder="e.g., 8"
                  value={formData.hoursWorked || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      hoursWorked: parseFloat(e.target.value) || 0,
                    })
                  }
                />
                {errors.hoursWorked && (
                  <p className="text-sm text-red-500">{errors.hoursWorked}</p>
                )}
                <p className="text-xs text-muted-foreground">
                  Number of hours worked at the event
                </p>
              </div>
            )}

            {/* Hourly Rate - Only for event-based */}
            {formData.isEventBased && (
              <div className="space-y-2">
                <Label>
                  Hourly Rate (₱) <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="e.g., 500"
                  value={formData.hourlyRate || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      hourlyRate: parseFloat(e.target.value) || 0,
                    })
                  }
                />
                {errors.hourlyRate && (
                  <p className="text-sm text-red-500">{errors.hourlyRate}</p>
                )}
              </div>
            )}
          </div>

          {/* Total Compensation Display - Only for event-based */}
          {formData.isEventBased &&
            formData.hoursWorked &&
            formData.hourlyRate && (
              <div className="p-4 bg-muted rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Total Compensation:</span>
                  <span className="text-2xl font-bold text-primary">
                    ₱
                    {(
                      formData.hoursWorked * formData.hourlyRate
                    ).toLocaleString()}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {formData.hoursWorked} hours × ₱{formData.hourlyRate} per hour
                </p>
              </div>
            )}

          {/* Status */}
          <div className="space-y-2">
            <Label>Status</Label>
            <Select
              value={formData.status}
              onValueChange={(value: PSAttributionStatus) =>
                setFormData({ ...formData, status: value })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Remarks */}
          <div className="space-y-2">
            <Label>Remarks (Optional)</Label>
            <Textarea
              placeholder="Additional notes or comments..."
              rows={3}
              value={formData.remarks}
              onChange={(e) =>
                setFormData({ ...formData, remarks: e.target.value })
              }
            />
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
                "Create Attribution"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

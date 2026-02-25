import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { PSAttribution, UpdatePSAttributionRequest } from "./types";
import { updatePSAttribution } from "./api";

const editAttributionSchema = z.object({
  periodStart: z.string().min(1, "Start date is required"),
  periodEnd: z.string().min(1, "End date is required"),
  role: z.string().min(1, "Role is required"),
  allocationRate: z.number().min(0).max(100).optional(),
  monthlyCost: z.number().min(0).optional(),
  hoursWorked: z.number().min(0).optional(),
  hourlyRate: z.number().min(0).optional(),
  remarks: z.string().optional(),
  status: z.enum(["Active", "Inactive", "Completed"]),
});

type EditAttributionFormValues = z.infer<typeof editAttributionSchema>;

interface EditPSAttributionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  attribution: PSAttribution | null;
  onSuccess?: () => void;
}

export function EditPSAttributionDialog({
  open,
  onOpenChange,
  attribution,
  onSuccess,
}: EditPSAttributionDialogProps) {
  const form = useForm<EditAttributionFormValues>({
    resolver: zodResolver(editAttributionSchema),
    defaultValues: {
      periodStart: "",
      periodEnd: "",
      role: "",
      allocationRate: 25,
      monthlyCost: 0,
      hoursWorked: 0,
      hourlyRate: 0,
      remarks: "",
      status: "Active",
    },
  });

  const isSubmitting = form.formState.isSubmitting;

  // Populate form when attribution changes
  useEffect(() => {
    if (attribution && open) {
      // Convert ISO datetime to date input format (YYYY-MM-DD)
      const formatDateForInput = (isoString: string) => {
        return isoString.split("T")[0];
      };

      form.reset({
        periodStart: formatDateForInput(attribution.periodStart),
        periodEnd: formatDateForInput(attribution.periodEnd),
        role: attribution.role,
        allocationRate: attribution.allocationRate,
        monthlyCost: attribution.monthlyCost,
        hoursWorked: attribution.hoursWorked || 0,
        hourlyRate: attribution.hourlyRate || 0,
        remarks: attribution.remarks || "",
        status: attribution.status,
      });
    }
  }, [attribution, open, form]);

  const onSubmit = async (data: EditAttributionFormValues) => {
    if (!attribution) return;

    try {
      // Convert date strings to ISO format
      const formatToISO = (dateString: string) => {
        return new Date(dateString).toISOString();
      };

      const updateData: UpdatePSAttributionRequest = {
        periodStart: formatToISO(data.periodStart),
        periodEnd: formatToISO(data.periodEnd),
        role: data.role,
        status: data.status,
      };

      // Include activity-based fields if not event-based
      if (!attribution.isEventBased) {
        updateData.allocationRate = data.allocationRate;
        updateData.monthlyCost = data.monthlyCost;
      } else {
        // Include event-based fields
        updateData.hoursWorked = data.hoursWorked;
        updateData.hourlyRate = data.hourlyRate;
        if (data.hoursWorked && data.hourlyRate) {
          updateData.totalCompensation = data.hoursWorked * data.hourlyRate;
        }
      }

      // Only include remarks if it's not empty
      if (data.remarks && data.remarks.trim()) {
        updateData.remarks = data.remarks.trim();
      }

      await updatePSAttribution(attribution.id, updateData);

      toast.success("PS Attribution updated successfully");
      onOpenChange(false);
      onSuccess?.();
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to update PS attribution";
      toast.error(errorMessage);
      console.error("Edit attribution error:", error);
    }
  };

  if (!attribution) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit PS Attribution</DialogTitle>
          <DialogDescription>
            Update personnel services attribution for{" "}
            <span className="font-semibold">
              {attribution.personnel.firstName} {attribution.personnel.lastName}
            </span>{" "}
            ({attribution.isEventBased ? "Event-Based" : "Activity-Based"})
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Info (Read-only) */}
            <div className="bg-muted p-4 rounded-lg space-y-2">
              {!attribution.isEventBased && attribution.gadActivity && (
                <div>
                  <span className="text-sm font-medium">Activity:</span>
                  <p className="text-sm">{attribution.gadActivity.activity}</p>
                </div>
              )}
              {attribution.isEventBased && (
                <div>
                  <span className="text-sm font-medium">Type:</span>
                  <p className="text-sm">
                    Event-Based (Auto-created from event attendance)
                  </p>
                </div>
              )}
              <div>
                <span className="text-sm font-medium">Personnel:</span>
                <p className="text-sm">
                  {attribution.personnel.firstName}{" "}
                  {attribution.personnel.lastName} -{" "}
                  {attribution.personnel.email}
                </p>
              </div>
            </div>

            {/* Period */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="periodStart"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Period Start *</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="periodEnd"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Period End *</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Role */}
            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Role in Activity *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., Coordinator, Facilitator, Resource Person"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Activity-Based Fields */}
            {!attribution.isEventBased && (
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="allocationRate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Allocation Rate (%) *</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.5"
                          min="0.5"
                          max="100"
                          {...field}
                          onChange={(e) =>
                            field.onChange(parseFloat(e.target.value))
                          }
                        />
                      </FormControl>
                      <FormDescription>0.5% - 100%</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="monthlyCost"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Monthly Cost (₱) *</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          {...field}
                          onChange={(e) =>
                            field.onChange(parseFloat(e.target.value))
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            {/* Event-Based Fields */}
            {attribution.isEventBased && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="hoursWorked"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Hours Worked *</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.5"
                            min="0"
                            {...field}
                            onChange={(e) =>
                              field.onChange(parseFloat(e.target.value))
                            }
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="hourlyRate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Hourly Rate (₱) *</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            {...field}
                            onChange={(e) =>
                              field.onChange(parseFloat(e.target.value))
                            }
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Total Compensation Display */}
                {form.watch("hoursWorked") && form.watch("hourlyRate") && (
                  <div className="p-4 bg-muted rounded-lg">
                    <div className="flex justify-between items-center">
                      <span className="font-medium">Total Compensation:</span>
                      <span className="text-2xl font-bold text-primary">
                        ₱
                        {(
                          (form.watch("hoursWorked") || 0) *
                          (form.watch("hourlyRate") || 0)
                        ).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {form.watch("hoursWorked")} hours × ₱
                      {form.watch("hourlyRate")} per hour
                    </p>
                  </div>
                )}
              </>
            )}

            {/* Status */}
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="Inactive">Inactive</SelectItem>
                      <SelectItem value="Completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Active: Currently working | Inactive: Paused | Completed:
                    Finished
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Remarks */}
            <FormField
              control={form.control}
              name="remarks"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Remarks (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Additional notes or comments..."
                      className="resize-none"
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

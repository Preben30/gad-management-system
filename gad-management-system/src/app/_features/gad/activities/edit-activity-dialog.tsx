import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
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
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { GadActivity } from "@/app/schema";
import { ScrollArea } from "@/components/ui/scroll-area";
import { updateGadActivity } from "./api";
import { UpdateGadActivityRequest, ActivityStatus } from "./types";

const editActivitySchema = z.object({
  activity: z.string().min(1, "Activity name is required"),
  gadIssueOrMandates: z.string().optional(),
  objective: z.string().optional(),
  indicatorTarget: z.string().optional(), // Changed from indicator_target to match API
  budget: z.coerce
    .number()
    .min(0, "Budget must be a positive number")
    .nullable()
    .optional(),
  status: z.enum(["Pending", "Completed", "Rejected", "Canceled"]), // Use API status values
});

type EditActivityFormValues = z.infer<typeof editActivitySchema>;

interface EditActivityDialogProps {
  activity: GadActivity;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function EditActivityDialog({
  activity,
  open,
  onOpenChange,
  onSuccess,
}: EditActivityDialogProps) {
  const [isLoading, setIsLoading] = useState(false);

  // Helper function to map schema status to API status
  const mapSchemaStatusToApiStatus = (schemaStatus: string): ActivityStatus => {
    switch (schemaStatus) {
      case "Pending":
        return "Pending";
      case "InProgress":
      case "Completed":
        return "Completed";
      case "Cancelled":
        return "Canceled"; // Note: API uses "Canceled" not "Cancelled"
      default:
        return "Pending";
    }
  };

  const form = useForm<EditActivityFormValues>({
    resolver: zodResolver(editActivitySchema),
    defaultValues: {
      activity: activity.activity,
      gadIssueOrMandates: activity.gadIssueOrMandates ?? "",
      objective: activity.objective ?? "",
      indicatorTarget: activity.indicator_target ?? "", // Changed to match API
      budget: activity.budget ?? undefined,
      status: mapSchemaStatusToApiStatus(activity.status), // Convert schema status to API status
    },
  });

  const onSubmit = async (data: EditActivityFormValues) => {
    setIsLoading(true);

    try {
      // Clean the data - remove undefined and empty string values
      const updateData: UpdateGadActivityRequest = {};

      if (data.activity && data.activity.trim()) {
        updateData.activity = data.activity.trim();
      }

      if (data.gadIssueOrMandates && data.gadIssueOrMandates.trim()) {
        updateData.gadIssueOrMandates = data.gadIssueOrMandates.trim();
      }

      if (data.objective && data.objective.trim()) {
        updateData.objective = data.objective.trim();
      }

      if (data.indicatorTarget && data.indicatorTarget.trim()) {
        updateData.indicatorTarget = data.indicatorTarget.trim();
      }

      if (data.budget !== null && data.budget !== undefined) {
        updateData.budget = Number(data.budget);
      }

      if (data.status) {
        updateData.status = data.status as ActivityStatus;
      }

      await updateGadActivity(activity.id, updateData);

      toast.success("Activity updated successfully");
      onOpenChange(false);
      onSuccess?.();
    } catch (error: any) {
      console.error("Error updating activity:", error);

      // Better error handling
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else if (error.message) {
        toast.error(error.message);
      } else {
        toast.error("Failed to update activity");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const statusOptions = [
    { value: "Pending", label: "Pending" },
    { value: "Completed", label: "Completed" },
    { value: "Rejected", label: "Rejected" },
    { value: "Canceled", label: "Canceled" },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>Edit Activity</DialogTitle>
          <DialogDescription>
            Update the details for this GAD activity
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[500px] pr-4">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {/* Activity Name */}
              <FormField
                control={form.control}
                name="activity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Activity Name *</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter activity name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Status */}
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {statusOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* GAD Issue/Mandates */}
              <FormField
                control={form.control}
                name="gadIssueOrMandates"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>GAD Issue/Mandates</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Enter GAD issue or mandates"
                        {...field}
                        rows={3}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* GAD Objective */}
              <FormField
                control={form.control}
                name="objective"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>GAD Objective</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Enter GAD objective"
                        {...field}
                        rows={3}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Indicator/Target */}
              <FormField
                control={form.control}
                name="indicatorTarget"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Indicator/Target</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Enter indicator or target"
                        {...field}
                        rows={2}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Budget */}
              <FormField
                control={form.control}
                name="budget"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Budget (₱)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="Enter budget amount"
                        {...field}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormDescription>
                      Enter the allocated budget for this activity
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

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
                  {isLoading ? "Updating..." : "Update Activity"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

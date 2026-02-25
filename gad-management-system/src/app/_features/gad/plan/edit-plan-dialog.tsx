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
import { GadPlan, gadPlanStatusSchema } from "@/app/schema";
import { ScrollArea } from "@/components/ui/scroll-area";
import axios from "axios";
import { useAuth } from "@/contexts/AuthContext";

const editPlanSchema = z.object({
  title: z.string().min(1, "Plan title is required"),
  description: z.string().optional(),
  year: z
    .number()
    .min(2000, "Year must be 2000 or later")
    .max(2100, "Year must be 2100 or earlier"),
  status: gadPlanStatusSchema,
  createdBy: z.number(),
  isAiGenerated: z.boolean(),
});

type EditPlanFormValues = z.infer<typeof editPlanSchema>;

interface EditPlanDialogProps {
  plan: GadPlan;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function EditPlanDialog({
  plan,
  open,
  onOpenChange,
  onSuccess,
}: EditPlanDialogProps) {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  // Only GAD Chairperson can approve plans
  const isGadChairperson = user?.role_name === "GAD Chairperson";
  const canApprove = isGadChairperson;

  const form = useForm<EditPlanFormValues>({
    resolver: zodResolver(editPlanSchema),
    defaultValues: {
      title: plan.title,
      description: plan.description || "",
      year: plan.year,
      status: plan.status,
      createdBy: typeof plan.createdBy === "number" ? plan.createdBy : 1,
      isAiGenerated: plan.isAiGenerated || false,
    },
  });

  const onSubmit = async (data: EditPlanFormValues) => {
    setIsLoading(true);

    try {
      const response = await axios.put(
        `${import.meta.env.VITE_PUBLIC_API_URL}/api/gad-plans/${plan.id}`,
        {
          title: data.title,
          description: data.description,
          year: data.year,
          status: data.status,
          createdBy: data.createdBy,
          isAiGenerated: data.isAiGenerated,
        },
        { withCredentials: true }
      );

      if (response.data.success) {
        toast.success("Plan updated successfully");
        onOpenChange(false);
        onSuccess?.();
        // Trigger table refresh
        window.location.reload();
      } else {
        throw new Error(response.data.message || "Failed to update plan");
      }
    } catch (error: any) {
      const errorMsg =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to update plan";
      toast.error(errorMsg);
      console.error("Error updating plan:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const statusOptions = [
    { value: "Draft", label: "Draft" },
    { value: "ForApproval", label: "For Approval" },
    ...(canApprove ? [{ value: "Approved", label: "Approved" }] : []),
    { value: "ReturnForImprovement", label: "Return for Improvement" },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>Edit GAD Plan</DialogTitle>
          <DialogDescription>
            Update the details for this GAD plan
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[500px] pr-4">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {/* Title */}
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Plan Title *</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter plan title" {...field} />
                    </FormControl>
                    <FormDescription>
                      A clear and descriptive title for the GAD plan
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Description */}
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Enter plan description"
                        {...field}
                        rows={5}
                      />
                    </FormControl>
                    <FormDescription>
                      Detailed description of the GAD plan objectives and scope
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Year */}
              <FormField
                control={form.control}
                name="year"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Year *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="2025"
                        {...field}
                        onChange={(e) =>
                          field.onChange(parseInt(e.target.value))
                        }
                      />
                    </FormControl>
                    <FormDescription>
                      The year this GAD plan is for
                    </FormDescription>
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
                    <FormDescription>
                      {canApprove
                        ? "Current status of the GAD plan"
                        : "Only GAD Chairperson can approve plans"}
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
                  {isLoading ? "Updating..." : "Update Plan"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { gadPlanStatusSchema } from "@/app/schema";

const addGadPlanSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  createdBy: z.number(),
  status: gadPlanStatusSchema,
  year: z
    .number()
    .min(2000, "Year must be 2000 or later")
    .max(2100, "Year must be 2100 or earlier"),
  isAiGenerated: z.boolean(),
});

type AddGadPlanFormValues = z.infer<typeof addGadPlanSchema>;

export default function AddNewPlanForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<AddGadPlanFormValues>({
    resolver: zodResolver(addGadPlanSchema),
    defaultValues: {
      title: "",
      description: "",
      createdBy: 1, // TODO: Get from logged-in user
      status: "Draft",
      year: new Date().getFullYear(),
      isAiGenerated: false,
    },
  });

  const onSubmit = async (data: AddGadPlanFormValues) => {
    setIsSubmitting(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_PUBLIC_API_URL}/api/gad-plans`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify(data),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to create GAD plan");
      }

      toast.success("GAD Plan created successfully!", {
        duration: 3000,
      });

      form.reset();

      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (error) {
      console.error("Error creating GAD plan:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to create GAD plan"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-h-[80vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>Add New GAD Plan</DialogTitle>
        <DialogDescription>
          Create a new Gender and Development plan with complete details
        </DialogDescription>
      </DialogHeader>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
          {/* Title */}
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Plan Title *</FormLabel>
                <FormControl>
                  <Input
                    placeholder="e.g., Gender and Development Plan 2025"
                    {...field}
                  />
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
                    placeholder="Describe the purpose and objectives of this plan..."
                    className="min-h-[100px]"
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  Optional: Provide additional details about the plan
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
                    onChange={(e) => field.onChange(parseInt(e.target.value))}
                  />
                </FormControl>
                <FormDescription>The year this GAD plan is for</FormDescription>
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
                    <SelectItem value="Draft">Draft</SelectItem>
                    <SelectItem value="ForApproval">For Approval</SelectItem>
                    <SelectItem value="Approved">Approved</SelectItem>
                    <SelectItem value="ReturnForImprovement">
                      Return for Improvement
                    </SelectItem>
                  </SelectContent>
                </Select>
                <FormDescription>
                  Current status of the GAD plan
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full md:w-auto"
            >
              {isSubmitting ? "Creating Plan..." : "Create GAD Plan"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}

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
import { budgetSourceStatusSchema } from "@/app/schema";
import { ScrollArea } from "@/components/ui/scroll-area";
import axios from "axios";

const addBudgetSourceSchema = z.object({
  name: z.string().min(1, "Source name is required"),
  description: z.string().optional(),
  status: budgetSourceStatusSchema,
});

type AddBudgetSourceFormValues = z.infer<typeof addBudgetSourceSchema>;

interface AddBudgetSourceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function AddBudgetSourceDialog({
  open,
  onOpenChange,
  onSuccess,
}: AddBudgetSourceDialogProps) {
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<AddBudgetSourceFormValues>({
    resolver: zodResolver(addBudgetSourceSchema),
    defaultValues: {
      name: "",
      description: "",
      status: "Active",
    },
  });

  const onSubmit = async (data: AddBudgetSourceFormValues) => {
    setIsLoading(true);

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_PUBLIC_API_URL}/api/budget-sources`,
        {
          name: data.name,
          description: data.description,
          status: data.status,
        },
        { withCredentials: true }
      );

      if (response.data.success) {
        toast.success("Budget source created successfully");
        form.reset();
        onOpenChange(false);
        onSuccess?.();
        window.location.reload();
      } else {
        throw new Error(
          response.data.message || "Failed to create budget source"
        );
      }
    } catch (error: unknown) {
      let errorMessage = "Failed to create budget source";
      if (axios.isAxiosError(error)) {
        errorMessage = error.response?.data?.message || errorMessage;
      }
      toast.error(errorMessage);
      console.error("Error creating budget source:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Add New Budget Source</DialogTitle>
          <DialogDescription>
            Create a new funding source for GAD activities
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[500px] pr-4">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {/* Name */}
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Source Name *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter budget source name"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      The name of the funding source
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
                        placeholder="Enter description"
                        {...field}
                        rows={4}
                      />
                    </FormControl>
                    <FormDescription>
                      Details about the budget source and its purpose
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
                        <SelectItem value="Active">Active</SelectItem>
                        <SelectItem value="Inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Current status of the budget source
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    form.reset();
                    onOpenChange(false);
                  }}
                  disabled={isLoading}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? "Creating..." : "Create Budget Source"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

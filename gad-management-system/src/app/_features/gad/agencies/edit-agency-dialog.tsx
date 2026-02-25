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
import { Agency, agencyStatusSchema } from "@/app/schema";
import { ScrollArea } from "@/components/ui/scroll-area";
import axios from "axios";

const editAgencySchema = z.object({
  name: z.string().min(1, "Agency name is required"),
  description: z.string().optional(),
  status: agencyStatusSchema,
});

type EditAgencyFormValues = z.infer<typeof editAgencySchema>;

interface EditAgencyDialogProps {
  agency: Agency;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function EditAgencyDialog({
  agency,
  open,
  onOpenChange,
  onSuccess,
}: EditAgencyDialogProps) {
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<EditAgencyFormValues>({
    resolver: zodResolver(editAgencySchema),
    defaultValues: {
      name: agency.name,
      description: agency.description ?? "",
      status: agency.status,
    },
  });

  const onSubmit = async (data: EditAgencyFormValues) => {
    setIsLoading(true);

    try {
      const response = await axios.put(
        `${import.meta.env.VITE_PUBLIC_API_URL}/api/agencies/${agency.id}`,
        {
          name: data.name,
          description: data.description,
          status: data.status,
        },
        { withCredentials: true }
      );

      if (response.data.success) {
        toast.success("Agency updated successfully");
        onOpenChange(false);
        onSuccess?.();
        window.location.reload();
      } else {
        throw new Error(response.data.message || "Failed to update agency");
      }
    } catch (error: unknown) {
      let errorMessage = "Failed to update agency";
      if (axios.isAxiosError(error)) {
        errorMessage = error.response?.data?.message || errorMessage;
      }
      toast.error(errorMessage);
      console.error("Error updating agency:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const statusOptions = [
    { value: "Active", label: "Active" },
    { value: "Inactive", label: "Inactive" },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Edit Agency</DialogTitle>
          <DialogDescription>
            Update the details for this agency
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
                    <FormLabel>Agency Name *</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter agency name" {...field} />
                    </FormControl>
                    <FormDescription>
                      The official name of the agency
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
                      Brief description of the agency's responsibilities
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
                      Current operational status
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
                  {isLoading ? "Updating..." : "Update Agency"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

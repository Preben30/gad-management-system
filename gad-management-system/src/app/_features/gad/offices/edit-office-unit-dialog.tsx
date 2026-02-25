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
import {
  OfficeUnit,
  officeUnitTypeSchema,
  officeUnitStatusSchema,
} from "@/app/schema";
import { ScrollArea } from "@/components/ui/scroll-area";
import axios from "axios";

const editOfficeUnitSchema = z.object({
  name: z.string().min(1, "Name is required"),
  type: officeUnitTypeSchema,
  description: z.string().optional(),
  status: officeUnitStatusSchema,
});

type EditOfficeUnitFormValues = z.infer<typeof editOfficeUnitSchema>;

interface EditOfficeUnitDialogProps {
  officeUnit: OfficeUnit;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function EditOfficeUnitDialog({
  officeUnit,
  open,
  onOpenChange,
  onSuccess,
}: EditOfficeUnitDialogProps) {
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<EditOfficeUnitFormValues>({
    resolver: zodResolver(editOfficeUnitSchema),
    defaultValues: {
      name: officeUnit.name,
      type: officeUnit.type,
      description: officeUnit.description ?? "",
      status: officeUnit.status,
    },
  });

  const onSubmit = async (data: EditOfficeUnitFormValues) => {
    setIsLoading(true);

    try {
      const response = await axios.put(
        `${import.meta.env.VITE_PUBLIC_API_URL}/api/office-units/${
          officeUnit.id
        }`,
        {
          name: data.name,
          description: data.description,
          type: data.type,
          status: data.status,
        },
        { withCredentials: true }
      );

      if (response.data.success) {
        toast.success("Office/Unit updated successfully");
        onOpenChange(false);
        onSuccess?.();
        window.location.reload();
      } else {
        throw new Error(
          response.data.message || "Failed to update office/unit"
        );
      }
    } catch (error: unknown) {
      let errorMessage = "Failed to update office/unit";
      if (axios.isAxiosError(error)) {
        errorMessage = error.response?.data?.message || errorMessage;
      }
      toast.error(errorMessage);
      console.error("Error updating office/unit:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const typeOptions = [
    { value: "Office", label: "Office" },
    { value: "Unit", label: "Unit" },
  ];

  const statusOptions = [
    { value: "Active", label: "Active" },
    { value: "Inactive", label: "Inactive" },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Edit Office/Unit</DialogTitle>
          <DialogDescription>
            Update the details for this office or unit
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
                    <FormLabel>Name *</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter office/unit name" {...field} />
                    </FormControl>
                    <FormDescription>
                      The official name of the office or unit
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Type */}
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {typeOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Whether this is an office or a unit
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
                      Brief description of the office/unit's responsibilities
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
                  {isLoading ? "Updating..." : "Update Office/Unit"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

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
import { toast } from "sonner";
import { Info } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

const attributionSchema = z.object({
  personnelId: z.number().min(1, "Please select personnel"),
  gadActivityId: z.number().min(1, "Please select activity"),
  percentageAllocation: z.number().min(0.5).max(100),
  hoursAllocated: z.number().min(1).max(176),
  month: z.number().min(1).max(12),
  year: z.number().min(2020),
  role: z.string().min(1, "Role is required"),
});

type AttributionFormValues = z.infer<typeof attributionSchema>;

interface PSAttributionFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PSAttributionFormDialog({
  open,
  onOpenChange,
}: PSAttributionFormDialogProps) {
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;

  const form = useForm<AttributionFormValues>({
    resolver: zodResolver(attributionSchema),
    defaultValues: {
      personnelId: 0,
      gadActivityId: 0,
      percentageAllocation: 25,
      hoursAllocated: 44,
      month: currentMonth,
      year: currentYear,
      role: "",
    },
  });

  const onSubmit = async (data: AttributionFormValues) => {
    try {
      // TODO: API call
      console.log("Attribution data:", data);
      toast.success("PS Attribution added successfully");
      onOpenChange(false);
      form.reset();
    } catch (error) {
      toast.error("Failed to add PS attribution");
      console.error(error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Add PS Attribution</DialogTitle>
          <DialogDescription>
            Record personnel services attribution for a GAD activity
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <Alert>
              <AlertDescription className="flex items-start gap-2">
                <Info className="h-4 w-4 mt-0.5" />
                <span>
                  PS costs will be auto-computed based on personnel salary and
                  allocation percentage.
                </span>
              </AlertDescription>
            </Alert>

            {/* Personnel Selection */}
            <FormField
              control={form.control}
              name="personnelId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Personnel *</FormLabel>
                  <Select
                    onValueChange={(value) => field.onChange(parseInt(value))}
                    value={field.value?.toString()}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select personnel" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="1">
                        Juan Dela Cruz - GAD Focal Person
                      </SelectItem>
                      <SelectItem value="2">
                        Maria Santos - Senior Planner
                      </SelectItem>
                      <SelectItem value="3">
                        Pedro Reyes - GAD Specialist
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Activity Selection */}
            <FormField
              control={form.control}
              name="gadActivityId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>GAD Activity *</FormLabel>
                  <Select
                    onValueChange={(value) => field.onChange(parseInt(value))}
                    value={field.value?.toString()}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select activity" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="5">
                        Gender Sensitivity Training
                      </SelectItem>
                      <SelectItem value="6">GAD Planning Workshop</SelectItem>
                      <SelectItem value="7">
                        Women Empowerment Program
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Period */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="month"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Month *</FormLabel>
                    <Select
                      onValueChange={(value) => field.onChange(parseInt(value))}
                      value={field.value?.toString()}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Array.from({ length: 12 }, (_, i) => i + 1).map(
                          (month) => (
                            <SelectItem key={month} value={month.toString()}>
                              {new Date(2025, month - 1).toLocaleString(
                                "default",
                                {
                                  month: "long",
                                }
                              )}
                            </SelectItem>
                          )
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="year"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Year *</FormLabel>
                    <Select
                      onValueChange={(value) => field.onChange(parseInt(value))}
                      value={field.value?.toString()}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Array.from(
                          { length: 5 },
                          (_, i) => currentYear - i
                        ).map((year) => (
                          <SelectItem key={year} value={year.toString()}>
                            {year}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Allocation */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="percentageAllocation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Allocation (%) *</FormLabel>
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
                name="hoursAllocated"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Hours Allocated *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="1"
                        max="176"
                        {...field}
                        onChange={(e) =>
                          field.onChange(parseFloat(e.target.value))
                        }
                      />
                    </FormControl>
                    <FormDescription>Max 176 hours/month</FormDescription>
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

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Add Attribution</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

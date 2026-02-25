import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Save, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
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
import { Badge } from "@/components/ui/badge";

import { AIGeneratedActivity } from "./types";
import { createGadActivity } from "./api";

const formSchema = z.object({
  timeline: z.string().optional(),
  budgetSourceId: z.number().optional(),
  responsibleOfficeUnitIds: z
    .array(z.number())
    .min(1, "At least one office/unit is required"),
  relevantAgencyIds: z
    .array(z.number())
    .min(1, "At least one agency is required"),
});

type FormData = z.infer<typeof formSchema>;

interface SaveAIActivityDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activity: AIGeneratedActivity;
  gadPlanId: number;
  officeUnits: Array<{ id: number; name: string }>;
  agencies: Array<{ id: number; name: string }>;
  budgetSources: Array<{ id: number; name: string }>;
  onActivitySaved: () => void;
}

export function SaveAIActivityDialog({
  open,
  onOpenChange,
  activity,
  gadPlanId,
  officeUnits,
  agencies,
  budgetSources,
  onActivitySaved,
}: SaveAIActivityDialogProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [selectedOffices, setSelectedOffices] = useState<number[]>([]);
  const [selectedAgencies, setSelectedAgencies] = useState<number[]>([]);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      timeline: "",
      budgetSourceId: undefined,
      responsibleOfficeUnitIds: [],
      relevantAgencyIds: [],
    },
  });

  const onSubmit = async (data: FormData) => {
    setIsSaving(true);
    try {
      await createGadActivity({
        gadPlanId,
        activity: activity.activity,
        gadIssueOrMandates: activity.gadIssueOrMandates,
        indicatorTarget: activity.indicator_target,
        objective: activity.objective,
        budget: activity.budget,
        focusType: activity.focusType,
        status: activity.status,
        timeline: data.timeline,
        budgetSourceId: data.budgetSourceId,
        responsibleOfficeUnitIds: data.responsibleOfficeUnitIds,
        relevantAgencyIds: data.relevantAgencyIds,
      });

      toast.success("AI-generated activity saved successfully!");
      form.reset();
      setSelectedOffices([]);
      setSelectedAgencies([]);
      onActivitySaved();
      onOpenChange(false);
    } catch (error: any) {
      console.error("Error saving activity:", error);
      toast.error(error.message || "Failed to save activity");
    } finally {
      setIsSaving(false);
    }
  };

  const toggleOffice = (id: number) => {
    setSelectedOffices((prev) => {
      const newList = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id];
      form.setValue("responsibleOfficeUnitIds", newList);
      return newList;
    });
  };

  const toggleAgency = (id: number) => {
    setSelectedAgencies((prev) => {
      const newList = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id];
      form.setValue("relevantAgencyIds", newList);
      return newList;
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Save AI-Generated Activity</DialogTitle>
          <DialogDescription>
            Add required information before saving this activity
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Activity Preview */}
          <div className="border rounded-lg p-4 bg-muted/50 space-y-2">
            <div className="flex gap-2">
              <Badge variant="secondary">AI Generated</Badge>
              <Badge
                variant={
                  activity.focusType === "Client_Focused"
                    ? "default"
                    : "outline"
                }
              >
                {activity.focusType.replace("_", " ")}
              </Badge>
            </div>
            <h4 className="font-semibold">{activity.activity}</h4>
            <p className="text-sm text-muted-foreground">
              Budget: ₱{activity.budget.toLocaleString()}
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="timeline"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Timeline</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Q1 2025 - Q2 2025" {...field} />
                    </FormControl>
                    <FormDescription>
                      When will this activity be implemented?
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="budgetSourceId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Budget Source</FormLabel>
                    <FormControl>
                      <select
                        className="w-full border rounded-md p-2"
                        value={field.value || ""}
                        onChange={(e) =>
                          field.onChange(
                            e.target.value
                              ? parseInt(e.target.value)
                              : undefined
                          )
                        }
                      >
                        <option value="">
                          Select budget source (optional)
                        </option>
                        {budgetSources.map((source) => (
                          <option key={source.id} value={source.id}>
                            {source.name}
                          </option>
                        ))}
                      </select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormItem>
                <FormLabel>Responsible Office/Units *</FormLabel>
                <div className="border rounded-md p-3 space-y-2 max-h-[150px] overflow-y-auto">
                  {officeUnits.map((office) => (
                    <label
                      key={office.id}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedOffices.includes(office.id)}
                        onChange={() => toggleOffice(office.id)}
                      />
                      <span className="text-sm">{office.name}</span>
                    </label>
                  ))}
                </div>
                <FormDescription>
                  Select at least one office/unit
                </FormDescription>
                {form.formState.errors.responsibleOfficeUnitIds && (
                  <p className="text-sm text-destructive">
                    {form.formState.errors.responsibleOfficeUnitIds.message}
                  </p>
                )}
              </FormItem>

              <FormItem>
                <FormLabel>Relevant Agencies *</FormLabel>
                <div className="border rounded-md p-3 space-y-2 max-h-[150px] overflow-y-auto">
                  {agencies.map((agency) => (
                    <label
                      key={agency.id}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedAgencies.includes(agency.id)}
                        onChange={() => toggleAgency(agency.id)}
                      />
                      <span className="text-sm">{agency.name}</span>
                    </label>
                  ))}
                </div>
                <FormDescription>Select at least one agency</FormDescription>
                {form.formState.errors.relevantAgencyIds && (
                  <p className="text-sm text-destructive">
                    {form.formState.errors.relevantAgencyIds.message}
                  </p>
                )}
              </FormItem>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                  disabled={isSaving}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSaving} className="gap-2">
                  {isSaving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      Save Activity
                    </>
                  )}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}

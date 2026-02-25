import { useState } from "react";
import { useParams } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import axios from "axios";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BudgetSourceSelect } from "@/components/budget-source-select";
import { OfficeUnitMultiSelect } from "@/components/office-unit-multi-select";
import { AgencyMultiSelect } from "@/components/agency-multi-select";

const activityFormSchema = z.object({
  activity: z.string().min(1, "Activity name is required"),
  gadIssueOrMandates: z.string().optional(),
  objective: z.string().optional(),
  indicatorTarget: z.string().optional(),
  timeline: z.string().optional(),
  relevantLguProgramOrProject: z.string().optional(),
  budget: z.number().min(0, "Budget must be non-negative"),
  budgetSourceId: z.number().optional(),
  status: z
    .enum(["Pending", "Completed", "Rejected", "Canceled"])
    .default("Pending"),
  focusType: z
    .enum(["Client_Focused", "Organization_Focused"])
    .default("Client_Focused"),
  responsibleOfficeUnitIds: z.array(z.number()).optional(),
  relevantAgencyIds: z.array(z.number()).optional(),
  aiGenerated: z.boolean().default(false),
});

type ActivityFormValues = z.infer<typeof activityFormSchema>;

interface AddActivityDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddActivityDialog({
  open,
  onOpenChange,
}: AddActivityDialogProps) {
  const { id: planId } = useParams();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState("manual");

  const form = useForm<ActivityFormValues>({
    resolver: zodResolver(activityFormSchema),
    defaultValues: {
      activity: "",
      gadIssueOrMandates: "",
      objective: "",
      indicatorTarget: "",
      timeline: "",
      relevantLguProgramOrProject: "",
      budget: 0,
      budgetSourceId: undefined,
      status: "Pending",
      focusType: "Client_Focused",
      responsibleOfficeUnitIds: [],
      relevantAgencyIds: [],
      aiGenerated: false,
    },
  });

  const onSubmit = async (data: ActivityFormValues) => {
    setIsSubmitting(true);
    try {
      const payload: any = {
        gadPlanId: Number(planId),
        activity: data.activity,
        budget: data.budget,
        focusType: data.focusType,
        status: data.status,
        aiGenerated: data.aiGenerated,
      };

      // Add optional fields only if they have values
      if (data.gadIssueOrMandates)
        payload.gadIssueOrMandates = data.gadIssueOrMandates;
      if (data.objective) payload.objective = data.objective;
      if (data.indicatorTarget) payload.indicatorTarget = data.indicatorTarget;
      if (data.timeline) payload.timeline = data.timeline;
      if (data.relevantLguProgramOrProject)
        payload.relevantLguProgramOrProject = data.relevantLguProgramOrProject;
      if (data.budgetSourceId) payload.budgetSourceId = data.budgetSourceId;
      if (
        data.responsibleOfficeUnitIds &&
        data.responsibleOfficeUnitIds.length > 0
      ) {
        payload.responsibleOfficeUnitIds = data.responsibleOfficeUnitIds;
      }
      if (data.relevantAgencyIds && data.relevantAgencyIds.length > 0) {
        payload.relevantAgencyIds = data.relevantAgencyIds;
      }

      const res = await axios.post(
        `${import.meta.env.VITE_PUBLIC_API_URL}/api/gad-activities`,
        payload,
        { withCredentials: true }
      );

      if (res.data.success) {
        toast.success("Activity added successfully!");
        form.reset();
        onOpenChange(false);
        // Trigger a refresh of the activities list
        window.dispatchEvent(new CustomEvent("activityAdded"));
      }
    } catch (error: any) {
      console.error("Failed to add activity:", error);
      toast.error(
        error.response?.data?.message ||
          "Failed to add activity. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Activity</DialogTitle>
          <DialogDescription>
            Add a new GAD activity to plan #{planId}. Choose between manual
            entry or AI-assisted input.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="manual">Manual Input</TabsTrigger>
            <TabsTrigger value="ai">
              <Sparkles className="mr-2 h-4 w-4" />
              AI-Assisted
            </TabsTrigger>
          </TabsList>

          <TabsContent value="manual" className="space-y-4 mt-4">
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4"
              >
                <FormField
                  control={form.control}
                  name="activity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Activity Name *</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., Gender Sensitivity Training"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Enter the name of the GAD activity (required)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="gadIssueOrMandates"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>GAD Issue or Mandates</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="e.g., Gender wage gap in the organization"
                          className="min-h-[80px]"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Describe the GAD issue or mandate this activity
                        addresses (optional)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="objective"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Objective</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="e.g., Increase women participation in decision-making"
                          className="min-h-[80px]"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Define the objective of this GAD activity (optional)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="indicatorTarget"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Indicator Target</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="e.g., 80% of employees trained within 6 months"
                          className="min-h-[60px]"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Set the performance target for this activity (optional)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Timeline field hidden - not needed for now */}
                {/* <FormField
                  control={form.control}
                  name="timeline"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Timeline</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., January - June 2025 or Q1 2025"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Expected timeline for activity completion (optional)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                /> */}

                <FormField
                  control={form.control}
                  name="relevantLguProgramOrProject"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Relevant LGU Program/Project</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., Women's Economic Empowerment Initiative"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Related LGU program or project (optional)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="focusType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Focus Type *</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select focus type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Client_Focused">
                            Client Focused
                          </SelectItem>
                          <SelectItem value="Organization_Focused">
                            Organization Focused
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormDescription>Activity focus area</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="budget"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Budget (PHP) *</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="0.00"
                            {...field}
                            onChange={(e) =>
                              field.onChange(parseFloat(e.target.value) || 0)
                            }
                          />
                        </FormControl>
                        <FormDescription>
                          Allocated budget amount (required, must be &gt;= 0)
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Status</FormLabel>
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
                            <SelectItem value="Pending">Pending</SelectItem>
                            <SelectItem value="Completed">Completed</SelectItem>
                            <SelectItem value="Rejected">Rejected</SelectItem>
                            <SelectItem value="Canceled">Canceled</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormDescription>
                          Current status (default: Pending)
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="budgetSourceId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Budget Source</FormLabel>
                      <FormControl>
                        <BudgetSourceSelect
                          value={field.value}
                          onValueChange={field.onChange}
                        />
                      </FormControl>
                      <FormDescription>
                        Select the budget source for this activity (optional)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="responsibleOfficeUnitIds"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Responsible Office/Units</FormLabel>
                      <FormControl>
                        <OfficeUnitMultiSelect
                          value={field.value || []}
                          onValueChange={field.onChange}
                        />
                      </FormControl>
                      <FormDescription>
                        Select the responsible offices or units (optional)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="relevantAgencyIds"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Relevant Agencies</FormLabel>
                      <FormControl>
                        <AgencyMultiSelect
                          value={field.value || []}
                          onValueChange={field.onChange}
                        />
                      </FormControl>
                      <FormDescription>
                        Select the relevant agencies for this activity
                        (optional)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end gap-2 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => onOpenChange(false)}
                    disabled={isSubmitting}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Adding..." : "Add Activity"}
                  </Button>
                </div>
              </form>
            </Form>
          </TabsContent>

          <TabsContent value="ai" className="space-y-4 mt-4">
            <AIAssistedActivityInput
              planId={planId || ""}
              onActivityGenerated={(activity) => {
                form.reset(activity);
                setActiveTab("manual");
              }}
              onCancel={() => onOpenChange(false)}
            />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

// AI-Assisted Input Component
interface AIAssistedActivityInputProps {
  planId: string;
  onActivityGenerated: (activity: Partial<ActivityFormValues>) => void;
  onCancel: () => void;
}

function AIAssistedActivityInput({
  planId,
  onActivityGenerated,
  onCancel,
}: AIAssistedActivityInputProps) {
  const [gadIssueOrMandates, setGadIssueOrMandates] = useState("");
  const [objective, setObjective] = useState("");
  const [numberOfActivities, setNumberOfActivities] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedActivities, setGeneratedActivities] = useState<
    Array<Partial<ActivityFormValues> & { id: string; selected: boolean }>
  >([]);

  const handleGenerate = async () => {
    if (!gadIssueOrMandates.trim()) {
      toast.error("Please enter GAD issue or mandates");
      return;
    }
    if (!objective.trim()) {
      toast.error("Please enter objective");
      return;
    }

    setIsGenerating(true);
    try {
      const { generateOneAIActivity, generateMultipleAIActivities } =
        await import("./api");

      let aiActivities;
      if (numberOfActivities === 1) {
        const result = await generateOneAIActivity({
          gadPlanId: Number(planId),
          gadIssueOrMandates,
          objective,
        });
        aiActivities = [result];
      } else {
        aiActivities = await generateMultipleAIActivities({
          gadPlanId: Number(planId),
          numberOfItems: numberOfActivities,
          gadIssueOrMandates,
          objective,
        });
      }

      // Transform AI activities to form values with selection state
      const transformedActivities = aiActivities.map((ai, index) => ({
        id: `ai-${Date.now()}-${index}`,
        selected: true, // All selected by default
        activity: ai.activity,
        gadIssueOrMandates: ai.gadIssueOrMandates,
        objective: ai.objective,
        indicatorTarget: ai.indicator_target,
        budget: ai.budget,
        status: "Pending" as const,
        focusType: ai.focusType,
        budgetSourceId: undefined,
        responsibleOfficeUnitIds: [],
        relevantAgencyIds: [],
        aiGenerated: true,
      }));

      setGeneratedActivities(transformedActivities);
      toast.success(
        `Generated ${aiActivities.length} ${
          aiActivities.length === 1 ? "activity" : "activities"
        } successfully!`
      );
    } catch (error: any) {
      console.error("Failed to generate activity:", error);
      toast.error(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to generate activity. Please try again."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const toggleActivitySelection = (id: string) => {
    setGeneratedActivities((prev) =>
      prev.map((act) =>
        act.id === id ? { ...act, selected: !act.selected } : act
      )
    );
  };

  const handleAddSelected = () => {
    const selectedActivities = generatedActivities.filter(
      (act) => act.selected
    );
    if (selectedActivities.length === 0) {
      toast.error("Please select at least one activity to add");
      return;
    }

    // For now, we'll add the first selected activity
    // In future, you might want to handle multiple additions
    const firstSelected = selectedActivities[0];
    const { id, selected, ...activityData } = firstSelected;
    onActivityGenerated(activityData);
    toast.success(
      "Activity data populated. Please complete the required fields."
    );
  };

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-950">
        <div className="flex items-start gap-3">
          <Sparkles className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
          <div className="flex-1">
            <h4 className="font-medium text-blue-900 dark:text-blue-100">
              AI-Assisted Activity Generation
            </h4>
            <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
              Describe the GAD issue/mandate and objective, and our AI will
              generate complete activity details including indicators and budget
              estimates.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">GAD Issue or Mandates *</label>
          <Textarea
            placeholder="Example: Gender inequality in access to healthcare services"
            className="min-h-[80px]"
            value={gadIssueOrMandates}
            onChange={(e) => setGadIssueOrMandates(e.target.value)}
            disabled={isGenerating}
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Objective *</label>
          <Textarea
            placeholder="Example: Ensure equitable access to healthcare for women and LGBTQ+ individuals"
            className="min-h-[80px]"
            value={objective}
            onChange={(e) => setObjective(e.target.value)}
            disabled={isGenerating}
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">
            Number of Activities to Generate
          </label>
          <Select
            value={numberOfActivities.toString()}
            onValueChange={(value) => setNumberOfActivities(parseInt(value))}
            disabled={isGenerating}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">1 Activity</SelectItem>
              <SelectItem value="2">2 Activities</SelectItem>
              <SelectItem value="3">3 Activities</SelectItem>
              <SelectItem value="4">4 Activities</SelectItem>
              <SelectItem value="5">5 Activities</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            Generate multiple activity options to choose from
          </p>
        </div>
      </div>

      <Button
        onClick={handleGenerate}
        disabled={
          isGenerating || !gadIssueOrMandates.trim() || !objective.trim()
        }
        className="w-full"
      >
        {isGenerating ? (
          <>
            <Sparkles className="mr-2 h-4 w-4 animate-pulse" />
            Generating {numberOfActivities}{" "}
            {numberOfActivities === 1 ? "Activity" : "Activities"}...
          </>
        ) : (
          <>
            <Sparkles className="mr-2 h-4 w-4" />
            Generate {numberOfActivities}{" "}
            {numberOfActivities === 1 ? "Activity" : "Activities"}
          </>
        )}
      </Button>

      {generatedActivities.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-medium flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-blue-600" />
              Generated Activities (
              {generatedActivities.filter((a) => a.selected).length} selected)
            </h4>
            <Button
              onClick={handleAddSelected}
              size="sm"
              disabled={
                generatedActivities.filter((a) => a.selected).length === 0
              }
            >
              Use Selected Activity
            </Button>
          </div>

          <div className="space-y-3">
            {generatedActivities.map((activity) => (
              <div
                key={activity.id}
                className={`rounded-lg border p-4 cursor-pointer transition-all ${
                  activity.selected
                    ? "border-blue-500 bg-blue-50/50 dark:bg-blue-950/30"
                    : "border-gray-200 bg-muted/30 dark:border-gray-800"
                }`}
                onClick={() => toggleActivitySelection(activity.id)}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={activity.selected}
                    onChange={() => toggleActivitySelection(activity.id)}
                    className="mt-1"
                    onClick={(e) => e.stopPropagation()}
                  />
                  <div className="flex-1 space-y-2 text-sm">
                    <div>
                      <span className="font-medium">Activity:</span>
                      <p className="text-muted-foreground mt-1">
                        {activity.activity}
                      </p>
                    </div>

                    <div>
                      <span className="font-medium">GAD Issue/Mandates:</span>
                      <p className="text-muted-foreground mt-1 text-xs">
                        {activity.gadIssueOrMandates}
                      </p>
                    </div>

                    <div>
                      <span className="font-medium">Objective:</span>
                      <p className="text-muted-foreground mt-1 text-xs">
                        {activity.objective}
                      </p>
                    </div>

                    <div>
                      <span className="font-medium">Indicator Target:</span>
                      <p className="text-muted-foreground mt-1 text-xs">
                        {activity.indicatorTarget}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-2">
                      <div>
                        <span className="font-medium">Budget:</span>
                        <p className="text-muted-foreground">
                          PHP {activity.budget?.toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <span className="font-medium">Focus:</span>
                        <p className="text-muted-foreground">
                          {activity.focusType === "Client_Focused"
                            ? "Client Focused"
                            : "Organization Focused"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <Button
              onClick={() => setGeneratedActivities([])}
              variant="outline"
              className="flex-1"
            >
              Generate Again
            </Button>
          </div>
        </div>
      )}

      <div className="flex justify-end gap-2 pt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

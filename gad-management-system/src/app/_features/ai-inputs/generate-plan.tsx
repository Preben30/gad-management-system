import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Sparkles, Loader2, Calendar, FileText } from "lucide-react";
import { format } from "date-fns";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const planFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  fiscalYear: z.string().min(4, "Fiscal year is required"),
  budgetSourceId: z.string().min(1, "Budget source is required"),
  totalBudget: z.number().min(0, "Budget must be positive"),
  status: z.enum(["draft", "submitted", "approved", "rejected"]),
  startDate: z.date({ required_error: "Start date is required" }),
  endDate: z.date({ required_error: "End date is required" }),
});

type PlanFormValues = z.infer<typeof planFormSchema>;

const GeneratePlan = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generatedPlan, setGeneratedPlan] = useState<PlanFormValues | null>(
    null
  );
  const [generatedActivities, setGeneratedActivities] = useState<any[]>([]);
  const [showPreview, setShowPreview] = useState(false);

  const form = useForm<PlanFormValues>({
    resolver: zodResolver(planFormSchema),
    defaultValues: {
      title: "",
      fiscalYear: new Date().getFullYear().toString(),
      budgetSourceId: "",
      totalBudget: 0,
      status: "draft",
      startDate: new Date(),
      endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    },
  });

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error("Please enter a description for your GAD plan");
      return;
    }

    setIsGenerating(true);
    try {
      // Use V2 API that returns BOTH plan AND activities
      const { generateCompletePlanV2 } = await import("../gad/plans/api");
      const result = await generateCompletePlanV2({ prompt });

      console.log("AI Generation Result:", result);

      // Backend returns: { title, description, year, status, isAiGenerated, gadActivities: [...] }
      const fiscalYear = result.year.toString();

      // Calculate total budget from activities
      const totalBudget =
        result.gadActivities?.reduce(
          (sum, activity) => sum + (activity.budget || 0),
          0
        ) || 0;

      // Transform to form values
      const generatedPlanData: PlanFormValues = {
        title: result.title,
        fiscalYear: fiscalYear,
        budgetSourceId: "1",
        totalBudget: totalBudget,
        status: "draft",
        startDate: new Date(`${fiscalYear}-01-01`),
        endDate: new Date(`${fiscalYear}-12-31`),
      };

      setGeneratedPlan(generatedPlanData);
      setGeneratedActivities(result.gadActivities || []);
      form.reset(generatedPlanData);
      setShowPreview(true);

      toast.success(
        `AI generated your GAD plan with ${
          result.gadActivities?.length || 0
        } activities. Review before saving.`
      );
    } catch (error: any) {
      console.error("Failed to generate plan:", error);
      console.error("Error response:", error.response?.data);
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Failed to generate plan. Please try again."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUseGenerated = () => {
    setShowPreview(false);
  };

  const onSubmit = async (data: PlanFormValues) => {
    if (!user?.user_id) {
      toast.error("User not authenticated");
      return;
    }

    setIsSubmitting(true);
    try {
      // Import API function
      const { createGadPlan } = await import("../gad/plans/api");

      // Step 1: Create the plan in database
      const createdPlan = await createGadPlan({
        title: data.title,
        description: `Budget: ₱${data.totalBudget.toLocaleString()} | Period: ${format(
          data.startDate,
          "MMM d, yyyy"
        )} - ${format(data.endDate, "MMM d, yyyy")}`,
        createdBy: user.user_id,
        status: "Draft",
        year: parseInt(data.fiscalYear),
        isAiGenerated: true,
      });

      toast.success(`GAD Plan "${createdPlan.title}" created successfully!`);

      // Step 2: Navigate to activities page with pre-generated activities
      navigate(`/gad/plans/${createdPlan.id}/activities`, {
        state: {
          generatedActivities: generatedActivities,
          planTitle: createdPlan.title,
          fromGeneration: true,
        },
      });
    } catch (error: any) {
      console.error("Failed to create plan:", error);
      toast.error(
        error.response?.data?.message ||
          "Failed to create plan. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* AI Generation Section */}
      <Card className="border-blue-200 bg-blue-50/50 dark:border-blue-800 dark:bg-blue-950/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-900 dark:text-blue-100">
            <Sparkles className="h-5 w-5" />
            AI Plan Generation
          </CardTitle>
          <CardDescription className="text-blue-700 dark:text-blue-300">
            Describe your GAD plan and let AI generate the structure for you
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-blue-900 dark:text-blue-100">
              Describe your GAD Plan
            </label>
            <Textarea
              placeholder="Example: Create a comprehensive gender and development plan for fiscal year 2025 focusing on women empowerment programs, gender sensitivity training for all employees, and establishing a gender-responsive workplace with a budget of 1.5 million pesos. Include activities for healthcare access, leadership training, and anti-discrimination policies."
              className="min-h-[180px] bg-white dark:bg-gray-950"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={isGenerating}
            />
            <div className="space-y-1">
              <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                💡 Tips for effective prompts:
              </p>
              <ul className="text-xs text-blue-600 dark:text-blue-400 space-y-0.5 ml-4 list-disc">
                <li>Specify the fiscal year (e.g., "for 2025")</li>
                <li>Describe the main focus areas or themes</li>
                <li>Mention target beneficiaries or stakeholders</li>
                <li>Include budget range if known</li>
                <li>Add any specific mandates or policies to address</li>
                <li>Mention desired outcomes or impacts</li>
              </ul>
            </div>
          </div>

          <Button
            onClick={handleGenerate}
            disabled={isGenerating || !prompt.trim()}
            className="w-full"
            size="lg"
          >
            {isGenerating ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Generating Plan...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-5 w-5" />
                Generate GAD Plan
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Preview Generated Plan */}
      {showPreview && generatedPlan && (
        <Card className="border-green-200 bg-green-50/50 dark:border-green-800 dark:bg-green-950/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-900 dark:text-green-100">
              <Sparkles className="h-5 w-5" />
              Generated Plan Preview
            </CardTitle>
            <CardDescription className="text-green-700 dark:text-green-300">
              Review the AI-generated plan details below. You can edit these
              before saving.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="text-sm font-medium text-muted-foreground">
                  Title
                </div>
                <div className="text-sm">{generatedPlan.title}</div>
              </div>

              <div className="space-y-1">
                <div className="text-sm font-medium text-muted-foreground">
                  Fiscal Year
                </div>
                <div className="text-sm flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  {generatedPlan.fiscalYear}
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-sm font-medium text-muted-foreground">
                  Total Budget
                </div>
                <div className="text-sm">
                  ₱{generatedPlan.totalBudget.toLocaleString()}
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-sm font-medium text-muted-foreground">
                  Status
                </div>
                <Badge variant="secondary">{generatedPlan.status}</Badge>
              </div>

              <div className="space-y-1">
                <div className="text-sm font-medium text-muted-foreground">
                  Start Date
                </div>
                <div className="text-sm">
                  {format(generatedPlan.startDate, "PPP")}
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-sm font-medium text-muted-foreground">
                  End Date
                </div>
                <div className="text-sm">
                  {format(generatedPlan.endDate, "PPP")}
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-4">
              <Button onClick={handleUseGenerated} className="flex-1">
                <FileText className="mr-2 h-4 w-4" />
                Edit This Plan
              </Button>
              <Button
                onClick={() => {
                  setShowPreview(false);
                  setGeneratedPlan(null);
                  setPrompt("");
                }}
                variant="outline"
              >
                Generate Again
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Manual Form */}
      {(!showPreview || generatedPlan) && (
        <Card>
          <CardHeader>
            <CardTitle>Plan Details</CardTitle>
            <CardDescription>
              {generatedPlan
                ? "Review and edit the generated plan details"
                : "Fill in the plan details manually"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6"
              >
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Plan Title *</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., FY 2025 Gender and Development Plan"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        A descriptive title for your GAD plan
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="fiscalYear"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Fiscal Year *</FormLabel>
                        <FormControl>
                          <Input placeholder="2025" {...field} />
                        </FormControl>
                        <FormDescription>The fiscal year</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="budgetSourceId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Budget Source *</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select budget source" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="1">General Fund</SelectItem>
                            <SelectItem value="2">
                              Special Project Fund
                            </SelectItem>
                            <SelectItem value="3">GAD Budget</SelectItem>
                            <SelectItem value="4">External Grant</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormDescription>Source of funding</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="totalBudget"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Total Budget (₱) *</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="1000000"
                          {...field}
                          onChange={(e) =>
                            field.onChange(parseFloat(e.target.value))
                          }
                        />
                      </FormControl>
                      <FormDescription>
                        Total allocated budget for this plan
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="startDate"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Start Date *</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant={"outline"}
                                className={cn(
                                  "w-full pl-3 text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? (
                                  format(field.value, "PPP")
                                ) : (
                                  <span>Pick start date</span>
                                )}
                                <Calendar className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <CalendarComponent
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                        <FormDescription>Plan start date</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="endDate"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>End Date *</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant={"outline"}
                                className={cn(
                                  "w-full pl-3 text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? (
                                  format(field.value, "PPP")
                                ) : (
                                  <span>Pick end date</span>
                                )}
                                <Calendar className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <CalendarComponent
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                        <FormDescription>Plan end date</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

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
                          <SelectItem value="draft">Draft</SelectItem>
                          <SelectItem value="submitted">Submitted</SelectItem>
                          <SelectItem value="approved">Approved</SelectItem>
                          <SelectItem value="rejected">Rejected</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormDescription>Current plan status</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end gap-2 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate("/gad/plans")}
                    disabled={isSubmitting}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creating Plan...
                      </>
                    ) : (
                      "Create GAD Plan"
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default GeneratePlan;

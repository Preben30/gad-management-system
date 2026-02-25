import { useState, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import axios from "axios";
import {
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
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon, Download, Eye, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import {
  downloadReportFile,
  generateActivityImplementationReport,
  generateAnnualPlanReport,
  generateAccomplishmentReport,
  generateBudgetUtilizationReport,
  generateQuarterlyProgressReport,
} from "../api";
import { ReportType, PlanStatus } from "../types";
import type { ReportData } from "../types";

const generateReportSchema = z.object({
  reportType: z.enum([
    "annual_plan",
    "accomplishment",
    "budget_utilization",
    "quarterly_progress",
    "activity_implementation",
  ]),
  year: z.number().min(2000, "Invalid year"),
  quarter: z.number().min(1).max(4).optional(), // For quarterly_progress
  gadPlanIds: z.array(z.number()).optional(),
  activityIds: z.array(z.number()).optional(), // For activity_implementation
  focusType: z.array(z.string()).optional(), // For activity_implementation
  planStatus: z
    .array(z.enum(["Draft", "ForApproval", "Approved", "ReturnForImprovement"]))
    .optional(), // For annual_plan, budget_utilization, quarterly_progress
  activityStatus: z
    .array(z.enum(["Completed", "Pending", "Rejected", "Canceled"]))
    .optional(), // For activity_implementation
  format: z.enum(["excel", "pdf", "word"]),
  dateRange: z.object({
    from: z.date(),
    to: z.date(),
  }),
  includeActivities: z.boolean().default(true),
  includeBudgetDetails: z.boolean().default(true),
  includeProgressIndicators: z.boolean().default(true),
  includeChartsData: z.boolean().default(false),
});

type GenerateReportFormValues = z.infer<typeof generateReportSchema>;

interface GenerateReportDialogProps {
  templateId: string | null;
  onSuccess?: () => void;
}

interface GADPlan {
  id: number;
  title: string;
  year: number;
  status: string;
}

export function GenerateReportDialog({
  templateId,
  onSuccess,
}: GenerateReportDialogProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [previewData, setPreviewData] = useState<ReportData | null>(null);
  // const [gadPlans, setGadPlans] = useState<GADPlan[]>([]);
  // const [isLoadingPlans, setIsLoadingPlans] = useState(true);

  const currentYear = new Date().getFullYear();

  // Determine report type based on templateId
  const reportType: ReportType =
    templateId === "annual-gpb"
      ? "annual_plan"
      : templateId === "accomplishment"
      ? "accomplishment"
      : templateId === "budget-utilization"
      ? "budget_utilization"
      : templateId === "quarterly-progress"
      ? "quarterly_progress"
      : templateId === "activity-implementation"
      ? "activity_implementation"
      : "annual_plan";

  const form = useForm<GenerateReportFormValues>({
    resolver: zodResolver(generateReportSchema),
    defaultValues: {
      reportType,
      year: currentYear,
      quarter: 1,
      gadPlanIds: [],
      activityIds: [],
      focusType: [],
      planStatus: ["Approved"],
      activityStatus: ["Completed", "Pending"],
      format: "excel",
      dateRange: {
        from: new Date(currentYear, 0, 1),
        to: new Date(currentYear, 11, 31),
      },
      includeActivities: true,
      includeBudgetDetails: true,
      includeProgressIndicators: true,
      includeChartsData: false,
    },
  });

  // Fetch GAD Plans (for future filtering feature)
  useEffect(() => {
    const fetchGadPlans = async () => {
      try {
        // setIsLoadingPlans(true);
        const response = await axios.get<{ data: GADPlan[] }>(
          `${import.meta.env.VITE_PUBLIC_API_URL}/api/gad-plan-review/all`,
          { withCredentials: true }
        );
        // setGadPlans(response.data.data || []);
        console.log("Available GAD plans:", response.data.data?.length);
      } catch (error) {
        console.error("Error fetching GAD plans:", error);
      } finally {
        // setIsLoadingPlans(false);
      }
    };

    fetchGadPlans();
  }, []);

  const templateNames: Record<string, string> = {
    "annual-gpb": "Annual GAD Plan and Budget (GPB)",
    accomplishment: "GAD Accomplishment Report",
    "budget-utilization": "Budget Utilization Report",
    "quarterly-progress": "Quarterly Progress Report",
    "activity-implementation": "Activity Implementation Report",
    "pcw-format": "PCW-Required Format",
  };

  const onSubmit = async (data: GenerateReportFormValues) => {
    setIsGenerating(true);
    setGenerationProgress(0);

    try {
      // Simulate generation progress
      const progressInterval = setInterval(() => {
        setGenerationProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + 10;
        });
      }, 200);

      // Format dates to ISO string with time
      const startDate = data.dateRange.from.toISOString();
      const endDate = data.dateRange.to.toISOString();

      // Map FocusType values from frontend to backend format
      const mapFocusTypeToBackend = (focusType: string): string => {
        const mapping: Record<string, string> = {
          ClientFocusedOutput: "Client_Focused", // ✅ Fixed: underscore format
          OrganizationFocusedOutput: "Organization_Focused", // ✅ Fixed: underscore format
        };
        return mapping[focusType] || focusType;
      };

      // Prepare request based on report type
      let requestData: any = {};

      if (data.reportType === "activity_implementation") {
        // Activity Implementation specific fields
        // Start with minimal required fields
        requestData = {
          year: data.year,
          startDate,
          endDate,
        };

        // Add optional fields only if they have actual values
        if (data.quarter && data.quarter > 0) {
          requestData.quarter = data.quarter;
        }

        if (data.gadPlanIds?.length) {
          requestData.gadPlanIds = data.gadPlanIds;
        }
        if (data.activityIds?.length) {
          requestData.activityIds = data.activityIds;
        }
        if (data.focusType?.length) {
          // Map focus type values to backend format (Client_Focused, Organization_Focused)
          requestData.focusType = data.focusType.map(mapFocusTypeToBackend);
        }

        // ✅ FIXED: Backend now accepts ActivityStatus correctly for activity implementation
        if (data.activityStatus?.length) {
          requestData.status = data.activityStatus; // Activity status: Completed, Pending, etc.
        }

        // ✅ NEW: Support for GAD Plan Status filtering
        if (data.planStatus?.length) {
          requestData.gadPlanStatus = data.planStatus; // GAD Plan status: Draft, Approved, etc.
        }

        // ⭐ CRITICAL: Always add include flags for activity implementation
        // These flags control what data the backend includes in the export
        requestData.includeActivities = data.includeActivities ?? true; // ✅ Default to true
        requestData.includeBudgetDetails = data.includeBudgetDetails ?? true;
        requestData.includeProgressIndicators =
          data.includeProgressIndicators ?? true;
        requestData.includeChartsData = data.includeChartsData ?? false;

        console.log("✅ Include flags set:", {
          includeActivities: requestData.includeActivities,
          includeBudgetDetails: requestData.includeBudgetDetails,
          includeProgressIndicators: requestData.includeProgressIndicators,
          includeChartsData: requestData.includeChartsData,
        });
      } else {
        // Other reports (annual_plan, accomplishment, budget_utilization, quarterly_progress)
        requestData = {
          year: data.year,
          startDate,
          endDate,
          includeActivities: data.includeActivities,
          includeBudgetDetails: data.includeBudgetDetails,
          includeProgressIndicators: data.includeProgressIndicators,
          includeChartsData: data.includeChartsData,
          gadPlanIds: data.gadPlanIds,
        };

        if (
          data.reportType === "annual_plan" ||
          data.reportType === "budget_utilization" ||
          data.reportType === "quarterly_progress"
        ) {
          requestData.status = data.planStatus;
        }

        if (data.reportType === "quarterly_progress") {
          requestData.quarter = data.quarter;
        }
      }

      const reportTypeNames: Record<string, string> = {
        annual_plan: "Annual_GAD_Plan_Report",
        accomplishment: "GAD_Accomplishment_Report",
        budget_utilization: "Budget_Utilization_Report",
        quarterly_progress: `Quarterly_Progress_Report_Q${data.quarter}`,
        activity_implementation: "Activity_Implementation_Report",
      };

      const reportTypeName = reportTypeNames[data.reportType];
      // Use simple date format for filename (YYYY-MM-DD)
      const startDateStr = data.dateRange.from.toISOString().split("T")[0];
      const endDateStr = data.dateRange.to.toISOString().split("T")[0];
      const filename = `${reportTypeName}_${startDateStr}_to_${endDateStr}`;

      // ⭐ CRITICAL: Log request data for debugging activity implementation
      console.log("🔍 REPORT GENERATION DEBUG INFO:");
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      console.log("📋 Report Type:", data.reportType);
      console.log("📡 Endpoint:", `${data.reportType}/download`);
      console.log("📁 Filename:", filename);
      console.log("📄 Format:", data.format);
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      console.log("📦 Request Payload:", JSON.stringify(requestData, null, 2));
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      console.log("⚙️ Form Values:");
      console.log("  - includeActivities:", data.includeActivities);
      console.log("  - includeBudgetDetails:", data.includeBudgetDetails);
      console.log(
        "  - includeProgressIndicators:",
        data.includeProgressIndicators
      );
      console.log("  - includeChartsData:", data.includeChartsData);
      console.log("  - activityStatus:", data.activityStatus);
      console.log("  - planStatus:", data.planStatus);
      console.log("  - focusType:", data.focusType);
      console.log("  - quarter:", data.quarter);
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

      // ⚠️ IMPORTANT: Verify includeActivities is in the request
      if (!requestData.includeActivities) {
        console.warn("⚠️ WARNING: includeActivities is NOT in requestData!");
        console.warn("This may cause the backend to return empty activities!");
      } else {
        console.log(
          "✅ includeActivities is present:",
          requestData.includeActivities
        );
      }

      // Download the report file directly from backend
      await downloadReportFile(
        data.reportType,
        requestData,
        filename,
        data.format
      );

      clearInterval(progressInterval);
      setGenerationProgress(100);

      // Show success message
      toast.success("Report downloaded successfully!", {
        description: `${reportTypeName.replace(/_/g, " ")} has been downloaded`,
      });

      form.reset();
      onSuccess?.();
    } catch (error: any) {
      console.error("Error generating report:", error);

      // Extract detailed error information
      let errorMessage = "Failed to generate report.";
      let errorDetails = "";

      if (error?.response) {
        // Backend returned an error response
        const status = error.response.status;
        const data = error.response.data;

        if (data?.message) {
          errorMessage = data.message;
        } else if (data?.error) {
          errorMessage = data.error;
        } else if (status === 404) {
          errorMessage =
            "Report endpoint not found. Please check if the backend API is running.";
        } else if (status === 500) {
          errorMessage = "Internal server error. Please check backend logs.";
        } else if (status === 400) {
          errorMessage =
            "Invalid request data. Please check your filter selections.";
        } else {
          errorMessage = `Server error (${status})`;
        }

        // Add detailed error info
        if (data?.details) {
          errorDetails =
            typeof data.details === "string"
              ? data.details
              : JSON.stringify(data.details);
        }
      } else if (error?.request) {
        // Request was made but no response received
        errorMessage =
          "No response from server. Please check if the backend is running.";
        errorDetails = `Endpoint: ${error.config?.url || "unknown"}`;
      } else {
        // Something else happened
        errorMessage = error.message || "An unexpected error occurred.";
      }

      toast.error("Report Generation Failed", {
        description: errorDetails
          ? `${errorMessage}\n${errorDetails}`
          : errorMessage,
      });
    } finally {
      setIsGenerating(false);
      setGenerationProgress(0);
    }
  };

  // Preview report handler - generates JSON data for preview
  const handlePreview = async () => {
    const data = form.getValues();

    setIsPreviewing(true);
    try {
      // Format dates
      const startDate = data.dateRange.from.toISOString();
      const endDate = data.dateRange.to.toISOString();

      // Map FocusType
      const mapFocusTypeToBackend = (focusType: string): string => {
        const mapping: Record<string, string> = {
          ClientFocusedOutput: "Client_Focused",
          OrganizationFocusedOutput: "Organization_Focused",
        };
        return mapping[focusType] || focusType;
      };

      // Prepare request
      let requestData: any = {
        year: data.year,
        startDate,
        endDate,
        includeActivities: data.includeActivities,
        includeBudgetDetails: data.includeBudgetDetails,
        includeProgressIndicators: data.includeProgressIndicators,
        includeChartsData: data.includeChartsData,
      };

      if (data.reportType === "activity_implementation") {
        if (data.quarter && data.quarter > 0)
          requestData.quarter = data.quarter;
        if (data.gadPlanIds?.length) requestData.gadPlanIds = data.gadPlanIds;
        if (data.activityIds?.length)
          requestData.activityIds = data.activityIds;
        if (data.focusType?.length) {
          requestData.focusType = data.focusType.map(mapFocusTypeToBackend);
        }
        if (data.activityStatus?.length)
          requestData.status = data.activityStatus;
        if (data.planStatus?.length)
          requestData.gadPlanStatus = data.planStatus;
      } else {
        if (data.gadPlanIds?.length) requestData.gadPlanIds = data.gadPlanIds;
        if (data.planStatus?.length) requestData.status = data.planStatus;
        if (data.reportType === "quarterly_progress") {
          requestData.quarter = data.quarter;
        }
      }

      console.log("Previewing report with data:", requestData);

      // Call appropriate API based on report type
      let reportData: ReportData;

      switch (data.reportType) {
        case "activity_implementation":
          reportData = await generateActivityImplementationReport(requestData);
          break;
        case "annual_plan":
          reportData = await generateAnnualPlanReport(requestData);
          break;
        case "accomplishment":
          reportData = await generateAccomplishmentReport(requestData);
          break;
        case "budget_utilization":
          reportData = await generateBudgetUtilizationReport(requestData);
          break;
        case "quarterly_progress":
          reportData = await generateQuarterlyProgressReport(requestData);
          break;
        default:
          throw new Error("Unknown report type");
      }

      setPreviewData(reportData);
      toast.success("Preview Generated", {
        description: "Report preview loaded successfully",
      });
    } catch (error: any) {
      console.error("Error previewing report:", error);

      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to generate preview";

      toast.error("Preview Failed", {
        description: errorMessage,
      });
    } finally {
      setIsPreviewing(false);
    }
  };

  const formatOptions = [
    { value: "excel", label: "Excel (.xlsx)" },
    { value: "pdf", label: "PDF (.pdf)" },
    { value: "word", label: "Word (.docx)" },
  ];

  return (
    <>
      <DialogHeader>
        <DialogTitle>Generate Report</DialogTitle>
        <DialogDescription>
          {templateId && templateNames[templateId]
            ? templateNames[templateId]
            : "Configure and generate your GAD report"}
        </DialogDescription>
      </DialogHeader>

      <ScrollArea className="max-h-[500px] pr-4">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Report Type */}
            <FormField
              control={form.control}
              name="reportType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Report Type *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select report type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="annual_plan">
                        Annual GAD Plan Report
                      </SelectItem>
                      <SelectItem value="accomplishment">
                        GAD Accomplishment Report
                      </SelectItem>
                      <SelectItem value="budget_utilization">
                        Budget Utilization Report
                      </SelectItem>
                      <SelectItem value="quarterly_progress">
                        Quarterly Progress Report
                      </SelectItem>
                      <SelectItem value="activity_implementation">
                        Activity Implementation Report
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Choose the type of report to generate
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Year Filter */}
            <FormField
              control={form.control}
              name="year"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Year</FormLabel>
                  <Select
                    onValueChange={(value) => field.onChange(parseInt(value))}
                    value={field.value?.toString()}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select year" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {Array.from(
                        { length: 10 },
                        (_, i) => currentYear - i
                      ).map((year) => (
                        <SelectItem key={year} value={year.toString()}>
                          {year}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>Filter by specific year</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Quarter Filter (Only for Quarterly Progress) */}
            {form.watch("reportType") === "quarterly_progress" && (
              <FormField
                control={form.control}
                name="quarter"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quarter *</FormLabel>
                    <Select
                      onValueChange={(value) => field.onChange(parseInt(value))}
                      value={field.value?.toString()}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select quarter" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="1">Q1 (Jan - Mar)</SelectItem>
                        <SelectItem value="2">Q2 (Apr - Jun)</SelectItem>
                        <SelectItem value="3">Q3 (Jul - Sep)</SelectItem>
                        <SelectItem value="4">Q4 (Oct - Dec)</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Select the quarter for the progress report
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {/* Plan Status Filter - For GAD Plan reports AND Activity Implementation (as gadPlanStatus) */}
            {(form.watch("reportType") === "annual_plan" ||
              form.watch("reportType") === "budget_utilization" ||
              form.watch("reportType") === "quarterly_progress" ||
              form.watch("reportType") === "activity_implementation") && (
              <FormField
                control={form.control}
                name="planStatus"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {form.watch("reportType") === "activity_implementation"
                        ? "GAD Plan Status Filter (Optional)"
                        : "Plan Status"}
                    </FormLabel>
                    <FormControl>
                      <div className="space-y-2">
                        {(
                          [
                            "Draft",
                            "ForApproval",
                            "Approved",
                            "ReturnForImprovement",
                          ] as PlanStatus[]
                        ).map((status) => (
                          <div
                            key={status}
                            className="flex items-center space-x-2"
                          >
                            <Checkbox
                              checked={(
                                field.value as PlanStatus[] | undefined
                              )?.includes(status)}
                              onCheckedChange={(checked) => {
                                const current =
                                  (field.value as PlanStatus[]) || [];
                                if (checked) {
                                  field.onChange([...current, status]);
                                } else {
                                  field.onChange(
                                    current.filter(
                                      (s: PlanStatus) => s !== status
                                    )
                                  );
                                }
                              }}
                            />
                            <label className="text-sm font-normal cursor-pointer">
                              {status.replace(/([A-Z])/g, " $1").trim()}
                            </label>
                          </div>
                        ))}
                      </div>
                    </FormControl>
                    <FormDescription>
                      {form.watch("reportType") === "activity_implementation"
                        ? "Filter activities by their GAD Plan's approval status"
                        : "Filter by plan status (optional)"}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {/* Activity Status Filter - Now working! Backend accepts ActivityStatus */}
            {form.watch("reportType") === "activity_implementation" && (
              <FormField
                control={form.control}
                name="activityStatus"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Activity Status</FormLabel>
                    <FormControl>
                      <div className="space-y-2">
                        {["Completed", "Pending", "Rejected", "Canceled"].map(
                          (status) => (
                            <div
                              key={status}
                              className="flex items-center space-x-2"
                            >
                              <Checkbox
                                checked={field.value?.includes(status as any)}
                                onCheckedChange={(checked) => {
                                  const current = field.value || [];
                                  if (checked) {
                                    field.onChange([...current, status]);
                                  } else {
                                    field.onChange(
                                      current.filter((s) => s !== status)
                                    );
                                  }
                                }}
                              />
                              <label className="text-sm font-normal cursor-pointer">
                                {status}
                              </label>
                            </div>
                          )
                        )}
                      </div>
                    </FormControl>
                    <FormDescription>
                      Filter by activity implementation status
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {/* Focus Type Filter (Only for Activity Implementation) */}
            {form.watch("reportType") === "activity_implementation" && (
              <FormField
                control={form.control}
                name="focusType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Focus Type</FormLabel>
                    <FormControl>
                      <div className="space-y-2">
                        {[
                          "ClientFocusedOutput",
                          "OrganizationFocusedOutput",
                        ].map((focus) => (
                          <div
                            key={focus}
                            className="flex items-center space-x-2"
                          >
                            <Checkbox
                              checked={field.value?.includes(focus)}
                              onCheckedChange={(checked) => {
                                const current = field.value || [];
                                if (checked) {
                                  field.onChange([...current, focus]);
                                } else {
                                  field.onChange(
                                    current.filter((f) => f !== focus)
                                  );
                                }
                              }}
                            />
                            <label className="text-sm font-normal cursor-pointer">
                              {focus.replace(/([A-Z])/g, " $1").trim()}
                            </label>
                          </div>
                        ))}
                      </div>
                    </FormControl>
                    <FormDescription>
                      Filter by focus type (optional)
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {/* Date Range */}
            <FormField
              control={form.control}
              name="dateRange"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Report Period *</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value?.from ? (
                            field.value.to ? (
                              <>
                                {format(field.value.from, "LLL dd, y")} -{" "}
                                {format(field.value.to, "LLL dd, y")}
                              </>
                            ) : (
                              format(field.value.from, "LLL dd, y")
                            )
                          ) : (
                            <span>Pick a date range</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="range"
                        selected={{
                          from: field.value?.from,
                          to: field.value?.to,
                        }}
                        onSelect={(range) => {
                          if (range?.from && range?.to) {
                            field.onChange({ from: range.from, to: range.to });
                          }
                        }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormDescription>
                    Select the time period for the report
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Output Format */}
            <FormField
              control={form.control}
              name="format"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Output Format *</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select format" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {formatOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Choose the file format for your report
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Separator />

            {/* Report Options */}
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-medium mb-3">Report Content</h4>
                <div className="space-y-3">
                  <FormField
                    control={form.control}
                    name="includeActivities"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel className="text-sm font-normal">
                            Include Activities
                          </FormLabel>
                          <FormDescription className="text-xs">
                            <strong>REQUIRED:</strong> Include detailed
                            13-column activity table in exported file (Gender
                            Issue, Cause, GAD Activity, Output Performance,
                            Budget, Actual Cost, etc.).
                          </FormDescription>
                        </div>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="includeBudgetDetails"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel className="text-sm font-normal">
                            Include Budget Details
                          </FormLabel>
                          <FormDescription className="text-xs">
                            Budget allocation and utilization data
                          </FormDescription>
                        </div>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="includeProgressIndicators"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel className="text-sm font-normal">
                            Include Progress Indicators
                          </FormLabel>
                          <FormDescription className="text-xs">
                            Performance metrics and completion status
                          </FormDescription>
                        </div>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="includeChartsData"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel className="text-sm font-normal">
                            Include Charts & Graphs
                          </FormLabel>
                          <FormDescription className="text-xs">
                            Add visual charts (pie charts, bar graphs) showing
                            budget breakdown, status distribution, and
                            implementation progress
                          </FormDescription>
                        </div>
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </div>

            {/* Generation Progress */}
            {isGenerating && (
              <div className="space-y-2 p-4 bg-secondary/50 rounded-lg">
                <div className="flex items-center justify-between text-sm">
                  <span>Generating report...</span>
                  <span className="font-medium">{generationProgress}%</span>
                </div>
                <div className="w-full bg-secondary rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${generationProgress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Preview Section */}
            {previewData && (
              <div className="space-y-4 mt-6 p-4 border rounded-lg bg-muted/50">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold">Report Preview</h3>
                    <p className="text-xs text-muted-foreground">
                      Data preview only. Full charts will appear in exported
                      Excel/PDF/Word files.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setPreviewData(null)}
                  >
                    Close Preview
                  </Button>
                </div>

                <Separator />

                <div className="space-y-2 text-sm">
                  {/* Report Title and Metadata */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="font-medium">Report:</span>{" "}
                      <span>{(previewData as any).title || "GAD Report"}</span>
                    </div>
                    <div>
                      <span className="font-medium">Year:</span>{" "}
                      <span>
                        {(previewData as any).year || new Date().getFullYear()}
                      </span>
                    </div>
                  </div>

                  {/* Budget Display - New from API */}
                  {((previewData as any).totalGAA ||
                    (previewData as any).totalGADFund) && (
                    <div className="mt-3 p-3 bg-background rounded border">
                      <h4 className="font-medium mb-2">Budget Information</h4>
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        {(previewData as any).totalGAA && (
                          <div className="p-2 bg-yellow-50 dark:bg-yellow-950 rounded border border-yellow-200 dark:border-yellow-800">
                            <div className="text-muted-foreground">
                              Total GAA
                            </div>
                            <div className="text-lg font-semibold">
                              ₱{(previewData as any).totalGAA.toLocaleString()}
                            </div>
                          </div>
                        )}
                        {(previewData as any).totalGADFund && (
                          <div className="p-2 bg-green-50 dark:bg-green-950 rounded border border-green-200 dark:border-green-800">
                            <div className="text-muted-foreground">
                              Total GAD Fund (5%)
                            </div>
                            <div className="text-lg font-semibold text-green-700 dark:text-green-400">
                              ₱
                              {(
                                previewData as any
                              ).totalGADFund.toLocaleString()}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Summary Metrics */}
                  {previewData.summary && (
                    <div className="mt-4 p-3 bg-background rounded border">
                      <h4 className="font-medium mb-2">Summary</h4>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        {Object.entries(previewData.summary).map(
                          ([key, value]) => (
                            <div key={key} className="flex justify-between">
                              <span className="text-muted-foreground capitalize">
                                {key.replace(/([A-Z])/g, " $1").trim()}:
                              </span>
                              <span className="font-medium">
                                {typeof value === "number" &&
                                key.toLowerCase().includes("budget")
                                  ? `₱${value.toLocaleString()}`
                                  : typeof value === "number" &&
                                    key.toLowerCase().includes("rate")
                                  ? `${value}%`
                                  : value?.toString() || "N/A"}
                              </span>
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  )}

                  {(previewData as any).chartsData && (
                    <div className="mt-4 p-3 bg-background rounded border">
                      <h4 className="font-medium mb-2">Charts Data Preview</h4>
                      <div className="space-y-3 text-xs">
                        {/* Status Breakdown - can be object or array */}
                        {(previewData as any).chartsData.statusBreakdown && (
                          <div>
                            <div className="font-medium mb-1">
                              Status Distribution:
                            </div>
                            <div className="space-y-1">
                              {(() => {
                                const statusData = (previewData as any)
                                  .chartsData.statusBreakdown;
                                const isArray = Array.isArray(statusData);
                                const entries: Array<[string, number]> = isArray
                                  ? statusData.map((item: any) => [
                                      item.status,
                                      item.count,
                                    ])
                                  : Object.entries(statusData).map(([k, v]) => [
                                      k,
                                      v as number,
                                    ]);
                                const values = isArray
                                  ? statusData.map(
                                      (item: any) => item.count as number
                                    )
                                  : (Object.values(statusData) as number[]);
                                const max = Math.max(...values);

                                return entries.map(([status, count]) => (
                                  <div
                                    key={status}
                                    className="flex items-center gap-2"
                                  >
                                    <div className="flex-1 bg-muted rounded-full h-2 overflow-hidden">
                                      <div
                                        className="h-full bg-primary"
                                        style={{
                                          width: `${
                                            ((count as number) / max) * 100
                                          }%`,
                                        }}
                                      />
                                    </div>
                                    <span className="w-24 text-muted-foreground">
                                      {status}
                                    </span>
                                    <span className="w-12 text-right font-medium">
                                      {count as number}
                                    </span>
                                  </div>
                                ));
                              })()}
                            </div>
                          </div>
                        )}

                        {/* Budget Breakdown - array format */}
                        {(previewData as any).chartsData.budgetBreakdown &&
                          Array.isArray(
                            (previewData as any).chartsData.budgetBreakdown
                          ) && (
                            <div>
                              <div className="font-medium mb-1">
                                Budget Distribution:
                              </div>
                              <div className="space-y-1">
                                {(() => {
                                  const data = (previewData as any).chartsData
                                    .budgetBreakdown;
                                  const max = Math.max(
                                    ...data.map((item: any) => item.budget)
                                  );

                                  return data.map((item: any) => (
                                    <div
                                      key={item.focusType}
                                      className="flex items-center gap-2"
                                    >
                                      <div className="flex-1 bg-muted rounded-full h-2 overflow-hidden">
                                        <div
                                          className="h-full bg-green-500"
                                          style={{
                                            width: `${
                                              (item.budget / max) * 100
                                            }%`,
                                          }}
                                        />
                                      </div>
                                      <span className="w-32 text-muted-foreground">
                                        {item.focusType.replace("_", " ")}
                                      </span>
                                      <span className="w-24 text-right font-medium">
                                        ₱{item.budget.toLocaleString()}
                                      </span>
                                      <span className="w-12 text-right text-muted-foreground">
                                        {item.percentage}%
                                      </span>
                                    </div>
                                  ));
                                })()}
                              </div>
                            </div>
                          )}

                        {/* Implementation Progress - array format */}
                        {(previewData as any).chartsData
                          .implementationProgress &&
                          Array.isArray(
                            (previewData as any).chartsData
                              .implementationProgress
                          ) && (
                            <div>
                              <div className="font-medium mb-1">
                                Implementation Progress:
                              </div>
                              <div className="space-y-1">
                                {(
                                  previewData as any
                                ).chartsData.implementationProgress.map(
                                  (item: any, index: number) => (
                                    <div
                                      key={index}
                                      className="flex items-center gap-2"
                                    >
                                      <div className="flex-1">
                                        <div className="flex justify-between text-xs mb-1">
                                          <span className="text-muted-foreground">
                                            {item.period}
                                          </span>
                                          <span className="font-medium">
                                            {item.completed || 0} /{" "}
                                            {item.total || 0}
                                          </span>
                                        </div>
                                        <div className="bg-muted rounded-full h-2 overflow-hidden">
                                          <div
                                            className="h-full bg-blue-500"
                                            style={{
                                              width: `${
                                                item.total
                                                  ? (item.completed /
                                                      item.total) *
                                                    100
                                                  : 0
                                              }%`,
                                            }}
                                          />
                                        </div>
                                      </div>
                                    </div>
                                  )
                                )}
                              </div>
                            </div>
                          )}

                        {!(
                          (previewData as any).chartsData.statusBreakdown ||
                          (previewData as any).chartsData.budgetBreakdown ||
                          (previewData as any).chartsData.implementationProgress
                        ) && (
                          <div className="text-muted-foreground text-center py-2">
                            No chart data available. Enable "Include Charts &
                            Graphs" to see visualizations in exported files.
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {(previewData as any).activities &&
                    (previewData as any).activities.length > 0 && (
                      <div className="mt-4">
                        <h4 className="font-medium mb-2">
                          Activities ({(previewData as any).activities.length})
                        </h4>
                        <p className="text-xs text-muted-foreground mb-2">
                          Sample activities preview. Full 13-column table will
                          be in exported file.
                        </p>
                        <div className="max-h-60 overflow-y-auto space-y-2">
                          {(previewData as any).activities
                            .slice(0, 5)
                            .map((activity: any, index: number) => (
                              <div
                                key={activity.id || index}
                                className="p-3 bg-background rounded border text-xs space-y-1"
                              >
                                <div className="font-medium text-sm">
                                  {activity.activity ||
                                    activity.title ||
                                    "Untitled Activity"}
                                </div>
                                <div className="grid grid-cols-2 gap-2 text-xs">
                                  {activity.gadIssueOrMandates && (
                                    <div>
                                      <span className="text-muted-foreground">
                                        Issue:
                                      </span>{" "}
                                      {activity.gadIssueOrMandates}
                                    </div>
                                  )}
                                  {activity.status && (
                                    <div>
                                      <span className="text-muted-foreground">
                                        Status:
                                      </span>{" "}
                                      <span
                                        className={`font-medium ${
                                          activity.status === "Completed"
                                            ? "text-green-600"
                                            : activity.status === "Pending"
                                            ? "text-yellow-600"
                                            : activity.status === "Rejected"
                                            ? "text-red-600"
                                            : ""
                                        }`}
                                      >
                                        {activity.status}
                                      </span>
                                    </div>
                                  )}
                                  {activity.budget && (
                                    <div>
                                      <span className="text-muted-foreground">
                                        Budget:
                                      </span>{" "}
                                      ₱{activity.budget.toLocaleString()}
                                    </div>
                                  )}
                                  {activity.actualCost && (
                                    <div>
                                      <span className="text-muted-foreground">
                                        Actual Cost:
                                      </span>{" "}
                                      ₱{activity.actualCost.toLocaleString()}
                                    </div>
                                  )}
                                  {activity.budgetSource && (
                                    <div>
                                      <span className="text-muted-foreground">
                                        Source:
                                      </span>{" "}
                                      {activity.budgetSource}
                                    </div>
                                  )}
                                  {activity.responsibleOfficeUnits && (
                                    <div>
                                      <span className="text-muted-foreground">
                                        Office:
                                      </span>{" "}
                                      {activity.responsibleOfficeUnits}
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          {(previewData as any).activities.length > 5 && (
                            <div className="text-xs text-muted-foreground text-center py-2">
                              ... and{" "}
                              {(previewData as any).activities.length - 5} more
                              activities
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                </div>
              </div>
            )}

            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onSuccess?.()}
                disabled={isGenerating}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={isGenerating || isPreviewing}
                className="gap-2"
                onClick={handlePreview}
              >
                {isPreviewing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading...
                  </>
                ) : (
                  <>
                    <Eye className="h-4 w-4" />
                    Preview
                  </>
                )}
              </Button>
              <Button type="submit" disabled={isGenerating} className="gap-2">
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" />
                    Generate Report
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </ScrollArea>
    </>
  );
}

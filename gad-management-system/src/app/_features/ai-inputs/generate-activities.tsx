import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, Loader2, Plus, Trash2, Edit, Save, X } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

interface GeneratedActivity {
  id: string;
  activity: string;
  gadIssueOrMandates: string;
  objective: string;
  indicator_target: string;
  budget: number;
  focusType: "Client_Focused" | "Organization_Focused";
  relevantLguProgramOrProject?: string;
  selected: boolean;
  isEditing?: boolean;
}

interface GadPlan {
  id: number;
  title: string;
  description: string;
  year: number;
  status: string;
}

interface OfficeUnit {
  id: number;
  name: string;
}

interface Agency {
  id: number;
  name: string;
}

const GenerateActivities = () => {
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState("");
  const [selectedPlanId, setSelectedPlanId] = useState("");
  const [numberOfActivities, setNumberOfActivities] = useState("5");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [generatedActivities, setGeneratedActivities] = useState<
    GeneratedActivity[]
  >([]);
  const [gadPlans, setGadPlans] = useState<GadPlan[]>([]);
  const [isLoadingPlans, setIsLoadingPlans] = useState(true);
  const [officeUnits, setOfficeUnits] = useState<OfficeUnit[]>([]);
  const [agencies, setAgencies] = useState<Agency[]>([]);

  // Fetch GAD plans, office units, and agencies
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch GAD plans
        const plansResponse = await axios.get(
          `${import.meta.env.VITE_PUBLIC_API_URL}/api/gad-plans`,
          { withCredentials: true }
        );
        setGadPlans(plansResponse.data.data || []);

        // Fetch office units
        try {
          const officesResponse = await axios.get(
            `${import.meta.env.VITE_PUBLIC_API_URL}/api/office-units`,
            { withCredentials: true }
          );
          setOfficeUnits(officesResponse.data.data || []);
        } catch (error) {
          console.error("Error fetching office units:", error);
          // If API doesn't exist, use default value
          setOfficeUnits([{ id: 1, name: "Default Office Unit" }]);
        }

        // Fetch agencies
        try {
          const agenciesResponse = await axios.get(
            `${import.meta.env.VITE_PUBLIC_API_URL}/api/agencies`,
            { withCredentials: true }
          );
          setAgencies(agenciesResponse.data.data || []);
        } catch (error) {
          console.error("Error fetching agencies:", error);
          // If API doesn't exist, use default value
          setAgencies([{ id: 1, name: "Default Agency" }]);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        toast.error("Failed to load required data");
      } finally {
        setIsLoadingPlans(false);
      }
    };

    fetchData();
  }, []);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error("Please enter a prompt describing the activities you need");
      return;
    }

    if (!selectedPlanId) {
      toast.error("Please select a GAD plan");
      return;
    }

    setIsGenerating(true);
    try {
      const count = parseInt(numberOfActivities);
      const { generateMultipleActivitiesV2 } = await import(
        "../gad/activities/api"
      );

      // Use V2 prompt-based API to generate multiple activities at once
      const aiActivities = await generateMultipleActivitiesV2({
        gadPlanId: Number(selectedPlanId),
        numberOfItems: count,
        prompt,
      });

      // Transform AI activities with selection state
      const transformedActivities: GeneratedActivity[] = aiActivities.map(
        (ai, index) => ({
          id: `ai-${Date.now()}-${index}`,
          selected: true,
          activity: ai.activity,
          gadIssueOrMandates: ai.gadIssueOrMandates,
          objective: ai.objective,
          indicator_target: ai.indicator_target,
          budget: ai.budget,
          focusType: ai.focusType,
          relevantLguProgramOrProject: ai.relevantLguProgramOrProject,
        })
      );

      setGeneratedActivities(transformedActivities);
      toast.success(
        `Generated ${count} ${
          count === 1 ? "activity" : "activities"
        } successfully!`
      );
    } catch (error: any) {
      console.error("Failed to generate activities:", error);
      toast.error(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to generate activities. Please try again."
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

  const handleRemoveActivity = (id: string) => {
    setGeneratedActivities((prev) => prev.filter((act) => act.id !== id));
  };

  const toggleEditActivity = (id: string) => {
    setGeneratedActivities((prev) =>
      prev.map((act) =>
        act.id === id ? { ...act, isEditing: !act.isEditing } : act
      )
    );
  };

  const updateActivity = (
    id: string,
    field: keyof GeneratedActivity,
    value: any
  ) => {
    setGeneratedActivities((prev) =>
      prev.map((act) => (act.id === id ? { ...act, [field]: value } : act))
    );
  };

  const handleSaveActivity = (id: string) => {
    const activity = generatedActivities.find((act) => act.id === id);
    if (!activity) return;

    // Validate required fields
    if (!activity.activity.trim()) {
      toast.error("Activity name is required");
      return;
    }
    if (!activity.objective.trim()) {
      toast.error("Objective is required");
      return;
    }
    if (!activity.budget || activity.budget <= 0) {
      toast.error("Budget must be greater than 0");
      return;
    }

    // Toggle off editing mode
    toggleEditActivity(id);
    toast.success("Activity updated successfully");
  };

  const handleSaveAll = async () => {
    const selectedActivities = generatedActivities.filter(
      (act) => act.selected
    );

    if (selectedActivities.length === 0) {
      toast.error("Please select at least one activity to save");
      return;
    }

    // Get random office unit and agency, or use first available
    const getRandomOfficeUnit = () => {
      if (officeUnits.length === 0) return 1; // Default ID
      const randomIndex = Math.floor(Math.random() * officeUnits.length);
      return officeUnits[randomIndex].id;
    };

    const getRandomAgency = () => {
      if (agencies.length === 0) return 1; // Default ID
      const randomIndex = Math.floor(Math.random() * agencies.length);
      return agencies[randomIndex].id;
    };

    setIsSaving(true);
    try {
      const { createGadActivity } = await import("../gad/activities/api");

      // Save each selected activity with random office unit and agency
      const savePromises = selectedActivities.map((activity) => {
        const officeId = getRandomOfficeUnit();
        const agencyId = getRandomAgency();

        const payload: any = {
          gadPlanId: Number(selectedPlanId),
          activity: String(activity.activity || ""),
          gadIssueOrMandates: String(activity.gadIssueOrMandates || ""),
          objective: String(activity.objective || ""),
          indicatorTarget: String(activity.indicator_target || ""),
          budget: Number(activity.budget) || 0,
          focusType: activity.focusType || "Client_Focused",
          status: "Pending" as const,
          responsibleOfficeUnitIds: [officeId],
          relevantAgencyIds: [agencyId],
        };

        if (activity.relevantLguProgramOrProject) {
          payload.relevantLguProgramOrProject = String(
            activity.relevantLguProgramOrProject
          );
        }

        console.log("Saving activity with payload:", payload);
        console.log("Office ID:", officeId, "Agency ID:", agencyId);
        console.log("Office Units available:", officeUnits);
        console.log("Agencies available:", agencies);

        return createGadActivity(payload);
      });

      await Promise.all(savePromises);

      toast.success(
        `Successfully created ${selectedActivities.length} ${
          selectedActivities.length === 1 ? "activity" : "activities"
        }!`
      );
      navigate(`/gad/plans/${selectedPlanId}/activities`);
    } catch (error: any) {
      console.error("Failed to save activities:", error);
      toast.error(
        error.response?.data?.message ||
          "Failed to save activities. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* AI Generation Section */}
      <Card className="border-purple-200 bg-purple-50/50 dark:border-purple-800 dark:bg-purple-950/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-purple-900 dark:text-purple-100">
            <Sparkles className="h-5 w-5" />
            AI Activities Generation
          </CardTitle>
          <CardDescription className="text-purple-700 dark:text-purple-300">
            Describe the activities you need and let AI generate multiple
            activities at once
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Plan Selection */}
          <div className="space-y-2">
            <Label className="text-purple-900 dark:text-purple-100">
              Select GAD Plan *
            </Label>
            <Select
              value={selectedPlanId}
              onValueChange={setSelectedPlanId}
              disabled={isLoadingPlans}
            >
              <SelectTrigger className="bg-white dark:bg-gray-950">
                <SelectValue
                  placeholder={
                    isLoadingPlans
                      ? "Loading plans..."
                      : "Choose a plan to add activities to"
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {gadPlans.map((plan) => (
                  <SelectItem key={plan.id} value={plan.id.toString()}>
                    {plan.title} ({plan.year})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-purple-600 dark:text-purple-400">
              Activities will be added to this plan
            </p>
          </div>

          {/* Number of Activities */}
          <div className="space-y-2">
            <Label className="text-purple-900 dark:text-purple-100">
              Number of Activities
            </Label>
            <Select
              value={numberOfActivities}
              onValueChange={setNumberOfActivities}
            >
              <SelectTrigger className="bg-white dark:bg-gray-950">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1 Activity</SelectItem>
                <SelectItem value="2">2 Activities</SelectItem>
                <SelectItem value="3">3 Activities</SelectItem>
                <SelectItem value="4">4 Activities</SelectItem>
                <SelectItem value="5">5 Activities</SelectItem>
                <SelectItem value="10">10 Activities</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Prompt Field */}
          <div className="space-y-2">
            <Label className="text-purple-900 dark:text-purple-100">
              Describe the Activities You Need *
            </Label>
            <Textarea
              placeholder="Example: Generate activities for women's healthcare empowerment program, focusing on providing free health check-ups and awareness sessions in rural areas. Target is to reach 500 women by end of the year."
              className="min-h-[160px] bg-white dark:bg-gray-950"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={isGenerating}
            />
            <div className="space-y-1">
              <p className="text-xs text-purple-600 dark:text-purple-400 font-medium">
                💡 Tips for effective prompts:
              </p>
              <ul className="text-xs text-purple-600 dark:text-purple-400 space-y-0.5 ml-4 list-disc">
                <li>Describe the GAD issue or mandate you're addressing</li>
                <li>Specify your objectives and target outcomes</li>
                <li>
                  Mention target beneficiaries (e.g., women, LGBTQ+, children)
                </li>
                <li>Include budget range if you have one in mind</li>
                <li>Add timeframe or deadline expectations</li>
              </ul>
            </div>
          </div>

          <Button
            onClick={handleGenerate}
            disabled={isGenerating || !prompt.trim() || !selectedPlanId}
            className="w-full"
            size="lg"
          >
            {isGenerating ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Generating {numberOfActivities} Activities...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-5 w-5" />
                Generate {numberOfActivities} Activities
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Generated Activities List */}
      {generatedActivities.length > 0 && (
        <Card className="border-green-200 bg-green-50/50 dark:border-green-800 dark:bg-green-950/50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-green-900 dark:text-green-100">
                  <Sparkles className="h-5 w-5" />
                  Generated Activities (
                  {generatedActivities.filter((a) => a.selected).length}{" "}
                  selected)
                </CardTitle>
                <CardDescription className="text-green-700 dark:text-green-300">
                  Review the generated activities. Select the ones you want to
                  save and click the button below.
                </CardDescription>
              </div>
              <Button
                onClick={handleSaveAll}
                size="sm"
                disabled={
                  isSaving ||
                  generatedActivities.filter((a) => a.selected).length === 0
                }
              >
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Plus className="mr-2 h-4 w-4" />
                    Save Selected (
                    {generatedActivities.filter((a) => a.selected).length})
                  </>
                )}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {generatedActivities.map((activity) => (
              <div
                key={activity.id}
                className={`rounded-lg border p-4 transition-all ${
                  activity.selected
                    ? "border-green-500 bg-green-50 dark:bg-green-950/30"
                    : "border-gray-200 bg-white dark:bg-gray-950 dark:border-gray-800"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    <input
                      type="checkbox"
                      checked={activity.selected}
                      onChange={() => toggleActivitySelection(activity.id)}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      {activity.isEditing ? (
                        // Edit Mode
                        <div className="space-y-3">
                          <div>
                            <Label className="text-xs font-medium">
                              Activity Name *
                            </Label>
                            <Input
                              value={activity.activity}
                              onChange={(e) =>
                                updateActivity(
                                  activity.id,
                                  "activity",
                                  e.target.value
                                )
                              }
                              className="mt-1"
                              placeholder="Enter activity name"
                            />
                          </div>

                          <div>
                            <Label className="text-xs font-medium">
                              GAD Issue/Mandates *
                            </Label>
                            <Textarea
                              value={activity.gadIssueOrMandates}
                              onChange={(e) =>
                                updateActivity(
                                  activity.id,
                                  "gadIssueOrMandates",
                                  e.target.value
                                )
                              }
                              className="mt-1 min-h-[60px]"
                              placeholder="Enter GAD issue or mandates"
                            />
                          </div>

                          <div>
                            <Label className="text-xs font-medium">
                              Objective *
                            </Label>
                            <Textarea
                              value={activity.objective}
                              onChange={(e) =>
                                updateActivity(
                                  activity.id,
                                  "objective",
                                  e.target.value
                                )
                              }
                              className="mt-1 min-h-[60px]"
                              placeholder="Enter objective"
                            />
                          </div>

                          <div>
                            <Label className="text-xs font-medium">
                              Indicator Target *
                            </Label>
                            <Textarea
                              value={activity.indicator_target}
                              onChange={(e) =>
                                updateActivity(
                                  activity.id,
                                  "indicator_target",
                                  e.target.value
                                )
                              }
                              className="mt-1 min-h-[60px]"
                              placeholder="Enter indicator target"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <Label className="text-xs font-medium">
                                Budget *
                              </Label>
                              <Input
                                type="number"
                                value={activity.budget}
                                onChange={(e) =>
                                  updateActivity(
                                    activity.id,
                                    "budget",
                                    parseFloat(e.target.value) || 0
                                  )
                                }
                                className="mt-1"
                                placeholder="0.00"
                                min="0"
                                step="0.01"
                              />
                            </div>
                            <div>
                              <Label className="text-xs font-medium">
                                Focus Type *
                              </Label>
                              <Select
                                value={activity.focusType}
                                onValueChange={(value) =>
                                  updateActivity(
                                    activity.id,
                                    "focusType",
                                    value
                                  )
                                }
                              >
                                <SelectTrigger className="mt-1">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Client_Focused">
                                    Client Focused
                                  </SelectItem>
                                  <SelectItem value="Organization_Focused">
                                    Organization Focused
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>

                          <div>
                            <Label className="text-xs font-medium">
                              Relevant LGU Program/Project
                            </Label>
                            <Input
                              value={activity.relevantLguProgramOrProject || ""}
                              onChange={(e) =>
                                updateActivity(
                                  activity.id,
                                  "relevantLguProgramOrProject",
                                  e.target.value
                                )
                              }
                              className="mt-1"
                              placeholder="Optional"
                            />
                          </div>

                          <div className="flex gap-2 pt-2">
                            <Button
                              size="sm"
                              onClick={() => handleSaveActivity(activity.id)}
                              className="flex-1"
                            >
                              <Save className="h-3 w-3 mr-1" />
                              Save Changes
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => toggleEditActivity(activity.id)}
                            >
                              <X className="h-3 w-3 mr-1" />
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        // View Mode
                        <>
                          <div className="flex items-start justify-between mb-2">
                            <CardTitle className="text-base">
                              {activity.activity}
                            </CardTitle>
                          </div>
                          <div className="flex items-center gap-2 mb-3">
                            <Badge variant="outline">
                              {activity.focusType === "Client_Focused"
                                ? "Client Focused"
                                : "Organization Focused"}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              ₱{activity.budget.toLocaleString()}
                            </span>
                          </div>
                          <div className="space-y-3 text-sm">
                            <div>
                              <div className="font-medium text-muted-foreground mb-1">
                                GAD Issue/Mandates:
                              </div>
                              <div className="text-foreground text-xs">
                                {activity.gadIssueOrMandates}
                              </div>
                            </div>

                            <div>
                              <div className="font-medium text-muted-foreground mb-1">
                                Objective:
                              </div>
                              <div className="text-foreground text-xs">
                                {activity.objective}
                              </div>
                            </div>

                            <div>
                              <div className="font-medium text-muted-foreground mb-1">
                                Indicator Target:
                              </div>
                              <div className="text-foreground text-xs">
                                {activity.indicator_target}
                              </div>
                            </div>

                            {activity.relevantLguProgramOrProject && (
                              <div>
                                <div className="font-medium text-muted-foreground mb-1">
                                  Relevant LGU Program/Project:
                                </div>
                                <div className="text-foreground text-xs">
                                  {activity.relevantLguProgramOrProject}
                                </div>
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    {!activity.isEditing && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleEditActivity(activity.id);
                        }}
                        className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveActivity(activity.id);
                      }}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {!isGenerating && generatedActivities.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Sparkles className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">
              No Activities Generated Yet
            </h3>
            <p className="text-sm text-muted-foreground text-center max-w-md">
              Select a plan, describe the activities you need, and click
              generate to create multiple GAD activities at once using AI.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default GenerateActivities;

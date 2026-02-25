import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import GadActivitiesTable from "@/app/_features/gad/activities/activities-table";
import { AddActivityDialog } from "@/app/_features/gad/activities/add-activity-dialog";
import { BudgetSummary } from "@/app/_features/gad/activities/budget-summary";
import { Button } from "@/components/ui/button";
import {
  Plus,
  ArrowLeft,
  Sparkles,
  Check,
  X,
  Loader2,
  Edit,
  Save,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import type { AIGeneratedActivity } from "@/app/_features/gad/activities/types";
import axios from "axios";

const API_URL = import.meta.env.VITE_PUBLIC_API_URL;

const Activities = () => {
  const { id: planId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [generatedActivities, setGeneratedActivities] = useState<
    AIGeneratedActivity[]
  >([]);
  const [selectedActivities, setSelectedActivities] = useState<Set<number>>(
    new Set()
  );
  const [editingActivity, setEditingActivity] = useState<number | null>(null);
  const [showGeneratedPreview, setShowGeneratedPreview] = useState(false);
  const [isSavingActivities, setIsSavingActivities] = useState(false);
  const [defaultOfficeUnitId, setDefaultOfficeUnitId] = useState<number | null>(
    null
  );
  const [defaultAgencyId, setDefaultAgencyId] = useState<number | null>(null);

  // Fetch default office unit and agency
  useEffect(() => {
    const fetchDefaults = async () => {
      try {
        const [officeUnitsRes, agenciesRes] = await Promise.all([
          axios.get(`${API_URL}/api/office-units`, {
            withCredentials: true,
          }),
          axios.get(`${API_URL}/api/agencies`, { withCredentials: true }),
        ]);

        if (officeUnitsRes.data.data?.length > 0) {
          setDefaultOfficeUnitId(officeUnitsRes.data.data[0].id);
        }

        if (agenciesRes.data.data?.length > 0) {
          setDefaultAgencyId(agenciesRes.data.data[0].id);
        }
      } catch (error) {
        console.error("Failed to fetch defaults:", error);
      }
    };

    fetchDefaults();
  }, []);

  useEffect(() => {
    // Check if we have generated activities from the generation flow
    if (location.state?.generatedActivities && location.state?.fromGeneration) {
      const activities = location.state.generatedActivities;
      setGeneratedActivities(activities);
      setShowGeneratedPreview(true);
      // Select all activities by default
      setSelectedActivities(
        new Set(activities.map((_: any, idx: number) => idx))
      );
    }
  }, [location]);

  const handleSaveGeneratedActivities = async () => {
    if (!planId || !user?.user_id) {
      toast.error("Missing plan ID or user authentication");
      return;
    }

    if (!defaultOfficeUnitId || !defaultAgencyId) {
      toast.error(
        "No default office unit or agency found. Please create them first."
      );
      return;
    }

    if (selectedActivities.size === 0) {
      toast.error("Please select at least one activity to save");
      return;
    }

    setIsSavingActivities(true);
    try {
      const { createGadActivity } = await import(
        "@/app/_features/gad/activities/api"
      );

      // Filter only selected activities
      const activitiesToSave = generatedActivities.filter((_, idx) =>
        selectedActivities.has(idx)
      );

      // Save all selected activities with default values
      const savePromises = activitiesToSave.map((activity) => {
        const payload: any = {
          gadPlanId: parseInt(planId),
          gadIssueOrMandates: activity.gadIssueOrMandates,
          objective: activity.objective,
          activity: activity.activity,
          indicatorTarget: activity.indicator_target,
          budget: activity.budget,
          focusType: activity.focusType,
          status: "Pending",
          responsibleOfficeUnitIds: [defaultOfficeUnitId],
          relevantAgencyIds: [defaultAgencyId],
        };

        if (activity.relevantLguProgramOrProject) {
          payload.relevantLguProgramOrProject =
            activity.relevantLguProgramOrProject;
        }

        return createGadActivity(payload);
      });

      await Promise.all(savePromises);

      toast.success(
        `Successfully saved ${activitiesToSave.length} ${
          activitiesToSave.length === 1 ? "activity" : "activities"
        } to your plan.`
      );

      // Clear all generated activities state
      setShowGeneratedPreview(false);
      setGeneratedActivities([]);
      setSelectedActivities(new Set());

      // Clear navigation state to prevent activities from reappearing
      window.history.replaceState({}, document.title);

      // Refresh the activities table
      window.location.reload();
    } catch (error: any) {
      console.error("Failed to save activities:", error);
      toast.error(
        error.response?.data?.message ||
          "Failed to save activities. Please try again."
      );
    } finally {
      setIsSavingActivities(false);
    }
  };

  const handleDiscardGenerated = () => {
    setShowGeneratedPreview(false);
    setGeneratedActivities([]);
    setSelectedActivities(new Set());
    toast.info("Generated activities have been discarded.");
  };

  const toggleActivity = (index: number) => {
    setSelectedActivities((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  const toggleSelectAll = () => {
    if (selectedActivities.size === generatedActivities.length) {
      setSelectedActivities(new Set());
    } else {
      setSelectedActivities(new Set(generatedActivities.map((_, idx) => idx)));
    }
  };

  const toggleEditActivity = (index: number) => {
    if (editingActivity === index) {
      setEditingActivity(null);
    } else {
      setEditingActivity(index);
    }
  };

  const updateActivity = (
    index: number,
    field: keyof AIGeneratedActivity,
    value: any
  ) => {
    setGeneratedActivities((prev) =>
      prev.map((activity, idx) =>
        idx === index ? { ...activity, [field]: value } : activity
      )
    );
  };

  const handleSaveActivityEdit = (index: number) => {
    const activity = generatedActivities[index];

    // Validate required fields
    if (!activity.activity?.trim()) {
      toast.error("Activity name is required");
      return;
    }
    if (!activity.objective?.trim()) {
      toast.error("Objective is required");
      return;
    }
    if (!activity.budget || activity.budget <= 0) {
      toast.error("Budget must be greater than 0");
      return;
    }

    setEditingActivity(null);
    toast.success("Activity updated successfully");
  };

  const handleBackClick = () => {
    navigate("/gad/plans");
  };

  return (
    <div className="container mx-auto">
      <div className="my-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleBackClick}
          className="gap-2"
        >
          <ArrowLeft size={16} />
          Back to Plans
        </Button>
      </div>

      {/* Generated Activities Preview */}
      {showGeneratedPreview && (
        <Card className="mb-6 border-blue-200 bg-blue-50/50 dark:border-blue-800 dark:bg-blue-950/50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-blue-900 dark:text-blue-100">
                  <Sparkles className="h-5 w-5" />
                  AI Generated Activities
                </CardTitle>
                <CardDescription className="text-blue-700 dark:text-blue-300">
                  Select activities to save to your plan (
                  {selectedActivities.size} of {generatedActivities.length}{" "}
                  selected)
                </CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={toggleSelectAll}
                className="gap-2"
              >
                <Checkbox
                  checked={
                    selectedActivities.size === generatedActivities.length &&
                    generatedActivities.length > 0
                  }
                  onCheckedChange={toggleSelectAll}
                />
                {selectedActivities.size === generatedActivities.length
                  ? "Deselect All"
                  : "Select All"}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              {generatedActivities.map((activity, index) => (
                <Card
                  key={index}
                  className={`bg-white dark:bg-gray-800 transition-all ${
                    selectedActivities.has(index)
                      ? "border-blue-500 shadow-md"
                      : "border-gray-200 dark:border-gray-700"
                  }`}
                >
                  <CardContent className="pt-4">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <Checkbox
                            checked={selectedActivities.has(index)}
                            onCheckedChange={() => toggleActivity(index)}
                          />
                          <h4 className="font-semibold text-sm">
                            Activity {index + 1}
                          </h4>
                        </div>
                        <div className="flex items-center gap-2">
                          {editingActivity !== index && (
                            <Badge variant="outline">
                              {activity.focusType}
                            </Badge>
                          )}
                          {editingActivity === index ? (
                            <div className="flex gap-1">
                              <Button
                                size="sm"
                                variant="default"
                                onClick={() => handleSaveActivityEdit(index)}
                              >
                                <Save className="h-3 w-3 mr-1" />
                                Save
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => toggleEditActivity(index)}
                              >
                                <X className="h-3 w-3 mr-1" />
                                Cancel
                              </Button>
                            </div>
                          ) : (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => toggleEditActivity(index)}
                              className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </div>

                      {editingActivity === index ? (
                        // Edit Mode
                        <div className="space-y-3 pl-8">
                          <div>
                            <Label className="text-xs font-medium">
                              Activity Name *
                            </Label>
                            <Input
                              value={activity.activity}
                              onChange={(e) =>
                                updateActivity(
                                  index,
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
                              GAD Issue/Mandate *
                            </Label>
                            <Textarea
                              value={activity.gadIssueOrMandates}
                              onChange={(e) =>
                                updateActivity(
                                  index,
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
                                  index,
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
                              Indicator/Target *
                            </Label>
                            <Textarea
                              value={activity.indicator_target}
                              onChange={(e) =>
                                updateActivity(
                                  index,
                                  "indicator_target",
                                  e.target.value
                                )
                              }
                              className="mt-1 min-h-[60px]"
                              placeholder="Enter indicator target"
                            />
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                              <Label className="text-xs font-medium">
                                Budget *
                              </Label>
                              <Input
                                type="number"
                                value={activity.budget}
                                onChange={(e) =>
                                  updateActivity(
                                    index,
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
                                  updateActivity(index, "focusType", value)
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
                              LGU Program/Project
                            </Label>
                            <Input
                              value={activity.relevantLguProgramOrProject || ""}
                              onChange={(e) =>
                                updateActivity(
                                  index,
                                  "relevantLguProgramOrProject",
                                  e.target.value
                                )
                              }
                              className="mt-1"
                              placeholder="Optional"
                            />
                          </div>
                        </div>
                      ) : (
                        // View Mode
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm pl-8">
                          <div>
                            <p className="font-medium text-muted-foreground">
                              Activity:
                            </p>
                            <p>{activity.activity}</p>
                          </div>
                          <div>
                            <p className="font-medium text-muted-foreground">
                              GAD Issue/Mandate:
                            </p>
                            <p>{activity.gadIssueOrMandates}</p>
                          </div>
                          <div>
                            <p className="font-medium text-muted-foreground">
                              Objective:
                            </p>
                            <p>{activity.objective}</p>
                          </div>
                          <div>
                            <p className="font-medium text-muted-foreground">
                              Indicator/Target:
                            </p>
                            <p>{activity.indicator_target}</p>
                          </div>
                          <div>
                            <p className="font-medium text-muted-foreground">
                              Budget:
                            </p>
                            <p className="font-semibold">
                              ₱{activity.budget.toLocaleString()}
                            </p>
                          </div>
                          {activity.relevantLguProgramOrProject && (
                            <div>
                              <p className="font-medium text-muted-foreground">
                                LGU Program/Project:
                              </p>
                              <p>{activity.relevantLguProgramOrProject}</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="flex items-center justify-end gap-2 pt-4 border-t">
              <Button
                variant="outline"
                onClick={handleDiscardGenerated}
                disabled={isSavingActivities}
                className="gap-2"
              >
                <X className="h-4 w-4" />
                Discard All
              </Button>
              <Button
                onClick={handleSaveGeneratedActivities}
                disabled={isSavingActivities || selectedActivities.size === 0}
                className="gap-2"
              >
                {isSavingActivities ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving {selectedActivities.size}{" "}
                    {selectedActivities.size === 1 ? "activity" : "activities"}
                    ...
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4" />
                    Save Selected ({selectedActivities.size})
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex items-center justify-between my-2">
        <div className="flex flex-col">
          <h1 className="text-lg font-bold text-primary font-poppin dark:text-white">
            GAD Plan Activities
          </h1>
          <p className="text-muted-foreground text-sm">
            {location.state?.planTitle
              ? `Managing activities for: ${location.state.planTitle}`
              : `Manage activities for plan ID: ${planId}`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="default"
            onClick={() => setIsAddDialogOpen(true)}
            className="text-white flex items-center gap-2"
          >
            Add Activity
            <Plus size={18} />
          </Button>
        </div>
      </div>

      <AddActivityDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
      />

      <BudgetSummary planId={planId || ""} />

      <div>{planId && <GadActivitiesTable planId={parseInt(planId)} />}</div>
    </div>
  );
};

export default Activities;

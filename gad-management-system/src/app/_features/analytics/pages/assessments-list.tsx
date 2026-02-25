import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Plus,
  Search,
  Eye,
  BarChart3,
  Link,
  Settings,
  Calendar,
  Users,
  Library,
  Trash2,
} from "lucide-react";
import { useAnalyticsStore } from "../store";
import { CreateSurveyDialog } from "../components/create-survey-dialog";
import { DateRangeFilter } from "@/components/date-range-filter";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const AssessmentsList = () => {
  const navigate = useNavigate();
  const {
    surveys,
    isLoading,
    fetchSurveys,
    filters,
    updateFilters,
    updateSurveyStatus,
    deleteSurvey,
  } = useAnalyticsStore();
  const [searchTerm, setSearchTerm] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [surveyToDelete, setSurveyToDelete] = useState<number | null>(null);

  useEffect(() => {
    fetchSurveys();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active":
        return "bg-green-100 text-green-800 border-green-200";
      case "Draft":
        return "bg-gray-100 text-gray-800 border-gray-200";
      case "Closed":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "Archived":
        return "bg-purple-100 text-purple-800 border-purple-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getSurveyTypeIcon = (type: string) => {
    switch (type) {
      case "TrainingNeedsAssessment":
        return "🎓";
      case "ProgramEvaluation":
        return "📊";
      case "FocalPointAssessment":
        return "👥";
      case "GenderAudit":
        return "⚖️";
      default:
        return "📋";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const filteredSurveys = surveys.filter((survey) => {
    // Search filter
    const matchesSearch =
      survey.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      survey.description.toLowerCase().includes(searchTerm.toLowerCase());
    if (!matchesSearch) return false;

    // Date range filter (using startDate of survey)
    if (startDate || endDate) {
      const surveyDate = new Date(survey.startDate);
      if (startDate && surveyDate < new Date(startDate)) return false;
      if (endDate) {
        const endDateTime = new Date(endDate);
        endDateTime.setHours(23, 59, 59, 999);
        if (surveyDate > endDateTime) return false;
      }
    }

    return true;
  });

  const activeSurveys = filteredSurveys.filter((s) => s.status === "Active");
  const draftSurveys = filteredSurveys.filter((s) => s.status === "Draft");
  const closedSurveys = filteredSurveys.filter((s) => s.status === "Closed");

  const handleDeleteSurvey = async () => {
    if (!surveyToDelete) return;

    try {
      await deleteSurvey(surveyToDelete);
      toast.success("Survey deleted successfully");
      setDeleteDialogOpen(false);
      setSurveyToDelete(null);
      fetchSurveys();
    } catch (error) {
      toast.error("Failed to delete survey");
      console.error("Delete error:", error);
    }
  };

  const openDeleteDialog = (surveyId: number) => {
    setSurveyToDelete(surveyId);
    setDeleteDialogOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading surveys...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            📋 Assessments & Surveys
          </h1>
          <p className="text-lg text-gray-600">
            Collect data to drive evidence-based decisions
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => navigate("/gad/analytics")}>
            <BarChart3 className="h-4 w-4 mr-2" />
            View Analytics
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate("/gad/question-bank")}
          >
            <Library className="h-4 w-4 mr-2" />
            Question Bank
          </Button>
          <Button onClick={() => setShowCreateDialog(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Create New Survey
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>
              <Select
                value={filters.surveys.status || "all"}
                onValueChange={(value) =>
                  updateFilters("surveys", {
                    ...filters.surveys,
                    status: value === "all" ? undefined : value,
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Draft">Draft</SelectItem>
                  <SelectItem value="Closed">Closed</SelectItem>
                  <SelectItem value="Archived">Archived</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Type</label>
              <Select
                value={filters.surveys.surveyType || "all"}
                onValueChange={(value) =>
                  updateFilters("surveys", {
                    ...filters.surveys,
                    surveyType: value === "all" ? undefined : value,
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="TrainingNeedsAssessment">
                    Training Needs
                  </SelectItem>
                  <SelectItem value="ProgramEvaluation">
                    Program Evaluation
                  </SelectItem>
                  <SelectItem value="FocalPointAssessment">
                    Focal Point Assessment
                  </SelectItem>
                  <SelectItem value="GenderAudit">Gender Audit</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Date Range</label>
              <DateRangeFilter
                startDate={startDate}
                endDate={endDate}
                onStartDateChange={setStartDate}
                onEndDateChange={setEndDate}
                label="Survey Date"
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search surveys..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Active Surveys */}
      {activeSurveys.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            📊 Active Surveys ({activeSurveys.length})
          </h2>
          <div className="grid grid-cols-1 gap-4">
            {activeSurveys.map((survey) => (
              <Card key={survey.id} className="border-l-4 border-l-green-500">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex items-start space-x-3">
                      <div className="text-2xl">
                        {getSurveyTypeIcon(survey.surveyType)}
                      </div>
                      <div>
                        <CardTitle className="text-lg">
                          {survey.title}
                        </CardTitle>
                        <CardDescription className="mt-1">
                          {survey.description}
                        </CardDescription>
                        <div className="flex items-center space-x-4 mt-2">
                          <Badge className={getStatusColor(survey.status)}>
                            🟢 {survey.status}
                          </Badge>
                          <span className="text-sm text-gray-600">
                            Type:{" "}
                            {survey.surveyType
                              .replace(/([A-Z])/g, " $1")
                              .trim()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="flex items-center space-x-2">
                      <Users className="h-4 w-4 text-blue-600" />
                      <span className="text-sm">
                        Responses:{" "}
                        <strong>
                          {survey.responseCount}/{survey.questionCount}
                        </strong>{" "}
                        ({Math.round(survey.completionRate || 0)}%)
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4 text-purple-600" />
                      <span className="text-sm">
                        Ends: <strong>{formatDate(survey.endDate)}</strong>
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                      <span className="text-sm">
                        Progress:{" "}
                        <strong>
                          {Math.round(survey.completionRate || 0)}%
                        </strong>
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm text-gray-600">
                        Response Progress
                      </span>
                      <span className="text-sm text-gray-600">
                        {survey.responseCount} responses
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-500 h-2 rounded-full transition-all"
                        style={{ width: `${survey.completionRate || 0}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        navigate(`/gad/assessments/${survey.id}/edit`)
                      }
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      View
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        navigate(`/gad/assessments/${survey.id}/responses`)
                      }
                    >
                      <BarChart3 className="h-4 w-4 mr-2" />
                      Responses
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const link = `${window.location.origin}/survey/${survey.shareLink}`;
                        navigator.clipboard.writeText(link);
                        toast.success("Survey link copied to clipboard!", {
                          description: link,
                        });
                      }}
                    >
                      <Link className="h-4 w-4 mr-2" />
                      Share Link
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        navigate(`/gad/assessments/${survey.id}/edit`)
                      }
                    >
                      <Settings className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      onClick={() => openDeleteDialog(survey.id)}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Draft Surveys */}
      {draftSurveys.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            📝 Draft Surveys ({draftSurveys.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {draftSurveys.map((survey) => (
              <Card key={survey.id} className="border-l-4 border-l-gray-400">
                <CardHeader className="pb-3">
                  <div className="flex items-start space-x-3">
                    <div className="text-xl">
                      {getSurveyTypeIcon(survey.surveyType)}
                    </div>
                    <div>
                      <CardTitle className="text-base">
                        {survey.title}
                      </CardTitle>
                      <Badge className={getStatusColor(survey.status)}>
                        📝 {survey.status}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-3">
                    {survey.description}
                  </p>
                  <div className="text-sm text-gray-500 mb-3">
                    Questions: {survey.questionCount}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        navigate(`/gad/assessments/${survey.id}/edit`)
                      }
                    >
                      <Settings className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => updateSurveyStatus(survey.id, "Active")}
                    >
                      Publish
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      onClick={() => openDeleteDialog(survey.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Closed Surveys */}
      {closedSurveys.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            ✅ Closed Surveys ({closedSurveys.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {closedSurveys.map((survey) => (
              <Card key={survey.id} className="border-l-4 border-l-blue-500">
                <CardHeader className="pb-3">
                  <div className="flex items-start space-x-3">
                    <div className="text-xl">
                      {getSurveyTypeIcon(survey.surveyType)}
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-base">
                        {survey.title}
                      </CardTitle>
                      <div className="flex items-center space-x-2 mt-1">
                        <Badge className={getStatusColor(survey.status)}>
                          ✅ {survey.status}
                        </Badge>
                        <span className="text-sm text-gray-500">
                          {survey.responseCount} responses
                        </span>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Eye className="h-4 w-4 mr-2" />
                      View Results
                    </Button>
                    <Button variant="outline" size="sm">
                      <BarChart3 className="h-4 w-4 mr-2" />
                      Analytics
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      onClick={() => openDeleteDialog(survey.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {filteredSurveys.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <div className="text-6xl mb-4">📋</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No surveys found
            </h3>
            <p className="text-gray-600 mb-4">
              {searchTerm
                ? "Try adjusting your search terms or filters"
                : "Create your first survey to start collecting data"}
            </p>
            <Button onClick={() => setShowCreateDialog(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Survey
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Create Survey Dialog */}
      <CreateSurveyDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        onSuccess={(surveyId) => {
          // Navigate to survey editor to add questions
          navigate(`/gad/assessments/${surveyId}/edit`);
        }}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Survey</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this survey? This action cannot be
              undone. All responses and data associated with this survey will be
              permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setSurveyToDelete(null)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteSurvey}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AssessmentsList;

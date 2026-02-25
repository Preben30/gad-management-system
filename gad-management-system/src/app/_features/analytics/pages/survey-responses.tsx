import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ArrowLeft,
  Download,
  Eye,
  Calendar,
  User,
  CheckCircle,
  XCircle,
  Search,
  Award,
  TrendingUp,
} from "lucide-react";
import { useAnalyticsStore } from "../store";
import { SurveyResponse } from "../types";
import { format } from "date-fns";
import {
  calculateResponseScore,
  calculateAggregateScores,
  getScoreColor,
} from "../utils/scoring";

const SurveyResponses = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    currentSurvey,
    responses,
    currentQuestions,
    isLoading,
    fetchSurvey,
    fetchResponses,
    fetchSurveyQuestions,
  } = useAnalyticsStore();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedResponse, setSelectedResponse] =
    useState<SurveyResponse | null>(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);

  useEffect(() => {
    if (id) {
      fetchSurvey(Number(id));
      fetchResponses(Number(id));
      fetchSurveyQuestions(Number(id));
    }
  }, [id, fetchSurvey, fetchResponses, fetchSurveyQuestions]);

  const filteredResponses = responses.filter((response) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      response.respondentName?.toLowerCase().includes(searchLower) ||
      response.respondentEmail?.toLowerCase().includes(searchLower) ||
      response.id.toString().includes(searchLower)
    );
  });

  const completedResponses = responses.filter(
    (r) => r.isComplete || r.isCompleted
  ).length;
  const completionRate = responses.length
    ? ((completedResponses / responses.length) * 100).toFixed(1)
    : "0";

  // Calculate scores for completed responses
  const aggregateScores =
    currentQuestions.length > 0
      ? calculateAggregateScores(currentQuestions, responses)
      : null;

  const handleViewResponse = (response: SurveyResponse) => {
    setSelectedResponse(response);
    setShowDetailsDialog(true);
  };

  const handleExportCSV = () => {
    if (!currentSurvey || responses.length === 0) return;

    // Prepare CSV headers
    const headers = [
      "Response ID",
      "Respondent",
      "Email",
      "Status",
      "Submitted At",
      "Answer Count",
    ];

    // Add question headers
    if (responses[0]?.answers) {
      responses[0].answers.forEach((answer) => {
        headers.push(answer.questionText || `Question ${answer.questionId}`);
      });
    }

    // Prepare CSV rows
    const rows = responses.map((response) => {
      const row = [
        response.id.toString(),
        response.isAnonymous
          ? "Anonymous"
          : response.respondentName || "Unknown",
        response.respondentEmail || "N/A",
        response.isComplete || response.isCompleted
          ? "Completed"
          : "In Progress",
        response.completedAt || response.submittedAt
          ? format(
              new Date(response.completedAt || response.submittedAt!),
              "MMM dd, yyyy HH:mm"
            )
          : "Not submitted",
        response.answerCount?.toString() || "0",
      ];

      // Add answers
      if (response.answers) {
        response.answers.forEach((answer) => {
          row.push(answer.answerText);
        });
      }

      return row;
    });

    // Convert to CSV
    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");

    // Download
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${currentSurvey.title.replace(
      /\s+/g,
      "_"
    )}_responses_${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading responses...</p>
        </div>
      </div>
    );
  }

  if (!currentSurvey) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-gray-600">Survey not found</p>
          <Button onClick={() => navigate("/gad/assessments")} className="mt-4">
            Back to Surveys
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/gad/assessments")}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Surveys
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {currentSurvey.title}
            </h1>
            <p className="text-sm text-gray-600">{currentSurvey.description}</p>
          </div>
        </div>
        <Button onClick={handleExportCSV} disabled={responses.length === 0}>
          <Download className="h-4 w-4 mr-2" />
          Export CSV
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              Total Responses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">
              {responses.length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              Completed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">
              {completedResponses}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              In Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-600">
              {responses.length - completedResponses}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              Completion Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-600">
              {completionRate}%
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Scoring Statistics */}
      {aggregateScores && aggregateScores.totalResponses > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center">
                <Award className="h-4 w-4 mr-2" />
                Average Score
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline space-x-2">
                <div className="text-3xl font-bold text-indigo-600">
                  {aggregateScores.averagePercentage.toFixed(1)}%
                </div>
                <div className="text-sm text-gray-500">
                  ({aggregateScores.averageScore.toFixed(1)} pts)
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center">
                <TrendingUp className="h-4 w-4 mr-2" />
                Highest Score
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">
                {aggregateScores.highestScore.toFixed(1)}%
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center">
                <TrendingUp className="h-4 w-4 mr-2 transform rotate-180" />
                Lowest Score
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-orange-600">
                {aggregateScores.lowestScore.toFixed(1)}%
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Search */}
      <Card>
        <CardHeader>
          <CardTitle>Responses ({filteredResponses.length})</CardTitle>
          <CardDescription>
            View and manage all survey responses
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2 mb-4">
            <Search className="h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search by name, email, or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
          </div>

          {filteredResponses.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">
                {searchTerm
                  ? "No responses found matching your search"
                  : "No responses yet"}
              </p>
            </div>
          ) : (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Respondent</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead>Answers</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredResponses.map((response) => {
                    // Calculate score for this response
                    const responseScore =
                      currentQuestions.length > 0 &&
                      (response.isComplete || response.isCompleted)
                        ? calculateResponseScore(currentQuestions, response)
                        : null;

                    return (
                      <TableRow key={response.id}>
                        <TableCell className="font-medium">
                          #{response.id}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <User className="h-4 w-4 text-gray-400" />
                            <span>
                              {response.isAnonymous
                                ? "Anonymous"
                                : response.respondentName || "Unknown"}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {response.respondentEmail || "N/A"}
                        </TableCell>
                        <TableCell>
                          {response.isComplete || response.isCompleted ? (
                            <Badge className="bg-green-100 text-green-800">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Completed
                            </Badge>
                          ) : (
                            <Badge className="bg-yellow-100 text-yellow-800">
                              <XCircle className="h-3 w-3 mr-1" />
                              In Progress
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          {responseScore ? (
                            <div className="flex flex-col">
                              <span
                                className={`text-sm font-semibold ${getScoreColor(
                                  responseScore.percentage
                                )}`}
                              >
                                {responseScore.percentage.toFixed(1)}%
                              </span>
                              <span className="text-xs text-gray-500">
                                {responseScore.totalScore}/
                                {responseScore.maxPossibleScore} pts
                              </span>
                            </div>
                          ) : (
                            <span className="text-gray-400 text-sm">—</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {response.completedAt || response.submittedAt ? (
                            <div className="flex items-center space-x-2 text-sm">
                              <Calendar className="h-4 w-4 text-gray-400" />
                              <span>
                                {format(
                                  new Date(
                                    response.completedAt ||
                                      response.submittedAt!
                                  ),
                                  "MMM dd, yyyy HH:mm"
                                )}
                              </span>
                            </div>
                          ) : (
                            <span className="text-gray-400">Not submitted</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {response.answerCount}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleViewResponse(response)}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Response Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Response Details</DialogTitle>
            <DialogDescription>
              View detailed response information
            </DialogDescription>
          </DialogHeader>

          {selectedResponse && (
            <div className="space-y-6">
              {/* Response Info */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Response ID
                  </p>
                  <p className="text-sm">#{selectedResponse.id}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Respondent
                  </p>
                  <p className="text-sm">
                    {selectedResponse.isAnonymous
                      ? "Anonymous"
                      : selectedResponse.respondentName || "Unknown"}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Email</p>
                  <p className="text-sm">
                    {selectedResponse.respondentEmail || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Status</p>
                  <p className="text-sm">
                    {selectedResponse.isComplete ||
                    selectedResponse.isCompleted ? (
                      <Badge className="bg-green-100 text-green-800">
                        Completed
                      </Badge>
                    ) : (
                      <Badge className="bg-yellow-100 text-yellow-800">
                        In Progress
                      </Badge>
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Submitted At
                  </p>
                  <p className="text-sm">
                    {selectedResponse.completedAt ||
                    selectedResponse.submittedAt
                      ? format(
                          new Date(
                            selectedResponse.completedAt ||
                              selectedResponse.submittedAt!
                          ),
                          "MMM dd, yyyy HH:mm:ss"
                        )
                      : "Not submitted"}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    IP Address
                  </p>
                  <p className="text-sm">
                    {selectedResponse.ipAddress || "N/A"}
                  </p>
                </div>
              </div>

              {/* Answers */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Answers</h3>
                {selectedResponse.answers &&
                selectedResponse.answers.length > 0 ? (
                  <div className="space-y-4">
                    {selectedResponse.answers.map((answer, index) => (
                      <Card key={answer.id}>
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm font-medium">
                            Question {index + 1}
                          </CardTitle>
                          <CardDescription>
                            {answer.questionText ||
                              `Question ID: ${answer.questionId}`}
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="p-3 bg-blue-50 rounded-lg">
                            <p className="text-sm font-medium text-blue-900">
                              {answer.answerText}
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">
                    No answers provided yet
                  </p>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SurveyResponses;

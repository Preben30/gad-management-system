import { useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  AlertTriangle,
  TrendingUp,
  Banknote,
  FileText,
  Plus,
  Eye,
  CheckCircle,
  X,
  Download,
  Sparkles,
  Target,
  Users,
  TrendingDown,
  Award,
} from "lucide-react";
import { useAnalyticsStore } from "../store";

const AnalyticsDashboard = () => {
  const {
    dashboardOverview,
    analysisType,
    trainingNeedsAnalysis,
    programEvaluationAnalysis,
    resourceAllocationAnalysis,
    activityRecommendations,
    isLoading,
    isAnalyzing,
    fetchDashboardOverview,
    runAnalysis,
    fetchActivityRecommendations,
    clearAnalysis,
  } = useAnalyticsStore();

  useEffect(() => {
    fetchDashboardOverview();
    fetchActivityRecommendations();
  }, [fetchDashboardOverview, fetchActivityRecommendations]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl mt-3 font-bold text-gray-900 mb-2">
            Analytics
          </h1>
          <p className="text-lg text-gray-600">
            Actionable insights to optimize your GAD programs
          </p>
        </div>
        <div className="flex gap-3">
          {/* <Button variant="outline">
            <FileText className="h-4 w-4 mr-2" />
            View Reports
          </Button> */}
          <Button asChild>
            <a href="/gad/assessments">
              <Plus className="h-4 w-4 mr-2" />
              Create Survey
            </a>
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-blue-700 flex items-center">
              <TrendingUp className="h-4 w-4 mr-2" />
              New Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-900">
              {dashboardOverview?.newActions || 0}
            </div>
            <p className="text-sm text-blue-600 mt-1">
              Pending recommendations
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-red-700 flex items-center">
              <AlertTriangle className="h-4 w-4 mr-2" />
              High Priority
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-900">
              {dashboardOverview?.highPriority || 0}
            </div>
            <p className="text-sm text-red-600 mt-1">Urgent actions needed</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-green-700 flex items-center">
              <Banknote className="h-4 w-4 mr-2" />
              Cost Savings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-900">
              {formatCurrency(dashboardOverview?.costSavings || 0)}
            </div>
            <p className="text-sm text-green-600 mt-1">Potential savings</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-purple-700 flex items-center">
              <FileText className="h-4 w-4 mr-2" />
              Active Surveys
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-900">
              {dashboardOverview?.activeSurveys || 0}
            </div>
            <p className="text-sm text-purple-600 mt-1">
              {dashboardOverview?.collectingResponses || 0} responses collected
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Analysis Type Selector */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl flex items-center">
                <Sparkles className="h-5 w-5 mr-2 text-blue-600" />
                AI-Powered Analysis
              </CardTitle>
              <CardDescription>
                Choose the type of analysis you want to perform
              </CardDescription>
            </div>
            {analysisType && (
              <Button variant="outline" size="sm" onClick={clearAnalysis}>
                <X className="h-4 w-4 mr-2" />
                Clear Analysis
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card
              className={`cursor-pointer hover:shadow-lg transition-all border-2 ${
                analysisType === "training"
                  ? "border-blue-500 bg-blue-50"
                  : "hover:border-blue-300"
              }`}
              onClick={() => runAnalysis("training")}
            >
              <CardHeader className="text-center pb-4">
                <div className="text-4xl mb-2">🎓</div>
                <CardTitle className="text-lg">Training Needs</CardTitle>
                <CardDescription>
                  Identify skill gaps and training priorities
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <Button
                  variant={analysisType === "training" ? "default" : "outline"}
                  className="w-full"
                  disabled={isAnalyzing}
                >
                  {isAnalyzing && analysisType === "training" ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Eye className="h-4 w-4 mr-2" />
                      View Analysis
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            <Card
              className={`cursor-pointer hover:shadow-lg transition-all border-2 ${
                analysisType === "evaluation"
                  ? "border-green-500 bg-green-50"
                  : "hover:border-green-300"
              }`}
              onClick={() => runAnalysis("evaluation")}
            >
              <CardHeader className="text-center pb-4">
                <div className="text-4xl mb-2">📈</div>
                <CardTitle className="text-lg">Program Evaluation</CardTitle>
                <CardDescription>
                  Assess program effectiveness and ROI
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <Button
                  variant={
                    analysisType === "evaluation" ? "default" : "outline"
                  }
                  className="w-full"
                  disabled={isAnalyzing}
                >
                  {isAnalyzing && analysisType === "evaluation" ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Eye className="h-4 w-4 mr-2" />
                      View Analysis
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            <Card
              className={`cursor-pointer hover:shadow-lg transition-all border-2 ${
                analysisType === "resource"
                  ? "border-purple-500 bg-purple-50"
                  : "hover:border-purple-300"
              }`}
              onClick={() => runAnalysis("resource")}
            >
              <CardHeader className="text-center pb-4">
                <div className="text-4xl mb-2">💼</div>
                <CardTitle className="text-lg">Resource Allocation</CardTitle>
                <CardDescription>
                  Optimize budget and resource distribution
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <Button
                  variant={analysisType === "resource" ? "default" : "outline"}
                  className="w-full"
                  disabled={isAnalyzing}
                >
                  {isAnalyzing && analysisType === "resource" ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Eye className="h-4 w-4 mr-2" />
                      View Analysis
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>

      {/* Analysis Results */}
      {analysisType && (
        <Card className="border-2 border-blue-200">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl flex items-center">
                  <Sparkles className="h-5 w-5 mr-2 text-blue-600" />
                  {analysisType === "training" && "Training Needs Analysis"}
                  {analysisType === "evaluation" &&
                    "Program Evaluation Analysis"}
                  {analysisType === "resource" &&
                    "Resource Allocation Analysis"}
                </CardTitle>
                <CardDescription>
                  {analysisType === "training" &&
                    trainingNeedsAnalysis?.dataSource}
                  {analysisType === "evaluation" &&
                    programEvaluationAnalysis?.dataSource}
                  {analysisType === "resource" &&
                    resourceAllocationAnalysis?.dataSource}
                </CardDescription>
              </div>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Summary */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-900 mb-2 flex items-center">
                <FileText className="h-4 w-4 mr-2" />
                Summary
              </h3>
              <p className="text-gray-700">
                {analysisType === "training" && trainingNeedsAnalysis?.summary}
                {analysisType === "evaluation" &&
                  programEvaluationAnalysis?.summary}
                {analysisType === "resource" &&
                  resourceAllocationAnalysis?.summary}
              </p>
            </div>

            {/* Key Metrics (for different analysis types) */}
            {analysisType === "training" && trainingNeedsAnalysis && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Survey Count</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-blue-600">
                      {trainingNeedsAnalysis.surveyCount}
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Total Responses</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-green-600">
                      {trainingNeedsAnalysis.responseCount}
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Target Groups</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-purple-600">
                      {trainingNeedsAnalysis.targetGroups?.length || 0}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {analysisType === "evaluation" && programEvaluationAnalysis && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Total Responses</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-blue-600">
                      {programEvaluationAnalysis.responseCount}
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Average Rating</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-green-600 flex items-center">
                      {programEvaluationAnalysis.averageRating}
                      <Award className="h-5 w-5 ml-2" />
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Key Strengths</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-purple-600">
                      {programEvaluationAnalysis.strengths?.length || 0}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {analysisType === "resource" && resourceAllocationAnalysis && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Total Budget</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-xl font-bold text-blue-600">
                      {formatCurrency(resourceAllocationAnalysis.totalBudget)}
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Utilization Rate</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-green-600">
                      {resourceAllocationAnalysis.utilizationRate}%
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Unutilized</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-xl font-bold text-orange-600">
                      {formatCurrency(
                        resourceAllocationAnalysis.unutilizedBudget
                      )}
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>PS Cost</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-xl font-bold text-purple-600">
                      {formatCurrency(resourceAllocationAnalysis.totalPsCost)}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            <Separator />

            {/* Key Insights */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center text-lg">
                <Target className="h-5 w-5 mr-2 text-blue-600" />
                Key Insights
              </h3>
              <div className="space-y-3">
                {analysisType === "training" &&
                  trainingNeedsAnalysis?.insights?.map((insight, idx) => (
                    <Card
                      key={idx}
                      className={`border-l-4 ${
                        insight.priority === "High"
                          ? "border-l-red-500 bg-red-50"
                          : insight.priority === "Medium"
                          ? "border-l-yellow-500 bg-yellow-50"
                          : "border-l-green-500 bg-green-50"
                      }`}
                    >
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-base">
                            {insight.category}
                          </CardTitle>
                          {insight.priority && (
                            <Badge
                              variant={
                                insight.priority === "High"
                                  ? "destructive"
                                  : "secondary"
                              }
                            >
                              {insight.priority}
                            </Badge>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-gray-700">
                          {insight.finding}
                        </p>
                      </CardContent>
                    </Card>
                  ))}

                {analysisType === "evaluation" &&
                  programEvaluationAnalysis?.insights?.map((insight, idx) => (
                    <Card
                      key={idx}
                      className={`border-l-4 ${
                        insight.trend === "Positive"
                          ? "border-l-green-500 bg-green-50"
                          : insight.trend === "Negative"
                          ? "border-l-red-500 bg-red-50"
                          : "border-l-gray-500 bg-gray-50"
                      }`}
                    >
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-base">
                            {insight.metric}
                          </CardTitle>
                          {insight.trend && (
                            <Badge>
                              {insight.trend === "Positive"
                                ? "📈"
                                : insight.trend === "Negative"
                                ? "📉"
                                : "➡️"}{" "}
                              {insight.trend}
                            </Badge>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-gray-700">
                          {insight.finding}
                        </p>
                      </CardContent>
                    </Card>
                  ))}

                {analysisType === "resource" &&
                  resourceAllocationAnalysis?.insights?.map((insight, idx) => (
                    <Card
                      key={idx}
                      className={`border-l-4 ${
                        insight.impact === "High"
                          ? "border-l-red-500 bg-red-50"
                          : insight.impact === "Medium"
                          ? "border-l-yellow-500 bg-yellow-50"
                          : "border-l-blue-500 bg-blue-50"
                      }`}
                    >
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-base">
                            {insight.area}
                          </CardTitle>
                          {insight.impact && (
                            <Badge
                              variant={
                                insight.impact === "High"
                                  ? "destructive"
                                  : "secondary"
                              }
                            >
                              {insight.impact} Impact
                            </Badge>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-gray-700">
                          {insight.finding}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            </div>

            <Separator />

            {/* Recommendations */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center text-lg">
                <TrendingUp className="h-5 w-5 mr-2 text-green-600" />
                Recommendations
              </h3>
              <div className="space-y-4">
                {analysisType === "training" &&
                  trainingNeedsAnalysis?.recommendations?.map((rec, idx) => (
                    <Card key={idx} className="border-l-4 border-l-blue-500">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <CardTitle className="text-base">
                            {rec.title}
                          </CardTitle>
                          <Badge
                            className={
                              rec.priority === "High"
                                ? "bg-red-500"
                                : rec.priority === "Medium"
                                ? "bg-yellow-500"
                                : "bg-green-500"
                            }
                          >
                            {rec.priority} Priority
                          </Badge>
                        </div>
                        <CardDescription className="mt-2">
                          {rec.description}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <div className="bg-blue-50 p-3 rounded">
                          <p className="text-sm">
                            <strong>Expected Impact:</strong>{" "}
                            {rec.expectedImpact}
                          </p>
                        </div>
                        {rec.estimatedCost && (
                          <div className="bg-green-50 p-3 rounded">
                            <p className="text-sm">
                              <strong>Estimated Cost:</strong>{" "}
                              {rec.estimatedCost}
                            </p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}

                {analysisType === "evaluation" &&
                  programEvaluationAnalysis?.recommendations?.map(
                    (rec, idx) => (
                      <Card key={idx} className="border-l-4 border-l-green-500">
                        <CardHeader>
                          <div className="flex items-start justify-between">
                            <CardTitle className="text-base">
                              {rec.title}
                            </CardTitle>
                            <Badge
                              className={
                                rec.priority === "High"
                                  ? "bg-red-500"
                                  : rec.priority === "Medium"
                                  ? "bg-yellow-500"
                                  : "bg-green-500"
                              }
                            >
                              {rec.priority} Priority
                            </Badge>
                          </div>
                          <CardDescription className="mt-2">
                            {rec.description}
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          <div className="bg-green-50 p-3 rounded">
                            <p className="text-sm">
                              <strong>Expected Impact:</strong>{" "}
                              {rec.expectedImpact}
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    )
                  )}

                {analysisType === "resource" &&
                  resourceAllocationAnalysis?.recommendations?.map(
                    (rec, idx) => (
                      <Card
                        key={idx}
                        className="border-l-4 border-l-purple-500"
                      >
                        <CardHeader>
                          <div className="flex items-start justify-between">
                            <CardTitle className="text-base">
                              {rec.title}
                            </CardTitle>
                            <Badge
                              className={
                                rec.priority === "High"
                                  ? "bg-red-500"
                                  : rec.priority === "Medium"
                                  ? "bg-yellow-500"
                                  : "bg-green-500"
                              }
                            >
                              {rec.priority} Priority
                            </Badge>
                          </div>
                          <CardDescription className="mt-2">
                            {rec.description}
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          {rec.potentialSavings && (
                            <div className="bg-green-50 p-3 rounded">
                              <p className="text-sm">
                                <strong>Potential Savings:</strong>{" "}
                                {rec.potentialSavings}
                              </p>
                            </div>
                          )}
                          {rec.implementation && (
                            <div className="bg-blue-50 p-3 rounded">
                              <p className="text-sm">
                                <strong>Implementation:</strong>{" "}
                                {rec.implementation}
                              </p>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    )
                  )}
              </div>
            </div>

            {/* Additional sections for specific analysis types */}
            {analysisType === "training" && trainingNeedsAnalysis && (
              <>
                <Separator />
                <div>
                  <h3 className="font-semibold text-gray-900 mb-4 flex items-center text-lg">
                    <Users className="h-5 w-5 mr-2 text-purple-600" />
                    Target Groups
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {trainingNeedsAnalysis.targetGroups?.map((group, idx) => (
                      <Card key={idx} className="bg-purple-50">
                        <CardContent className="pt-4">
                          <p className="text-sm font-medium text-purple-900">
                            {group}
                          </p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              </>
            )}

            {analysisType === "evaluation" && programEvaluationAnalysis && (
              <>
                <Separator />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-4 flex items-center text-lg">
                      <TrendingUp className="h-5 w-5 mr-2 text-green-600" />
                      Strengths
                    </h3>
                    <div className="space-y-2">
                      {programEvaluationAnalysis.strengths?.map(
                        (strength, idx) => (
                          <div
                            key={idx}
                            className="flex items-start bg-green-50 p-3 rounded"
                          >
                            <CheckCircle className="h-5 w-5 mr-2 text-green-600 flex-shrink-0 mt-0.5" />
                            <p className="text-sm text-gray-700">{strength}</p>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-4 flex items-center text-lg">
                      <TrendingDown className="h-5 w-5 mr-2 text-orange-600" />
                      Areas for Improvement
                    </h3>
                    <div className="space-y-2">
                      {programEvaluationAnalysis.weaknesses?.map(
                        (weakness, idx) => (
                          <div
                            key={idx}
                            className="flex items-start bg-orange-50 p-3 rounded"
                          >
                            <AlertTriangle className="h-5 w-5 mr-2 text-orange-600 flex-shrink-0 mt-0.5" />
                            <p className="text-sm text-gray-700">{weakness}</p>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}

            {analysisType === "resource" && resourceAllocationAnalysis && (
              <>
                <Separator />
                <div>
                  <h3 className="font-semibold text-gray-900 mb-4 flex items-center text-lg">
                    <Banknote className="h-5 w-5 mr-2 text-blue-600" />
                    Budget by Source
                  </h3>
                  <div className="space-y-3">
                    {resourceAllocationAnalysis.budgetBySource?.map(
                      (budget, idx) => (
                        <Card key={idx}>
                          <CardContent className="pt-4">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-semibold">{budget.source}</h4>
                              <Badge>
                                {(
                                  (budget.utilized / budget.allocated) *
                                  100
                                ).toFixed(1)}
                                % utilized
                              </Badge>
                            </div>
                            <div className="space-y-1">
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600">
                                  Allocated:
                                </span>
                                <span className="font-medium">
                                  {formatCurrency(budget.allocated)}
                                </span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Utilized:</span>
                                <span className="font-medium text-green-600">
                                  {formatCurrency(budget.utilized)}
                                </span>
                              </div>
                            </div>
                            <div className="mt-2 bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-green-600 h-2 rounded-full transition-all"
                                style={{
                                  width: `${
                                    (budget.utilized / budget.allocated) * 100
                                  }%`,
                                }}
                              />
                            </div>
                          </CardContent>
                        </Card>
                      )
                    )}
                  </div>
                </div>

                {(resourceAllocationAnalysis.optimizationOpportunities
                  ?.length || 0) > 0 && (
                  <>
                    <Separator />
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-4 flex items-center text-lg">
                        <Sparkles className="h-5 w-5 mr-2 text-yellow-600" />
                        Optimization Opportunities
                      </h3>
                      <div className="space-y-2">
                        {resourceAllocationAnalysis.optimizationOpportunities?.map(
                          (opportunity, idx) => (
                            <div
                              key={idx}
                              className="flex items-start bg-yellow-50 p-3 rounded"
                            >
                              <div className="h-6 w-6 rounded-full bg-yellow-200 flex items-center justify-center mr-3 flex-shrink-0">
                                <span className="text-xs font-bold text-yellow-800">
                                  {idx + 1}
                                </span>
                              </div>
                              <p className="text-sm text-gray-700">
                                {opportunity}
                              </p>
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  </>
                )}
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Recent Activity Recommendations from AI */}
      {activityRecommendations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-xl flex items-center">
              <Sparkles className="h-5 w-5 mr-2 text-blue-600" />
              Recent AI Recommendations
            </CardTitle>
            <CardDescription>
              AI-generated activity recommendations based on your data
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {activityRecommendations.slice(0, 5).map((rec) => (
              <Card key={rec.id} className="border-l-4 border-l-blue-500">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <Badge
                        className={
                          rec.priority === "High"
                            ? "bg-red-500 text-white"
                            : rec.priority === "Medium"
                            ? "bg-yellow-500 text-white"
                            : "bg-green-500 text-white"
                        }
                      >
                        {rec.priority}
                      </Badge>
                      <CardTitle className="text-lg">{rec.title}</CardTitle>
                    </div>
                    <Badge variant="outline">{rec.status}</Badge>
                  </div>
                  <CardDescription className="text-base mt-2">
                    {rec.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg">
                    <div className="text-center">
                      <div className="text-sm text-gray-600">Budget</div>
                      <div className="text-lg font-bold text-green-600">
                        {formatCurrency(rec.estimatedBudget)}
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-sm text-gray-600">Source</div>
                      <div className="text-sm font-medium text-blue-600">
                        {rec.budgetSource}
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-sm text-gray-600">Plan</div>
                      <div className="text-sm font-medium text-purple-600">
                        {rec.gadPlan}
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-sm text-gray-600">Year</div>
                      <div className="text-lg font-bold text-orange-600">
                        {rec.year}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-3 pt-2 border-t">
                    <Button variant="outline" size="sm">
                      <Eye className="h-4 w-4 mr-2" />
                      View Details
                    </Button>
                    <Button
                      size="sm"
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Accept
                    </Button>
                    <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                      <Plus className="h-4 w-4 mr-2" />
                      Add to Plan
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Empty state when no analysis is selected */}
      {!analysisType && activityRecommendations.length === 0 && (
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <div className="text-6xl mb-4">🤖</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Ready to Generate Insights
              </h3>
              <p className="text-gray-600 mb-6">
                Select an analysis type above to get AI-powered insights and
                recommendations
              </p>
              <div className="flex gap-3 justify-center">
                <Button onClick={() => runAnalysis("training")}>
                  <Sparkles className="h-4 w-4 mr-2" />
                  Analyze Training Needs
                </Button>
                <Button
                  variant="outline"
                  onClick={() => runAnalysis("evaluation")}
                >
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Evaluate Programs
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AnalyticsDashboard;

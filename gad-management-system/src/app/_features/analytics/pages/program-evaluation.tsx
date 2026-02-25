import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Star, Eye, Download } from "lucide-react";

// Mock data for program evaluation
const mockEvaluationData = {
  program: {
    title: "Gender Sensitivity Training Q3",
    activityId: 12,
    totalResponses: 47,
    totalParticipants: 50,
    completionRate: 94,
  },
  metrics: {
    overallRating: 4.6,
    satisfactionScore: 4.7,
    relevanceScore: 4.5,
    effectivenessScore: 4.4,
    preTestAvg: 2.1,
    postTestAvg: 4.9,
    knowledgeGain: 2.8,
    knowledgeImprovement: 133,
  },
  costs: {
    totalBudget: 35000,
    actualSpending: 33500,
    utilization: 96,
    costPerParticipant: 670,
    roiScore: 4.2,
  },
  feedback: {
    positivePercentage: 92,
    negativePercentage: 8,
    mostAppreciated: [
      { item: "Interactive format", percentage: 45 },
      { item: "Practical examples", percentage: 38 },
      { item: "Expert facilitator", percentage: 32 },
    ],
    improvements: [
      { item: "More time", percentage: 15 },
      { item: "Additional cases", percentage: 12 },
      { item: "Follow-up sessions", percentage: 8 },
    ],
  },
  recommendations: [
    {
      id: 1,
      priority: "HIGH",
      title: "Replicate This Training Model",
      description:
        "This training format is highly effective. Use it as template for all new staff GAD orientations.",
      reasoning:
        "Excellent satisfaction scores (4.7/5) and significant knowledge improvement (133%)",
    },
    {
      id: 2,
      priority: "MEDIUM",
      title: "Add More Interactive Case Studies",
      description:
        "15% of feedback mentioned need for more practical examples.",
      reasoning:
        "Interactive format was most appreciated (45%), suggests demand for more hands-on activities",
    },
    {
      id: 3,
      priority: "MEDIUM",
      title: "Develop Follow-up Mentoring Program",
      description: "85% expressed interest in continued learning support.",
      reasoning:
        "High engagement levels and strong knowledge gains indicate readiness for advanced learning",
    },
  ],
};

const ProgramEvaluation = () => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getStarRating = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
      );
    }
    if (hasHalfStar) {
      stars.push(
        <Star
          key="half"
          className="h-5 w-5 text-yellow-400 fill-current opacity-50"
        />
      );
    }
    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<Star key={`empty-${i}`} className="h-5 w-5 text-gray-300" />);
    }
    return stars;
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "HIGH":
        return "bg-red-500 text-white";
      case "MEDIUM":
        return "bg-yellow-500 text-white";
      case "LOW":
        return "bg-green-500 text-white";
      default:
        return "bg-gray-500 text-white";
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {mockEvaluationData.program.title}
            </h1>
            <p className="text-gray-600">
              Activity ID: {mockEvaluationData.program.activityId} | Survey
              Responses: {mockEvaluationData.program.totalResponses}/
              {mockEvaluationData.program.totalParticipants} (
              {mockEvaluationData.program.completionRate}%)
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Eye className="h-4 w-4 mr-2" />
            📊 View Full Report
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            💾 Export PDF
          </Button>
        </div>
      </div>

      {/* Overall Performance */}
      <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
        <CardHeader>
          <CardTitle className="flex items-center text-green-800">
            🎯 Overall Performance
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center">
          <div className="space-y-3">
            <div className="text-6xl font-bold text-green-900">
              {mockEvaluationData.metrics.overallRating}/5.0
            </div>
            <div className="flex justify-center space-x-1">
              {getStarRating(mockEvaluationData.metrics.overallRating)}
            </div>
            <div className="text-2xl font-semibold text-green-800">
              EXCELLENT
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Metrics */}
      <Card>
        <CardHeader>
          <CardTitle>📊 Detailed Metrics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-6 bg-blue-50 rounded-lg">
              <div className="text-3xl font-bold text-blue-900 mb-2">
                {mockEvaluationData.metrics.satisfactionScore}/5
              </div>
              <div className="text-lg font-semibold text-blue-700 mb-2">
                Satisfaction
              </div>
              <div className="w-full bg-blue-200 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full"
                  style={{
                    width: `${
                      (mockEvaluationData.metrics.satisfactionScore / 5) * 100
                    }%`,
                  }}
                ></div>
              </div>
            </div>

            <div className="text-center p-6 bg-purple-50 rounded-lg">
              <div className="text-3xl font-bold text-purple-900 mb-2">
                {mockEvaluationData.metrics.relevanceScore}/5
              </div>
              <div className="text-lg font-semibold text-purple-700 mb-2">
                Relevance
              </div>
              <div className="w-full bg-purple-200 rounded-full h-2">
                <div
                  className="bg-purple-500 h-2 rounded-full"
                  style={{
                    width: `${
                      (mockEvaluationData.metrics.relevanceScore / 5) * 100
                    }%`,
                  }}
                ></div>
              </div>
            </div>

            <div className="text-center p-6 bg-green-50 rounded-lg">
              <div className="text-3xl font-bold text-green-900 mb-2">
                {mockEvaluationData.metrics.effectivenessScore}/5
              </div>
              <div className="text-lg font-semibold text-green-700 mb-2">
                Effectiveness
              </div>
              <div className="w-full bg-green-200 rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full"
                  style={{
                    width: `${
                      (mockEvaluationData.metrics.effectivenessScore / 5) * 100
                    }%`,
                  }}
                ></div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Learning Outcomes */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            📈 Learning Outcomes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span>Pre-Test Average</span>
                <span className="font-medium">
                  {mockEvaluationData.metrics.preTestAvg}/5
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-red-500 h-3 rounded-full"
                  style={{
                    width: `${
                      (mockEvaluationData.metrics.preTestAvg / 5) * 100
                    }%`,
                  }}
                ></div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span>Post-Test Average</span>
                <span className="font-medium">
                  {mockEvaluationData.metrics.postTestAvg}/5
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-green-500 h-3 rounded-full"
                  style={{
                    width: `${
                      (mockEvaluationData.metrics.postTestAvg / 5) * 100
                    }%`,
                  }}
                ></div>
              </div>
            </div>

            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-900">
                +{mockEvaluationData.metrics.knowledgeGain} points ⬆️
              </div>
              <div className="text-sm text-green-700">
                ({mockEvaluationData.metrics.knowledgeImprovement}% improvement)
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Cost Analysis */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">💰 Cost Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-lg font-bold text-blue-900">
                {formatCurrency(mockEvaluationData.costs.totalBudget)}
              </div>
              <div className="text-sm text-blue-700">Total Budget</div>
            </div>

            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-lg font-bold text-green-900">
                {formatCurrency(mockEvaluationData.costs.actualSpending)}
              </div>
              <div className="text-sm text-green-700">
                Actual Spending ({mockEvaluationData.costs.utilization}%
                utilization)
              </div>
            </div>

            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-lg font-bold text-purple-900">
                {mockEvaluationData.program.totalParticipants}
              </div>
              <div className="text-sm text-purple-700">Participants</div>
            </div>

            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <div className="text-lg font-bold text-orange-900">
                {formatCurrency(mockEvaluationData.costs.costPerParticipant)}
              </div>
              <div className="text-sm text-orange-700">
                Cost per Participant
              </div>
            </div>

            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <div className="text-lg font-bold text-yellow-900">
                {mockEvaluationData.costs.roiScore}/5 ⭐
              </div>
              <div className="text-sm text-yellow-700">
                ROI Score (Excellent value)
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Participant Feedback */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            💬 Participant Feedback
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Positive/Negative Split */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-lg font-semibold">Overall Sentiment</span>
              </div>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <span className="text-green-600 font-medium">
                    👍 Positive
                  </span>
                  <div className="flex-1 bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-green-500 h-3 rounded-full"
                      style={{
                        width: `${mockEvaluationData.feedback.positivePercentage}%`,
                      }}
                    ></div>
                  </div>
                  <span className="font-bold text-green-900">
                    {mockEvaluationData.feedback.positivePercentage}%
                  </span>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="text-red-600 font-medium">👎 Negative</span>
                  <div className="flex-1 bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-red-500 h-3 rounded-full"
                      style={{
                        width: `${mockEvaluationData.feedback.negativePercentage}%`,
                      }}
                    ></div>
                  </div>
                  <span className="font-bold text-red-900">
                    {mockEvaluationData.feedback.negativePercentage}%
                  </span>
                </div>
              </div>
            </div>

            {/* Detailed Feedback */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-green-800 mb-3">
                  Most Appreciated:
                </h4>
                <div className="space-y-2">
                  {mockEvaluationData.feedback.mostAppreciated.map(
                    (item, idx) => (
                      <div key={idx} className="flex justify-between text-sm">
                        <span>• {item.item}</span>
                        <span className="font-medium text-green-700">
                          {item.percentage}%
                        </span>
                      </div>
                    )
                  )}
                </div>
              </div>
              <div>
                <h4 className="font-semibold text-orange-800 mb-3">
                  Areas for Improvement:
                </h4>
                <div className="space-y-2">
                  {mockEvaluationData.feedback.improvements.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-sm">
                      <span>• {item.item}</span>
                      <span className="font-medium text-orange-700">
                        {item.percentage}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI-Generated Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            💡 AI-Generated Recommendations (
            {mockEvaluationData.recommendations.length})
          </CardTitle>
          <CardDescription>
            Based on evaluation data and participant feedback
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {mockEvaluationData.recommendations.map((rec) => (
            <Card key={rec.id} className="border-l-4 border-l-blue-500">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Badge className={getPriorityColor(rec.priority)}>
                      {rec.priority === "HIGH"
                        ? "🔴"
                        : rec.priority === "MEDIUM"
                        ? "🟡"
                        : "🟢"}{" "}
                      {rec.priority}
                    </Badge>
                    <CardTitle className="text-lg">{rec.title}</CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 mb-3">{rec.description}</p>
                <div className="p-3 bg-blue-50 rounded-lg">
                  <div className="text-sm font-medium text-blue-900 mb-1">
                    Why this recommendation:
                  </div>
                  <div className="text-sm text-blue-800">{rec.reasoning}</div>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button variant="outline" size="sm">
                    <Eye className="h-4 w-4 mr-2" />
                    View Details →
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};

export default ProgramEvaluation;

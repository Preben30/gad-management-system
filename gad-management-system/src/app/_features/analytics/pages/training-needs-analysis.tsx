import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  TrendingUp,
  Users,
  Banknote,
  Eye,
  Plus,
} from "lucide-react";

// Mock data for the training needs analysis
const mockTrainingData = {
  overview: {
    totalRespondents: 45,
    topicsAnalyzed: 8,
    highPriorityTopics: 3,
    averageGapScore: 2.4,
  },
  topics: [
    {
      id: 1,
      name: "Gender-Responsive Budgeting",
      category: "Technical Skills",
      currentLevel: 2.1,
      desiredLevel: 4.5,
      gapScore: 2.4,
      priority: "HIGH",
      priorityPercentage: 85.5,
      targetAudience: "Budget Officers, Planning Staff",
      estimatedParticipants: 28,
      preferredFormat: { Workshop: 65, Online: 25, Mentoring: 10 },
      timeline: { "Q4 2025": 70, "Q1 2026": 20, "Q2 2026": 10 },
      estimatedCost: { min: 85000, max: 120000 },
    },
    {
      id: 2,
      name: "Gender Analysis Frameworks",
      category: "Analytical Skills",
      currentLevel: 2.8,
      desiredLevel: 4.2,
      gapScore: 1.4,
      priority: "MEDIUM",
      priorityPercentage: 67.3,
      targetAudience: "All Staff",
      estimatedParticipants: 45,
      preferredFormat: { Workshop: 55, Online: 35, Mentoring: 10 },
      timeline: { "Q1 2026": 45, "Q2 2026": 35, "Q3 2026": 20 },
      estimatedCost: { min: 60000, max: 90000 },
    },
    {
      id: 3,
      name: "VAW Prevention Protocols",
      category: "Policy Implementation",
      currentLevel: 3.2,
      desiredLevel: 4.7,
      gapScore: 1.5,
      priority: "HIGH",
      priorityPercentage: 78.2,
      targetAudience: "HR Staff, Management",
      estimatedParticipants: 15,
      preferredFormat: { Workshop: 80, Online: 15, Mentoring: 5 },
      timeline: { "Q4 2025": 60, "Q1 2026": 30, "Q2 2026": 10 },
      estimatedCost: { min: 45000, max: 70000 },
    },
    {
      id: 4,
      name: "Data Collection & Analysis",
      category: "Technical Skills",
      currentLevel: 3.5,
      desiredLevel: 4.3,
      gapScore: 0.8,
      priority: "LOW",
      priorityPercentage: 42.1,
      targetAudience: "Research Staff",
      estimatedParticipants: 12,
      preferredFormat: { Workshop: 40, Online: 50, Mentoring: 10 },
      timeline: { "Q2 2026": 50, "Q3 2026": 30, "Q4 2026": 20 },
      estimatedCost: { min: 35000, max: 55000 },
    },
  ],
};

const TrainingNeedsAnalysis = () => {
  const [sortBy, setSortBy] = useState("gapScore");
  const [filterBy, setFilterBy] = useState("all");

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

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const filteredTopics = mockTrainingData.topics
    .filter((topic) => filterBy === "all" || topic.priority === filterBy)
    .sort((a, b) => {
      switch (sortBy) {
        case "gapScore":
          return b.gapScore - a.gapScore;
        case "priority":
          return b.priorityPercentage - a.priorityPercentage;
        case "cost":
          return a.estimatedCost.min - b.estimatedCost.min;
        default:
          return 0;
      }
    });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Analytics
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              FY2026 Training Priorities
            </h1>
            <p className="text-gray-600">
              Generated: Nov 11, 2025 | Responses:{" "}
              {mockTrainingData.overview.totalRespondents}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">📊 View Full Report</Button>
          <Button variant="outline">💾 Export PDF</Button>
        </div>
      </div>

      {/* Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">📊 Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-900">
                {mockTrainingData.overview.totalRespondents}
              </div>
              <div className="text-sm text-blue-700">Total Respondents</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-900">
                {mockTrainingData.overview.topicsAnalyzed}
              </div>
              <div className="text-sm text-purple-700">Topics Analyzed</div>
            </div>
            <div className="text-center p-4 bg-red-50 rounded-lg">
              <div className="text-2xl font-bold text-red-900">
                {mockTrainingData.overview.highPriorityTopics}
              </div>
              <div className="text-sm text-red-700">High Priority Topics</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-900">
                {mockTrainingData.overview.averageGapScore}
              </div>
              <div className="text-sm text-green-700">Avg Gap Score</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Priority Matrix */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            🎯 Priority Matrix
          </CardTitle>
          <CardDescription>
            Training topics mapped by impact and urgency
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 h-96">
            {/* High Impact, High Urgency */}
            <Card className="bg-red-50 border-red-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-red-700">
                  High Impact, High Urgency
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="p-2 bg-white rounded border text-sm">
                  • Gender-Responsive Budgeting
                </div>
                <div className="p-2 bg-white rounded border text-sm">
                  • VAW Prevention Protocols
                </div>
                <div className="p-2 bg-white rounded border text-sm">
                  • Policy Review & Updates
                </div>
              </CardContent>
            </Card>

            {/* High Impact, Low Urgency */}
            <Card className="bg-yellow-50 border-yellow-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-yellow-700">
                  High Impact, Low Urgency
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="p-2 bg-white rounded border text-sm">
                  • GAD Focal Point Training
                </div>
                <div className="p-2 bg-white rounded border text-sm">
                  • Gender Audit Process
                </div>
              </CardContent>
            </Card>

            {/* Low Impact, High Urgency */}
            <Card className="bg-orange-50 border-orange-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-orange-700">
                  Low Impact, High Urgency
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="p-2 bg-white rounded border text-sm">
                  • Documentation Updates
                </div>
              </CardContent>
            </Card>

            {/* Low Impact, Low Urgency */}
            <Card className="bg-green-50 border-green-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-green-700">
                  Low Impact, Low Urgency
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="p-2 bg-white rounded border text-sm">
                  • Awareness Materials
                </div>
                <div className="p-2 bg-white rounded border text-sm">
                  • Basic GAD Orientation
                </div>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>

      {/* Filters and Sorting */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            📈 Topic Analysis
            <div className="flex gap-2">
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gapScore">Gap Score</SelectItem>
                  <SelectItem value="priority">Priority %</SelectItem>
                  <SelectItem value="cost">Cost (Low to High)</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterBy} onValueChange={setFilterBy}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Filter" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="HIGH">High</SelectItem>
                  <SelectItem value="MEDIUM">Medium</SelectItem>
                  <SelectItem value="LOW">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {filteredTopics.map((topic, index) => (
            <Card key={topic.id} className="border-l-4 border-l-blue-500">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="text-xl font-bold text-gray-400">
                      {index + 1}.
                    </div>
                    <div>
                      <CardTitle className="text-lg">{topic.name}</CardTitle>
                      <div className="flex items-center space-x-2 mt-1">
                        <Badge className={getPriorityColor(topic.priority)}>
                          {topic.priority === "HIGH"
                            ? "🔴"
                            : topic.priority === "MEDIUM"
                            ? "🟡"
                            : "🟢"}{" "}
                          {topic.priority}
                        </Badge>
                        <span className="text-sm text-gray-600">
                          {topic.category}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Progress Bars */}
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Current Level</span>
                      <span className="font-medium">
                        {topic.currentLevel}/5
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-500 h-2 rounded-full"
                        style={{ width: `${(topic.currentLevel / 5) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Desired Level</span>
                      <span className="font-medium">
                        {topic.desiredLevel}/5
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-500 h-2 rounded-full"
                        style={{ width: `${(topic.desiredLevel / 5) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="p-3 bg-red-50 rounded-lg">
                    <div className="text-sm text-red-700 font-medium">
                      Gap Score: {topic.gapScore}{" "}
                      {topic.gapScore ===
                        Math.max(
                          ...mockTrainingData.topics.map((t) => t.gapScore)
                        ) && "(Highest)"}
                    </div>
                  </div>
                </div>

                {/* Statistics */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                  <div>
                    <div className="flex items-center space-x-2 mb-2">
                      <TrendingUp className="h-4 w-4 text-blue-600" />
                      <span className="font-medium text-sm">
                        Priority Rating
                      </span>
                    </div>
                    <div className="text-lg font-bold text-blue-900">
                      {topic.priorityPercentage}% marked as priority
                    </div>
                    <div className="text-sm text-gray-600">
                      (
                      {Math.round(
                        (topic.priorityPercentage / 100) *
                          mockTrainingData.overview.totalRespondents
                      )}{" "}
                      of {mockTrainingData.overview.totalRespondents}{" "}
                      respondents)
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center space-x-2 mb-2">
                      <Users className="h-4 w-4 text-purple-600" />
                      <span className="font-medium text-sm">
                        Target Audience
                      </span>
                    </div>
                    <div className="text-lg font-bold text-purple-900">
                      {topic.targetAudience}
                    </div>
                    <div className="text-sm text-gray-600">
                      ({topic.estimatedParticipants} people)
                    </div>
                  </div>
                </div>

                {/* Preferences */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">
                      Preferred Format:
                    </h4>
                    <div className="space-y-1">
                      {Object.entries(topic.preferredFormat).map(
                        ([format, percentage]) => (
                          <div
                            key={format}
                            className="flex justify-between text-sm"
                          >
                            <span>• {format}</span>
                            <span className="font-medium">{percentage}%</span>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">
                      Timeline Preferences:
                    </h4>
                    <div className="space-y-1">
                      {Object.entries(topic.timeline).map(
                        ([period, percentage]) => (
                          <div
                            key={period}
                            className="flex justify-between text-sm"
                          >
                            <span>• {period}</span>
                            <span className="font-medium">{percentage}%</span>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                </div>

                {/* Cost Estimate */}
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <Banknote className="h-4 w-4 text-green-600" />
                    <span className="font-medium text-green-900">
                      Estimated Cost:
                    </span>
                  </div>
                  <div className="text-lg font-bold text-green-900">
                    {formatCurrency(topic.estimatedCost.min)} -{" "}
                    {formatCurrency(topic.estimatedCost.max)}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4 border-t">
                  <Button variant="outline" size="sm">
                    <Eye className="h-4 w-4 mr-2" />
                    View Detailed Breakdown
                  </Button>
                  <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Generate Recommendation
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </CardContent>
      </Card>

      {/* Recommendations Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            💡 Recommendations ({mockTrainingData.overview.highPriorityTopics})
          </CardTitle>
          <CardDescription>
            AI-generated recommendations based on this analysis
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="text-4xl mb-3">🤖</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Ready to generate recommendations
            </h3>
            <p className="text-gray-600 mb-4">
              Based on the analysis above, we can generate specific, actionable
              recommendations
            </p>
            <Button size="lg">
              <Plus className="h-4 w-4 mr-2" />
              View All Recommendations →
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TrainingNeedsAnalysis;

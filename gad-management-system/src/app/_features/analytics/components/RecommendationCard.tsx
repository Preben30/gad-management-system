import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, CheckCircle, X, Plus } from "lucide-react";

interface RecommendationCardProps {
  recommendation: {
    id: number;
    priority: "HIGH" | "MEDIUM" | "LOW";
    category: string;
    title: string;
    description: string;
    reasoning: string[];
    estimatedImpactScore: number;
    estimatedCost?: number;
    timeline: string;
    targetAudience?: string;
    status: string;
  };
  onAccept: (id: number) => void;
  onReject: (id: number) => void;
  onViewDetails: (id: number) => void;
  onAddToPlan?: (id: number) => void;
}

const RecommendationCard: React.FC<RecommendationCardProps> = ({
  recommendation,
  onAccept,
  onReject,
  onViewDetails,
  onAddToPlan,
}) => {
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

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case "HIGH":
        return "🔴";
      case "MEDIUM":
        return "🟡";
      case "LOW":
        return "🟢";
      default:
        return "⚪";
    }
  };

  return (
    <Card
      className={`border-l-4 ${
        recommendation.priority === "HIGH"
          ? "border-l-red-500"
          : recommendation.priority === "MEDIUM"
          ? "border-l-yellow-500"
          : "border-l-green-500"
      }`}
    >
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Badge className={getPriorityColor(recommendation.priority)}>
              {getPriorityIcon(recommendation.priority)}{" "}
              {recommendation.priority}
            </Badge>
            <CardTitle className="text-lg">{recommendation.title}</CardTitle>
          </div>
        </div>
        <p className="text-gray-700 mt-2">{recommendation.description}</p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Key Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg">
          <div className="text-center">
            <div className="text-sm text-gray-600">Impact Score</div>
            <div className="text-xl font-bold text-blue-600">
              {recommendation.estimatedImpactScore}/5
            </div>
          </div>
          <div className="text-center">
            <div className="text-sm text-gray-600">Target</div>
            <div className="text-xl font-bold text-purple-600">
              {recommendation.targetAudience || "All Staff"}
            </div>
          </div>
          <div className="text-center">
            <div className="text-sm text-gray-600">Est. Cost</div>
            <div className="text-xl font-bold text-green-600">
              {recommendation.estimatedCost
                ? formatCurrency(recommendation.estimatedCost)
                : "TBD"}
            </div>
          </div>
          <div className="text-center">
            <div className="text-sm text-gray-600">Timeline</div>
            <div className="text-xl font-bold text-orange-600">
              {recommendation.timeline}
            </div>
          </div>
        </div>

        {/* Why This Matters */}
        <div>
          <h4 className="font-semibold text-gray-900 mb-2">
            Why this matters:
          </h4>
          <ul className="space-y-1">
            {recommendation.reasoning.slice(0, 3).map((reason, idx) => (
              <li key={idx} className="text-gray-700 flex items-start">
                <span className="text-blue-500 mr-2">•</span>
                {reason}
              </li>
            ))}
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4 border-t">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onViewDetails(recommendation.id)}
          >
            <Eye className="h-4 w-4 mr-2" />
            View Details
          </Button>
          {recommendation.status === "New" && (
            <>
              <Button
                size="sm"
                className="bg-green-600 hover:bg-green-700"
                onClick={() => onAccept(recommendation.id)}
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Accept
              </Button>
              {onAddToPlan && (
                <Button
                  size="sm"
                  className="bg-blue-600 hover:bg-blue-700"
                  onClick={() => onAddToPlan(recommendation.id)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add to Plan
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => onReject(recommendation.id)}
              >
                <X className="h-4 w-4 mr-2" />
                Dismiss
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default RecommendationCard;

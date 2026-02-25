import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface AnalyticsStatCardProps {
  title: string;
  value: string | number;
  description: string;
  icon: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
    label: string;
  };
  colorScheme?: "blue" | "green" | "red" | "purple" | "yellow" | "orange";
}

const AnalyticsStatCard: React.FC<AnalyticsStatCardProps> = ({
  title,
  value,
  description,
  icon,
  trend,
  colorScheme = "blue",
}) => {
  const getColorClasses = (scheme: string) => {
    switch (scheme) {
      case "blue":
        return {
          bg: "bg-gradient-to-br from-blue-50 to-blue-100",
          border: "border-blue-200",
          title: "text-blue-700",
          value: "text-blue-900",
          description: "text-blue-600",
        };
      case "green":
        return {
          bg: "bg-gradient-to-br from-green-50 to-green-100",
          border: "border-green-200",
          title: "text-green-700",
          value: "text-green-900",
          description: "text-green-600",
        };
      case "red":
        return {
          bg: "bg-gradient-to-br from-red-50 to-red-100",
          border: "border-red-200",
          title: "text-red-700",
          value: "text-red-900",
          description: "text-red-600",
        };
      case "purple":
        return {
          bg: "bg-gradient-to-br from-purple-50 to-purple-100",
          border: "border-purple-200",
          title: "text-purple-700",
          value: "text-purple-900",
          description: "text-purple-600",
        };
      case "yellow":
        return {
          bg: "bg-gradient-to-br from-yellow-50 to-yellow-100",
          border: "border-yellow-200",
          title: "text-yellow-700",
          value: "text-yellow-900",
          description: "text-yellow-600",
        };
      case "orange":
        return {
          bg: "bg-gradient-to-br from-orange-50 to-orange-100",
          border: "border-orange-200",
          title: "text-orange-700",
          value: "text-orange-900",
          description: "text-orange-600",
        };
      default:
        return {
          bg: "bg-gradient-to-br from-gray-50 to-gray-100",
          border: "border-gray-200",
          title: "text-gray-700",
          value: "text-gray-900",
          description: "text-gray-600",
        };
    }
  };

  const colors = getColorClasses(colorScheme);

  return (
    <Card className={`${colors.bg} ${colors.border}`}>
      <CardHeader className="pb-3">
        <CardTitle
          className={`text-sm font-medium ${colors.title} flex items-center`}
        >
          {icon}
          <span className="ml-2">{title}</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className={`text-3xl font-bold ${colors.value} mb-1`}>{value}</div>
        <p className={`text-sm ${colors.description}`}>{description}</p>
        {trend && (
          <div className="flex items-center mt-2">
            <div
              className={`text-sm font-medium ${
                trend.isPositive ? "text-green-600" : "text-red-600"
              }`}
            >
              {trend.isPositive ? "↗" : "↘"} {Math.abs(trend.value)}%
            </div>
            <div className="text-xs text-gray-500 ml-2">{trend.label}</div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AnalyticsStatCard;

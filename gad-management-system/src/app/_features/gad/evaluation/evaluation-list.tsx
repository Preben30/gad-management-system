import { Plus, FileBarChart, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";

export function EvaluationList() {
  const navigate = useNavigate();

  // Mock data
  const evaluations = [
    {
      id: 1,
      referenceNumber: "EVAL-2025-Q1-001",
      reportTitle: "Q1 2025 GAD Implementation Evaluation",
      reportType: "QuarterlyEvaluation",
      evaluationPeriod: "Q1 2025",
      year: 2025,
      quarter: 1,
      status: "Published",
      overallRating: 4.2,
      achievementRate: 85.0,
      evaluatedBy: { name: "Dr. Maria Santos" },
    },
    {
      id: 2,
      referenceNumber: "EVAL-2025-ACT-001",
      reportTitle: "Gender Sensitivity Training Evaluation",
      reportType: "ActivityEvaluation",
      evaluationPeriod: "March 2025",
      year: 2025,
      quarter: null,
      status: "Approved",
      overallRating: 4.5,
      achievementRate: 92.0,
      evaluatedBy: { name: "Juan Dela Cruz" },
    },
    {
      id: 3,
      referenceNumber: "EVAL-2025-PLAN-001",
      reportTitle: "Women Empowerment Program Mid-Term Review",
      reportType: "MidTermReview",
      evaluationPeriod: "Jan-Jun 2025",
      year: 2025,
      quarter: null,
      status: "UnderReview",
      overallRating: 4.0,
      achievementRate: 78.0,
      evaluatedBy: { name: "Pedro Reyes" },
    },
  ];

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "outline"> = {
      Draft: "secondary",
      UnderReview: "outline",
      Approved: "default",
      Published: "default",
    };
    return <Badge variant={variants[status] || "default"}>{status}</Badge>;
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 4.5) return "text-green-600 dark:text-green-400";
    if (rating >= 4.0) return "text-blue-600 dark:text-blue-400";
    if (rating >= 3.5) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  const stats = {
    total: evaluations.length,
    avgRating: 4.23,
    avgAchievement: 85.0,
    published: evaluations.filter((e) => e.status === "Published").length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">
            Evaluation Reports
          </h2>
          <p className="text-muted-foreground">
            Assess and evaluate GAD implementation performance
          </p>
        </div>
        <Button
          onClick={() => navigate("/gad/evaluation/new")}
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          Create Evaluation
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Evaluations
            </CardTitle>
            <FileBarChart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Average Rating
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.avgRating.toFixed(2)}/5.0
            </div>
            <p className="text-xs text-muted-foreground">Overall performance</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Achievement Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.avgAchievement}%</div>
            <p className="text-xs text-muted-foreground">Target achievement</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Published</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.published}</div>
            <p className="text-xs text-muted-foreground">Public reports</p>
          </CardContent>
        </Card>
      </div>

      {/* Evaluations Table */}
      <Card>
        <CardHeader>
          <CardTitle>Evaluation Reports</CardTitle>
          <CardDescription>
            View all evaluation and assessment reports
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reference #</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Period</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Achievement</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {evaluations.map((evaluation) => (
                <TableRow
                  key={evaluation.id}
                  className="cursor-pointer hover:bg-muted/50"
                >
                  <TableCell className="font-mono text-sm">
                    {evaluation.referenceNumber}
                  </TableCell>
                  <TableCell>
                    <div className="font-medium max-w-[300px]">
                      {evaluation.reportTitle}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      by {evaluation.evaluatedBy.name}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {evaluation.reportType.replace(/([A-Z])/g, " $1").trim()}
                    </Badge>
                  </TableCell>
                  <TableCell>{evaluation.evaluationPeriod}</TableCell>
                  <TableCell>
                    <div
                      className={`font-semibold ${getRatingColor(
                        evaluation.overallRating
                      )}`}
                    >
                      {evaluation.overallRating.toFixed(1)}/5.0
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">
                      {evaluation.achievementRate}%
                    </div>
                  </TableCell>
                  <TableCell>{getStatusBadge(evaluation.status)}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        navigate(`/gad/evaluation/${evaluation.id}`)
                      }
                    >
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

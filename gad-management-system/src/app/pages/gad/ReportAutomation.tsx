import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  FileText,
  Download,
  Sparkles,
  FileSpreadsheet,
  FileCheck,
  Loader2,
} from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  GenerateReportDialog,
  ReportHistoryTable,
} from "@/app/_features/gad/report-automation/components";
import { Badge } from "@/components/ui/badge";
import { getReportStatistics } from "@/app/_features/gad/report-automation/api";
import { toast } from "sonner";

export default function ReportAutomation() {
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [statistics, setStatistics] = useState({
    total: 0,
    completed: 0,
    failed: 0,
    generating: 0,
  });
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    fetchStatistics();
  }, []);

  const fetchStatistics = async () => {
    try {
      setLoadingStats(true);
      const stats = await getReportStatistics();
      setStatistics(stats);
    } catch (error: any) {
      console.error("Error fetching statistics:", error);
      toast.error("Failed to load statistics");
    } finally {
      setLoadingStats(false);
    }
  };

  const reportTemplates = [
    {
      id: "annual-gpb",
      title: "Annual GAD Plan and Budget (GPB)",
      description:
        "Comprehensive annual plan with budget allocation for all GAD activities",
      icon: FileText,
      format: ["Excel", "PDF"],
      color: "bg-blue-500",
      estimated: "2-3 mins",
    },
    {
      id: "accomplishment",
      title: "GAD Accomplishment Report",
      description: "Summary of completed activities and achieved targets",
      icon: FileCheck,
      format: ["Word", "PDF"],
      color: "bg-green-500",
      estimated: "1-2 mins",
    },
    {
      id: "budget-utilization",
      title: "Budget Utilization Report",
      description: "Detailed breakdown of budget allocation and spending",
      icon: FileSpreadsheet,
      format: ["Excel"],
      color: "bg-purple-500",
      estimated: "1 min",
    },
    {
      id: "quarterly-progress",
      title: "Quarterly Progress Report",
      description: "Status updates and progress tracking for the quarter",
      icon: FileText,
      format: ["Word", "PDF"],
      color: "bg-orange-500",
      estimated: "2 mins",
    },
    {
      id: "activity-implementation",
      title: "Activity Implementation Report",
      description:
        "Detailed report on specific activity implementation and outcomes",
      icon: FileText,
      format: ["Word", "PDF", "Excel"],
      color: "bg-pink-500",
      estimated: "2 mins",
    },
    // {
    //   id: "pcw-format",
    //   title: "PCW-Required Format",
    //   description:
    //     "Philippine Commission on Women (PCW) standard reporting format",
    //   icon: FileSpreadsheet,
    //   format: ["Excel"],
    //   color: "bg-teal-500",
    //   estimated: "3 mins",
    // },
  ];

  const handleSelectTemplate = (templateId: string) => {
    setSelectedTemplate(templateId);
    setIsGenerateDialogOpen(true);
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">
            Report Automation
          </h1>
          <p className="text-muted-foreground">
            Automatically generate GPB reports and formats from your GAD data
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* <Button variant="outline" className="gap-2">
            <Eye className="h-4 w-4" />
            View Templates
          </Button> */}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Reports Generated
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loadingStats ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : (
              <>
                <div className="text-2xl font-bold">{statistics.total}</div>
                <p className="text-xs text-muted-foreground">
                  {statistics.completed} completed
                </p>
              </>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Templates
            </CardTitle>
            <Sparkles className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">5</div>
            <p className="text-xs text-muted-foreground">Available formats</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <FileCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loadingStats ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {statistics.total > 0
                    ? Math.round(
                        (statistics.completed / statistics.total) * 100
                      )
                    : 0}
                  %
                </div>
                <p className="text-xs text-muted-foreground">
                  {statistics.failed} failed
                </p>
              </>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Currently Generating
            </CardTitle>
            <Download className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loadingStats ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {statistics.generating}
                </div>
                <p className="text-xs text-muted-foreground">In progress</p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Content with Tabs */}
      <Tabs defaultValue="templates" className="space-y-4">
        <TabsList>
          <TabsTrigger value="templates">Report Templates</TabsTrigger>
          <TabsTrigger value="history">Generation History</TabsTrigger>
          <TabsTrigger value="scheduled">Scheduled Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="templates" className="space-y-4">
          {/* Template Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {reportTemplates.map((template) => (
              <Card
                key={template.id}
                className="group cursor-pointer hover:shadow-lg transition-all duration-200 hover:border-primary"
                onClick={() => handleSelectTemplate(template.id)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div
                      className={`${template.color} p-3 rounded-lg text-white group-hover:scale-110 transition-transform`}
                    >
                      <template.icon className="h-6 w-6" />
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {template.estimated}
                    </Badge>
                  </div>
                  <CardTitle className="mt-4 text-lg">
                    {template.title}
                  </CardTitle>
                  <CardDescription className="line-clamp-2">
                    {template.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="flex gap-1">
                      {template.format.map((fmt) => (
                        <Badge key={fmt} variant="outline" className="text-xs">
                          {fmt}
                        </Badge>
                      ))}
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="group-hover:bg-primary group-hover:text-white"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectTemplate(template.id);
                      }}
                    >
                      Generate
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <ReportHistoryTable />
        </TabsContent>

        <TabsContent value="scheduled" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Scheduled Reports</CardTitle>
              <CardDescription>
                Automatically generate reports on a recurring schedule
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-muted-foreground">
                <Sparkles className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No scheduled reports yet</p>
                <Button className="mt-4" variant="outline">
                  Create Schedule
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Generate Report Dialog */}
      <Dialog
        open={isGenerateDialogOpen}
        onOpenChange={setIsGenerateDialogOpen}
      >
        <DialogContent className="sm:max-w-[800px]">
          <GenerateReportDialog
            templateId={selectedTemplate}
            onSuccess={() => setIsGenerateDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

import { useState } from "react";
import {
  Plus,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useNavigate } from "react-router-dom";

export function ProposalList() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Mock data
  const proposals = [
    {
      id: 1,
      referenceNumber: "GAD-PROP-2025-001",
      title: "Women Empowerment Program 2025",
      year: 2025,
      status: "Submitted",
      priority: "High",
      totalBudgetRequested: 500000,
      submittedBy: { name: "Maria Santos", office: "Planning Office" },
      submittedAt: "2025-11-05",
      activitiesCount: 4,
    },
    {
      id: 2,
      referenceNumber: "GAD-PROP-2025-002",
      title: "Gender Sensitivity Training Series",
      year: 2025,
      status: "UnderReview",
      priority: "Medium",
      totalBudgetRequested: 250000,
      submittedBy: { name: "Juan Dela Cruz", office: "HRMO" },
      submittedAt: "2025-11-08",
      activitiesCount: 3,
    },
    {
      id: 3,
      referenceNumber: "GAD-PROP-2025-003",
      title: "Community GAD Awareness Campaign",
      year: 2025,
      status: "Draft",
      priority: "Low",
      totalBudgetRequested: 150000,
      submittedBy: { name: "Ana Rodriguez", office: "Information Office" },
      submittedAt: null,
      activitiesCount: 2,
    },
    {
      id: 4,
      referenceNumber: "GAD-PROP-2025-004",
      title: "Skills Development for Women Entrepreneurs",
      year: 2025,
      status: "Approved",
      priority: "High",
      totalBudgetRequested: 750000,
      submittedBy: { name: "Pedro Santos", office: "DOLE" },
      submittedAt: "2025-10-15",
      activitiesCount: 6,
    },
  ];

  const getStatusBadge = (status: string) => {
    const config: Record<string, { variant: any; icon: any; label: string }> = {
      Draft: { variant: "secondary", icon: FileText, label: "Draft" },
      Submitted: { variant: "default", icon: Clock, label: "Submitted" },
      UnderReview: { variant: "default", icon: Clock, label: "Under Review" },
      RevisionRequested: {
        variant: "outline",
        icon: FileText,
        label: "Revision Requested",
      },
      Approved: { variant: "default", icon: CheckCircle, label: "Approved" },
      Rejected: { variant: "destructive", icon: XCircle, label: "Rejected" },
    };
    const { variant, icon: Icon, label } = config[status];
    return (
      <Badge variant={variant} className="gap-1">
        <Icon className="h-3 w-3" />
        {label}
      </Badge>
    );
  };

  const getPriorityBadge = (priority: string) => {
    const variants: Record<string, "default" | "destructive" | "outline"> = {
      Critical: "destructive",
      High: "default",
      Medium: "outline",
      Low: "outline",
    };
    return <Badge variant={variants[priority]}>{priority}</Badge>;
  };

  const filteredProposals = proposals.filter((proposal) => {
    const matchesSearch =
      proposal.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      proposal.referenceNumber
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || proposal.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: proposals.length,
    draft: proposals.filter((p) => p.status === "Draft").length,
    submitted: proposals.filter(
      (p) => p.status === "Submitted" || p.status === "UnderReview"
    ).length,
    approved: proposals.filter((p) => p.status === "Approved").length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">GAD Proposals</h2>
          <p className="text-muted-foreground">
            Create and manage GAD proposal submissions
          </p>
        </div>
        <Button
          onClick={() => navigate("/gad/proposals/new")}
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          Create Proposal
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Proposals
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Drafts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.draft}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Under Review</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.submitted}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.approved}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Proposal Directory</CardTitle>
          <CardDescription>Browse and filter GAD proposals</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by title or reference number..."
                className="pl-8"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Draft">Draft</SelectItem>
                <SelectItem value="Submitted">Submitted</SelectItem>
                <SelectItem value="UnderReview">Under Review</SelectItem>
                <SelectItem value="Approved">Approved</SelectItem>
                <SelectItem value="Rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Proposals Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reference #</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Submitted By</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead className="text-right">Budget Requested</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Activities</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProposals.map((proposal) => (
                <TableRow
                  key={proposal.id}
                  className="cursor-pointer hover:bg-muted/50"
                >
                  <TableCell className="font-mono text-sm">
                    {proposal.referenceNumber}
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{proposal.title}</div>
                    <div className="text-sm text-muted-foreground">
                      FY {proposal.year}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>{proposal.submittedBy.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {proposal.submittedBy.office}
                    </div>
                  </TableCell>
                  <TableCell>{getPriorityBadge(proposal.priority)}</TableCell>
                  <TableCell className="text-right font-semibold">
                    ₱{proposal.totalBudgetRequested.toLocaleString()}
                  </TableCell>
                  <TableCell>{getStatusBadge(proposal.status)}</TableCell>
                  <TableCell>{proposal.activitiesCount} activities</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => navigate(`/gad/proposals/${proposal.id}`)}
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

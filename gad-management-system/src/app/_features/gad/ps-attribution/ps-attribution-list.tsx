import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Eye, Loader2, Trash2, Edit } from "lucide-react";
import { usePSAttributionStore } from "./store";
import { PSAttribution, PSAttributionStatus } from "./types";
import { AddPSAttributionDialog } from "./add-ps-attribution-dialog";
import { EditPSAttributionDialog } from "./edit-ps-attribution-dialog";
import { QuickStatusChange } from "./quick-status-change";
import { ViewPSAttributionDialog } from "./view-ps-attribution-dialog";
import { DateRangeFilter } from "@/components/date-range-filter";

export function PSAttributionList() {
  const {
    attributions,
    statistics,
    isLoading,
    error,
    fetchAttributions,
    fetchStatistics,
    deleteAttribution,
    setFilters,
  } = usePSAttributionStore();

  const [statusFilter, setStatusFilter] = useState<PSAttributionStatus | "all">(
    "all"
  );
  const [typeFilter, setTypeFilter] = useState<"all" | "activity" | "event">(
    "all"
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [selectedAttribution, setSelectedAttribution] =
    useState<PSAttribution | null>(null);

  useEffect(() => {
    fetchAttributions();
    fetchStatistics();
  }, [fetchAttributions, fetchStatistics]);

  // Apply filters
  useEffect(() => {
    const filters: any = {};
    if (statusFilter !== "all") {
      filters.status = statusFilter;
    }
    if (typeFilter !== "all") {
      filters.isEventBased = typeFilter === "event";
    }
    setFilters(filters);
  }, [statusFilter, typeFilter, setFilters]);

  // Filter attributions by search term and date range
  const filteredAttributions = attributions.filter((attr) => {
    // Search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      const personnelName =
        `${attr.personnel.firstName} ${attr.personnel.lastName}`.toLowerCase();
      const activityName = attr.gadActivity?.activity?.toLowerCase() || "";
      const matchesSearch =
        personnelName.includes(searchLower) ||
        activityName.includes(searchLower);
      if (!matchesSearch) return false;
    }

    // Date range filter (using periodStart)
    if (startDate || endDate) {
      const attrDate = new Date(attr.periodStart);
      if (startDate && attrDate < new Date(startDate)) return false;
      if (endDate) {
        const endDateTime = new Date(endDate);
        endDateTime.setHours(23, 59, 59, 999);
        if (attrDate > endDateTime) return false;
      }
    }

    return true;
  });

  const handleView = (attribution: PSAttribution) => {
    setSelectedAttribution(attribution);
    setShowViewDialog(true);
  };

  const handleEdit = (attribution: PSAttribution) => {
    setSelectedAttribution(attribution);
    setShowEditDialog(true);
  };

  const handleEditSuccess = () => {
    fetchAttributions();
    fetchStatistics();
  };

  const handleStatusChangeSuccess = () => {
    fetchAttributions();
    fetchStatistics();
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this PS attribution?")) {
      return;
    }
    try {
      await deleteAttribution(id);
      alert("PS attribution deleted successfully");
    } catch (error) {
      alert("Failed to delete PS attribution");
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (error) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center text-red-500">
            <p>Error: {error}</p>
            <Button onClick={() => fetchAttributions()} className="mt-4">
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      {statistics && (
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Total Attributions</CardDescription>
              <CardTitle className="text-3xl">
                {statistics.totalAttributions}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Active</CardDescription>
              <CardTitle className="text-3xl text-green-600">
                {statistics.activeAttributions}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Total Monthly Cost</CardDescription>
              <CardTitle className="text-3xl">
                ₱{statistics.totalMonthlyCost.toLocaleString()}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Avg Allocation</CardDescription>
              <CardTitle className="text-3xl">
                {statistics.averageAllocationRate.toFixed(1)}%
              </CardTitle>
            </CardHeader>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>PS Attributions</CardTitle>
              <CardDescription>
                All personnel services attributions for GAD activities
              </CardDescription>
            </div>
            <div className="flex gap-2">
              {/* <Button onClick={() => setShowAddDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Attribution
              </Button> */}
            </div>
          </div>

          {/* Filters */}
          <div className="flex gap-4 mt-4">
            <div className="flex-1">
              <Input
                placeholder="Search personnel or activity..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <DateRangeFilter
              startDate={startDate}
              endDate={endDate}
              onStartDateChange={setStartDate}
              onEndDateChange={setEndDate}
              label="Period Date"
            />
            <Select
              value={typeFilter}
              onValueChange={(value: any) => setTypeFilter(value)}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="activity">Activity-Based</SelectItem>
                <SelectItem value="event">Event-Based</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={statusFilter}
              onValueChange={(value: any) => setStatusFilter(value)}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
            </div>
          ) : filteredAttributions.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p>No PS attributions found</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Personnel</TableHead>
                  <TableHead>Activity/Type</TableHead>
                  <TableHead>Period</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead className="text-right">Allocation/Hours</TableHead>
                  <TableHead className="text-right">
                    Cost/Compensation
                  </TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAttributions.map((attr) => (
                  <TableRow key={attr.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">
                          {attr.personnel.firstName} {attr.personnel.lastName}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {attr.personnel.email}
                        </div>
                        {attr.personnel.roleName && (
                          <div className="text-xs text-muted-foreground">
                            {attr.personnel.roleName}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {attr.isEventBased ? (
                        <div>
                          <Badge variant="secondary" className="mb-1">
                            Event-Based
                          </Badge>
                          <div className="text-xs text-muted-foreground">
                            Auto-created from attendance
                          </div>
                        </div>
                      ) : attr.gadActivity ? (
                        <div className="max-w-[200px]">
                          <div className="font-medium truncate">
                            {attr.gadActivity.activity}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {attr.gadActivity.gadPlanTitle}
                          </div>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">N/A</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div>{formatDate(attr.periodStart)}</div>
                        <div className="text-muted-foreground">to</div>
                        <div>{formatDate(attr.periodEnd)}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{attr.role}</Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {attr.isEventBased ? (
                        <div>
                          <div className="font-semibold">
                            {attr.hoursWorked || 0}h
                          </div>
                          <div className="text-xs text-muted-foreground">
                            @ ₱{attr.hourlyRate?.toLocaleString() || 0}/hr
                          </div>
                        </div>
                      ) : (
                        <div>{attr.allocationRate.toFixed(1)}%</div>
                      )}
                    </TableCell>
                    <TableCell className="text-right font-semibold">
                      {attr.isEventBased ? (
                        <div>
                          <div className="text-primary">
                            ₱{attr.totalCompensation?.toLocaleString() || 0}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            total
                          </div>
                        </div>
                      ) : (
                        <div>₱{attr.monthlyCost.toLocaleString()}</div>
                      )}
                    </TableCell>
                    <TableCell>
                      <QuickStatusChange
                        attributionId={attr.id}
                        currentStatus={attr.status}
                        onSuccess={handleStatusChangeSuccess}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={() => handleView(attr)}
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={() => handleEdit(attr)}
                          title="Edit Attribution"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                          onClick={() => handleDelete(attr.id)}
                          title="Delete Attribution"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Add PS Attribution Dialog */}
      <AddPSAttributionDialog
        open={showAddDialog}
        onOpenChange={setShowAddDialog}
      />

      {/* View PS Attribution Dialog */}
      <ViewPSAttributionDialog
        open={showViewDialog}
        onOpenChange={setShowViewDialog}
        attribution={selectedAttribution}
      />

      {/* Edit PS Attribution Dialog */}
      <EditPSAttributionDialog
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        attribution={selectedAttribution}
        onSuccess={handleEditSuccess}
      />
    </div>
  );
}

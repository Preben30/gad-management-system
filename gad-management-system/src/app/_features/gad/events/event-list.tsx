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
import {
  Eye,
  Plus,
  Loader2,
  Trash2,
  Edit,
  Users,
  UserPlus,
  Link2,
  Copy,
} from "lucide-react";
import { useEventStore } from "./store";
import { Event, EventStatus } from "./types";
import { AddEventDialog } from "./add-event-dialog";
import { EditEventDialog } from "./edit-event-dialog";
import { ViewEventDialog } from "./view-event-dialog";

import { useEventAttendanceStore } from "@/app/_features/gad/event-attendance";
import { EventAttendeesDialog } from "./event-attendees-dialog";
import { DateRangeFilter } from "@/components/date-range-filter";

export function EventList() {
  const {
    events,
    statistics,
    isLoading,
    error,
    fetchEvents,
    fetchStatistics,
    deleteEvent,
    setFilters,
  } = useEventStore();

  const { registerForEvent } = useEventAttendanceStore();

  const [statusFilter, setStatusFilter] = useState<EventStatus | "all">("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [showAttendeesDialog, setShowAttendeesDialog] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

  useEffect(() => {
    fetchEvents();
    fetchStatistics();
  }, [fetchEvents, fetchStatistics]);

  // Apply filters
  useEffect(() => {
    const filters: any = {};
    if (statusFilter !== "all") {
      filters.status = statusFilter;
    }
    setFilters(filters);
  }, [statusFilter, setFilters]);

  // Filter events by search term and date range
  const filteredEvents = events.filter((event) => {
    // Search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch =
        event.title.toLowerCase().includes(searchLower) ||
        event.location.toLowerCase().includes(searchLower);
      if (!matchesSearch) return false;
    }

    // Date range filter
    if (startDate || endDate) {
      const eventDate = new Date(event.startDateTime);
      if (startDate && eventDate < new Date(startDate)) return false;
      if (endDate) {
        const endDateTime = new Date(endDate);
        endDateTime.setHours(23, 59, 59, 999);
        if (eventDate > endDateTime) return false;
      }
    }

    return true;
  });

  const handleView = (event: Event) => {
    setSelectedEvent(event);
    setShowViewDialog(true);
  };

  const handleEdit = (event: Event) => {
    setSelectedEvent(event);
    setShowEditDialog(true);
  };

  const handleViewAttendees = (event: Event) => {
    setSelectedEvent(event);
    setShowAttendeesDialog(true);
  };

  const handleRegister = async (eventId: number) => {
    if (!confirm("Register for this event?")) return;

    try {
      await registerForEvent({ eventId });
      alert("Successfully registered for event!");
      // Refresh both events and statistics to update counts
      await fetchEvents();
      await fetchStatistics();
    } catch (error: any) {
      alert(error.response?.data?.message || "Failed to register for event");
    }
  };

  const handleCopyRegistrationLink = (event: Event) => {
    if (!event.registrationLink) return;
    
    const baseUrl = window.location.origin;
    const fullUrl = `${baseUrl}/register/${event.registrationLink}`;
    
    navigator.clipboard.writeText(fullUrl).then(() => {
      alert(`Registration link copied to clipboard!\n${fullUrl}`);
    }).catch(() => {
      alert("Failed to copy link");
    });
  };

  const handleDelete = async (id: number) => {
    if (
      !confirm(
        "Are you sure you want to delete this event? This will also delete all attendance records."
      )
    ) {
      return;
    }
    try {
      await deleteEvent(id);
      alert("Event deleted successfully");
    } catch (error) {
      alert("Failed to delete event");
    }
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusBadge = (status: EventStatus) => {
    const variants: Record<EventStatus, any> = {
      Scheduled: "default",
      Ongoing: "secondary",
      Completed: "outline",
      Cancelled: "destructive",
    };
    return <Badge variant={variants[status]}>{status}</Badge>;
  };

  if (error) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center text-red-500">
            <p>Error: {error}</p>
            <Button onClick={() => fetchEvents()} className="mt-4">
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
              <CardDescription>Total Events</CardDescription>
              <CardTitle className="text-3xl">
                {statistics.totalEvents}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Scheduled</CardDescription>
              <CardTitle className="text-3xl text-blue-600">
                {statistics.scheduledEvents}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Ongoing</CardDescription>
              <CardTitle className="text-3xl text-orange-600">
                {statistics.ongoingEvents}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Completed</CardDescription>
              <CardTitle className="text-3xl text-green-600">
                {statistics.completedEvents}
              </CardTitle>
            </CardHeader>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>GAD Events</CardTitle>
              <CardDescription>
                Manage GAD events and track attendance
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => setShowAddDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Event
              </Button>
            </div>
          </div>

          {/* Filters */}
          <div className="flex gap-4 mt-4">
            <div className="flex-1">
              <Input
                placeholder="Search events..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <DateRangeFilter
              startDate={startDate}
              endDate={endDate}
              onStartDateChange={setStartDate}
              onEndDateChange={setEndDate}
              label="Event Date"
            />
            <Select
              value={statusFilter}
              onValueChange={(value: any) => setStatusFilter(value)}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Scheduled">Scheduled</SelectItem>
                <SelectItem value="Ongoing">Ongoing</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
                <SelectItem value="Cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p>No events found</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Event</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Schedule</TableHead>
                  <TableHead className="text-right">Duration</TableHead>
                  <TableHead className="text-right">Attendees</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEvents.map((event) => (
                  <TableRow key={event.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{event.title}</div>
                        {event.description && (
                          <div className="text-sm text-muted-foreground truncate max-w-[300px]">
                            {event.description}
                          </div>
                        )}
                        {event.allowGuestRegistration && event.registrationLink && (
                          <div className="flex items-center gap-1 mt-1">
                            <Link2 className="h-3 w-3 text-blue-600" />
                            <span className="text-xs text-blue-600">Guest registration enabled</span>
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{event.location}</TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div>{formatDateTime(event.startDateTime)}</div>
                        <div className="text-muted-foreground">to</div>
                        <div>{formatDateTime(event.endDateTime)}</div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {event.durationHours}h
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">
                          {event.attendanceCount || 0}
                        </span>
                        {event.maxAttendees && (
                          <span className="text-muted-foreground">
                            / {event.maxAttendees}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(event.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={() => handleView(event)}
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={() => handleViewAttendees(event)}
                          title="View Attendees"
                        >
                          <Users className="h-4 w-4" />
                        </Button>
                        {event.allowGuestRegistration && event.registrationLink && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 text-blue-600 hover:text-blue-700"
                            onClick={() => handleCopyRegistrationLink(event)}
                            title="Copy Guest Registration Link"
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 px-2"
                          onClick={() => handleRegister(event.id)}
                          title="Register for Event"
                        >
                          <UserPlus className="h-4 w-4 mr-1" />
                          Register
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={() => handleEdit(event)}
                          title="Edit Event"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                          onClick={() => handleDelete(event.id)}
                          title="Delete Event"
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

      {/* Dialogs */}
      <AddEventDialog open={showAddDialog} onOpenChange={setShowAddDialog} />

      <ViewEventDialog
        open={showViewDialog}
        onOpenChange={setShowViewDialog}
        event={selectedEvent}
      />

      <EditEventDialog
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        event={selectedEvent}
        onSuccess={() => {
          fetchEvents();
          fetchStatistics();
        }}
      />

      <EventAttendeesDialog
        open={showAttendeesDialog}
        onOpenChange={setShowAttendeesDialog}
        event={selectedEvent}
      />
    </div>
  );
}

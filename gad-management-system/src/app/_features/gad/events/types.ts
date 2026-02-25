// API Response wrapper
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  error?: any;
}

// Enums
export type EventStatus = "Scheduled" | "Ongoing" | "Completed" | "Cancelled";

// Related entities
export interface EventCreator {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

export interface GadPlanInfo {
  id: number;
  title: string;
  year: number;
}

export interface GadActivityInfo {
  id: number;
  activity: string;
  gadPlanId: number;
}

// Main Event entity
export interface Event {
  id: number;
  title: string;
  description: string | null;
  gadPlanId: number | null;
  gadActivityId: number | null;
  location: string;
  startDateTime: string; // ISO 8601 datetime
  endDateTime: string; // ISO 8601 datetime
  durationHours: number; // Auto-calculated
  maxAttendees: number | null;
  status: EventStatus;
  remarks: string | null;
  allowGuestRegistration?: boolean; // Enable public guest registration
  registrationLink?: string | null; // Custom registration link slug
  createdBy: number;
  createdAt: string; // ISO 8601 datetime
  updatedAt: string; // ISO 8601 datetime
  creator?: EventCreator;
  gadPlan?: GadPlanInfo;
  gadActivity?: GadActivityInfo;
  attendanceCount?: number; // Total registrations (Registered + Attended)
  attendedCount?: number; // Only Attended
}

// Request types
export interface CreateEventRequest {
  title: string;
  description?: string;
  gadPlanId?: number;
  gadActivityId?: number;
  location: string;
  startDateTime: string; // ISO 8601 datetime
  endDateTime: string; // ISO 8601 datetime
  maxAttendees?: number;
  status?: EventStatus;
  remarks?: string;
  allowGuestRegistration?: boolean;
  registrationLink?: string;
}

export interface UpdateEventRequest {
  title?: string;
  description?: string;
  gadPlanId?: number;
  gadActivityId?: number;
  location?: string;
  startDateTime?: string;
  endDateTime?: string;
  maxAttendees?: number;
  status?: EventStatus;
  remarks?: string;
  allowGuestRegistration?: boolean;
  registrationLink?: string;
}

// Filter types
export interface EventFilters {
  status?: EventStatus;
  gadPlanId?: number;
  gadActivityId?: number;
  startDateFrom?: string;
  startDateTo?: string;
  createdBy?: number;
}

// Statistics
export interface EventStatistics {
  totalEvents: number;
  scheduledEvents: number;
  ongoingEvents: number;
  completedEvents: number;
  cancelledEvents: number;
  totalAttendees: number;
  averageAttendance: number;
}

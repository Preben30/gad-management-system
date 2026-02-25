// API Response wrapper
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  error?: any;
}

// Enums
export type AttendanceStatus =
  | "Registered"
  | "Attended"
  | "Absent"
  | "Cancelled";

// Related entities
export interface EventInfo {
  id: number;
  title: string;
  location: string;
  startDateTime: string;
  endDateTime: string;
  durationHours: number;
  status: string;
}

export interface UserInfo {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

// Main Event Attendance entity
export interface EventAttendance {
  id: number;
  eventId: number;
  userId: number | null;
  isGuest?: boolean; // True for guest attendees, false/undefined for personnel
  guestName?: string | null; // Guest full name
  guestEmail?: string | null; // Guest email address
  guestPhone?: string | null; // Guest phone number
  guestOrganization?: string | null; // Guest organization
  status: AttendanceStatus;
  hoursAttended: number | null;
  hourlyRate?: number;
  totalCompensation?: number;
  psAttributionCreated?: boolean;
  role: string | null;
  remarks: string | null;
  markedAt: string | null; // ISO 8601 datetime - when attendance was marked
  markedBy: number | null;
  createdAt: string; // ISO 8601 datetime - when registered
  updatedAt: string; // ISO 8601 datetime
  event?: EventInfo;
  user?: UserInfo;
}

// Request types
export interface RegisterEventRequest {
  eventId: number;
}

export interface MarkAttendanceRequest {
  eventId: number;
  hourlyRate: number;
}

export interface UpdateAttendanceRequest {
  status?: AttendanceStatus;
  remarks?: string;
}

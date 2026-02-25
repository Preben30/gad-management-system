// API Response wrapper
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  error?: any;
}

// Enums
export type PSAttributionStatus = "Active" | "Inactive" | "Completed";

// Related entities
export interface Personnel {
  id: number;
  firstName: string;
  middleName: string | null;
  lastName: string;
  email: string;
  roleName: string | null;
}

export interface GadActivityInfo {
  id: number;
  activity: string;
  gadPlanId: number;
  budget: number;
  gadPlanTitle: string;
}

// Main PS Attribution entity
export interface PSAttribution {
  id: number;
  personnelId: number;
  gadActivityId: number | null; // Optional for event-based PS
  eventAttendanceId: number | null; // For event-based PS
  periodStart: string; // ISO 8601 datetime
  periodEnd: string; // ISO 8601 datetime
  role: string;
  allocationRate: number; // Percentage 0-100
  monthlyCost: number;
  remarks: string | null;
  status: PSAttributionStatus;
  isEventBased: boolean; // true for event-based, false for activity-based
  hoursWorked: number | null; // For event-based PS
  hourlyRate: number | null; // For event-based PS
  totalCompensation: number | null; // For event-based PS (hoursWorked × hourlyRate)
  createdAt: string; // ISO 8601 datetime
  updatedAt: string; // ISO 8601 datetime
  personnel: Personnel;
  gadActivity: GadActivityInfo | null; // Optional for event-based PS
}

// Request types
export interface CreatePSAttributionRequest {
  personnelId: number;
  gadActivityId?: number; // Optional - required for activity-based
  eventAttendanceId?: number; // Optional - for event-based (auto-created)
  periodStart: string; // ISO 8601 datetime
  periodEnd: string; // ISO 8601 datetime
  role: string;
  allocationRate: number; // 0-100
  monthlyCost: number;
  remarks?: string;
  status?: PSAttributionStatus;
  isEventBased?: boolean; // Defaults to false (activity-based)
  hoursWorked?: number; // For event-based
  hourlyRate?: number; // For event-based
  totalCompensation?: number; // Auto-calculated for event-based
}

export interface UpdatePSAttributionRequest {
  personnelId?: number;
  gadActivityId?: number;
  eventAttendanceId?: number;
  periodStart?: string;
  periodEnd?: string;
  role?: string;
  allocationRate?: number;
  monthlyCost?: number;
  remarks?: string;
  status?: PSAttributionStatus;
  isEventBased?: boolean;
  hoursWorked?: number;
  hourlyRate?: number;
  totalCompensation?: number;
}

// Filter types
export interface PSAttributionFilters {
  personnelId?: number;
  gadActivityId?: number;
  status?: PSAttributionStatus;
  isEventBased?: boolean; // Filter by type (true = event-based, false = activity-based)
  periodStartFrom?: string;
  periodStartTo?: string;
  periodEndFrom?: string;
  periodEndTo?: string;
  minAllocationRate?: number;
  maxAllocationRate?: number;
  minMonthlyCost?: number;
  maxMonthlyCost?: number;
}

// Statistics
export interface PSAttributionStatistics {
  totalAttributions: number;
  activeAttributions: number;
  inactiveAttributions: number;
  completedAttributions: number;
  totalMonthlyCost: number;
  averageAllocationRate: number;
  personnelCount: number;
  activityCount: number;
}

// Validation error
export interface ValidationError {
  field: string;
  message: string;
}

// API Response wrapper
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  error?: any;
}

// Enums
export type ActivityStatus = "Pending" | "Completed" | "Rejected" | "Canceled";
export type FocusType = "Client_Focused" | "Organization_Focused";

// Related entities
export interface GadPlan {
  id: number;
  title: string;
  description: string;
  year: number;
  status: string;
  createdBy: number;
}

export interface BudgetSource {
  id: number;
  name: string;
}

export interface OfficeUnit {
  id: number;
  name: string;
  type: string;
}

export interface Agency {
  id: number;
  name: string;
}

export interface ResponsibleOfficeUnit {
  gadActivityId: number;
  officeUnitId: number;
  officeUnit: OfficeUnit;
}

export interface RelevantAgency {
  gadActivityId: number;
  agencyId: number;
  agency: Agency;
}

// Main GAD Activity entity
export interface GadActivity {
  id: number;
  gadPlanId: number;
  activity: string;
  gadIssueOrMandates?: string;
  indicatorTarget?: string;
  objective?: string;
  timeline?: string;
  budget: number;
  budgetSourceId?: number;
  aiGenerated: boolean;
  status: ActivityStatus;
  focusType: FocusType;
  relevantLguProgramOrProject?: string;
  createdAt: string;
  updatedAt: string;
  gadPlan?: GadPlan;
  budgetSource?: BudgetSource;
  responsibleOfficeUnits?: ResponsibleOfficeUnit[];
  relevantAgencies?: RelevantAgency[];
}

// Request types
export interface CreateGadActivityRequest {
  gadPlanId: number;
  activity: string;
  gadIssueOrMandates?: string;
  indicatorTarget?: string;
  objective?: string;
  timeline?: string;
  budget: number;
  budgetSourceId?: number;
  status?: ActivityStatus;
  focusType?: FocusType;
  relevantLguProgramOrProject?: string;
  responsibleOfficeUnitIds: number[];
  relevantAgencyIds: number[];
}

export interface UpdateGadActivityRequest {
  gadPlanId?: number;
  activity?: string;
  gadIssueOrMandates?: string;
  indicatorTarget?: string;
  objective?: string;
  timeline?: string;
  budget?: number;
  budgetSourceId?: number;
  aiGenerated?: boolean;
  status?: ActivityStatus;
  focusType?: FocusType;
  relevantLguProgramOrProject?: string;
  responsibleOfficeUnitIds?: number[];
  relevantAgencyIds?: number[];
}

// AI Generation types - V1 (Structured)
export interface GenerateOneAIActivityRequest {
  gadPlanId: number;
  gadIssueOrMandates: string;
  objective: string;
}

export interface GenerateMultipleAIActivitiesRequest {
  gadPlanId: number;
  numberOfItems: number;
  gadIssueOrMandates: string;
  objective: string;
}

// AI Generation types - V2 (Prompt-based)
export interface GenerateActivityV2Request {
  gadPlanId: number;
  prompt: string;
}

export interface GenerateMultipleActivitiesV2Request {
  gadPlanId: number;
  numberOfItems: number;
  prompt: string;
}

export interface AIGeneratedActivity {
  activity: string;
  gadIssueOrMandates: string;
  indicator_target: string;
  objective: string;
  budget: number;
  aiGenerated: boolean;
  status: ActivityStatus;
  focusType: FocusType;
  relevantLguProgramOrProject?: string;
}

// Validation error
export interface ValidationError {
  field: string;
  message: string;
}

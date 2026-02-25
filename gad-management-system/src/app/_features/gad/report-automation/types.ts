// Report Types
export type ReportType =
  | "annual_plan"
  | "accomplishment"
  | "budget_utilization"
  | "quarterly_progress"
  | "activity_implementation";
export type ReportFormat = "excel" | "pdf" | "word";
export type PlanStatus =
  | "Draft"
  | "ForApproval"
  | "Approved"
  | "ReturnForImprovement";
export type ActivityStatus = "Completed" | "Pending" | "Rejected" | "Canceled";
export type FocusType =
  | "ClientFocusedOutput"
  | "OrganizationFocusedOutput"
  | "ServiceDelivery";
export type Quarter = 1 | 2 | 3 | 4;

// API Response Wrapper
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// Request Types
export interface GenerateReportRequest {
  reportType: ReportType;
  year?: number;
  startDate?: string;
  endDate?: string;
  includeActivities?: boolean;
  includeBudgetDetails?: boolean;
  includeProgressIndicators?: boolean;
  includeChartsData?: boolean;
  gadPlanIds?: number[];
  status?: PlanStatus[];
}

export interface GenerateAnnualPlanRequest {
  year?: number;
  startDate?: string;
  endDate?: string;
  includeActivities?: boolean;
  includeBudgetDetails?: boolean;
  includeProgressIndicators?: boolean;
  includeChartsData?: boolean;
  gadPlanIds?: number[];
  status?: PlanStatus[];
}

export interface GenerateAccomplishmentRequest {
  year?: number;
  startDate?: string;
  endDate?: string;
  includeActivities?: boolean;
  includeBudgetDetails?: boolean;
  includeProgressIndicators?: boolean;
  includeChartsData?: boolean;
  gadPlanIds?: number[];
}

export interface GenerateBudgetUtilizationRequest {
  year?: number;
  startDate?: string;
  endDate?: string;
  includeActivities?: boolean;
  includeBudgetDetails?: boolean;
  includeProgressIndicators?: boolean;
  includeChartsData?: boolean;
  gadPlanIds?: number[];
  status?: PlanStatus[];
}

export interface GenerateQuarterlyProgressRequest {
  year: number;
  quarter: Quarter;
  includeActivities?: boolean;
  includeBudgetDetails?: boolean;
  includeProgressIndicators?: boolean;
  includeChartsData?: boolean;
  gadPlanIds?: number[];
  status?: PlanStatus[];
}

export interface GenerateActivityImplementationRequest {
  year?: number;
  startDate?: string;
  endDate?: string;
  includeActivities?: boolean;
  includeBudgetDetails?: boolean;
  includeProgressIndicators?: boolean;
  includeChartsData?: boolean;
  gadPlanIds?: number[];
  activityIds?: number[];
  focusType?: FocusType[];
  status?: ActivityStatus[];
}

// Response Data Types
export interface BudgetSource {
  id: number;
  name: string;
  description?: string;
}

export interface OfficeUnit {
  id: number;
  name: string;
  type: "Office" | "Unit";
}

export interface Agency {
  id: number;
  name: string;
}

export interface ResponsibleOfficeUnit {
  officeUnit: OfficeUnit;
}

export interface RelevantAgency {
  agency: Agency;
}

export interface Activity {
  id: number;
  title: string;
  description?: string;
  budget: number;
  startDate: string;
  endDate: string;
  focusType: FocusType;
  status: ActivityStatus;
  budgetSource?: BudgetSource;
  responsibleOfficeUnits?: ResponsibleOfficeUnit[];
  relevantAgencies?: RelevantAgency[];
}

export interface GADBudgetPlan {
  id: number;
  totalAmount: number;
  remarks?: string;
}

export interface GADPlan {
  id: number;
  title: string;
  description?: string;
  year: number;
  status: PlanStatus;
  createdBy: string;
  createdAt: string;
  totalBudget: number;
  activityCount: number;
  gadBudgetPlan?: GADBudgetPlan;
  activities?: Activity[];
}

export interface AccomplishmentPlan extends GADPlan {
  approvedBy?: string;
  approvalDate?: string;
  completedActivities: number;
  completionRate: number;
}

// Chart Data Types
export interface BudgetByStatus {
  status: PlanStatus;
  budget: number;
}

export interface ActivitiesByFocusType {
  focusType: FocusType;
  count: number;
}

export interface StatusBreakdown {
  status: PlanStatus;
  count: number;
}

export interface ActivityStatusBreakdown {
  status: ActivityStatus;
  count: number;
}

export interface CompletionByMonth {
  month: string;
  count: number;
}

export interface AnnualPlanChartsData {
  budgetByStatus: BudgetByStatus[];
  activitiesByFocusType: ActivitiesByFocusType[];
  statusBreakdown: StatusBreakdown[];
}

export interface AccomplishmentChartsData {
  activityStatusBreakdown: ActivityStatusBreakdown[];
  completionByMonth: CompletionByMonth[];
  overallCompletionRate: string;
}

// Report Summary Types
export interface AnnualPlanSummary {
  totalPlans: number;
  totalBudget: number;
  totalActivities: number;
  statusBreakdown: Record<PlanStatus, number>;
}

export interface AccomplishmentSummary {
  totalApprovedPlans: number;
  totalBudgetAllocated: number;
  totalActivities: number;
  totalActivitiesCompleted: number;
  overallCompletionRate: string;
  activityStatusBreakdown: Record<ActivityStatus, number>;
}

export interface BudgetUtilizationSummary {
  totalBudgetAllocated: number;
  totalBudgetUtilized: number;
  utilizationRate: string;
  totalPlans: number;
  totalActivities: number;
  budgetByStatus: Record<PlanStatus, number>;
}

export interface QuarterlyProgressSummary {
  totalPlans: number;
  totalActivities: number;
  completedActivities: number;
  pendingActivities: number;
  delayedActivities: number;
  totalBudget: number;
  budgetUtilized: number;
  quarterlyCompletionRate: string;
}

export interface ActivityImplementationSummary {
  totalActivities: number;
  completedActivities: number;
  pendingActivities: number;
  rejectedActivities: number;
  canceledActivities: number;
  totalBudget: number;
  budgetUtilized: number;
  implementationRate: string;
}

// Report Response Types
export interface ReportFilters {
  startDate?: string;
  endDate?: string;
  year?: number;
  status?: PlanStatus[];
}

export interface AnnualPlanReportData {
  reportType: "annual_plan";
  generatedAt: string;
  filters: ReportFilters;
  summary: AnnualPlanSummary;
  plans: GADPlan[];
  chartsData?: AnnualPlanChartsData;
}

export interface AccomplishmentReportData {
  reportType: "accomplishment";
  generatedAt: string;
  filters: ReportFilters;
  summary: AccomplishmentSummary;
  accomplishments: AccomplishmentPlan[];
  chartsData?: AccomplishmentChartsData;
}

export interface BudgetUtilizationReportData {
  reportType: "budget_utilization";
  generatedAt: string;
  filters: ReportFilters;
  summary: BudgetUtilizationSummary;
  budgetBreakdown: GADPlan[];
  chartsData?: any;
}

export interface QuarterlyProgressReportData {
  reportType: "quarterly_progress";
  generatedAt: string;
  filters: ReportFilters & { quarter: Quarter; quarterName: string };
  summary: QuarterlyProgressSummary;
  progressByMonth: any[];
  plans: GADPlan[];
  chartsData?: any;
}

export interface ActivityImplementationReportData {
  reportType: "activity_implementation";
  generatedAt: string;
  filters: ReportFilters;
  summary: ActivityImplementationSummary;
  activities: Activity[];
  chartsData?: any;
}

export type ReportData =
  | AnnualPlanReportData
  | AccomplishmentReportData
  | BudgetUtilizationReportData
  | QuarterlyProgressReportData
  | ActivityImplementationReportData;

// Report History Types
export type ReportHistoryStatus = "Generating" | "Completed" | "Failed";

export interface ReportGenerator {
  id: number;
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
}

export interface ReportHistory {
  id: number;
  reportName: string;
  reportType: ReportType;
  format: ReportFormat;
  status: ReportHistoryStatus;
  filePath?: string | null;
  fileSize?: number | null;
  filters?: string | null;
  generatedBy: number;
  errorMessage?: string | null;
  createdAt: string;
  updatedAt: string;
  downloadAt?: string | null;
  generator: ReportGenerator;
}

export interface ReportHistoryFilters {
  reportType?: ReportType;
  format?: ReportFormat;
  status?: ReportHistoryStatus;
  generatedBy?: number;
  startDate?: string;
  endDate?: string;
}

export interface ReportStatistics {
  total: number;
  completed: number;
  failed: number;
  generating: number;
}

export interface UpdateReportHistoryRequest {
  reportName?: string;
  status?: ReportHistoryStatus;
  filePath?: string;
  fileSize?: number;
  errorMessage?: string;
  downloadAt?: string;
}

// Assessment Survey Types
export interface AssessmentSurvey {
  id: number;
  title: string;
  description: string;
  surveyType:
    | "TrainingNeedsAssessment"
    | "ProgramEvaluation"
    | "FocalPointAssessment"
    | "GenderAudit"
    | "CustomSurvey";
  status: "Draft" | "Active" | "Closed" | "Archived";
  shareLink: string;
  startDate: string;
  endDate: string;
  createdBy: number;
  creatorName?: string;
  creatorEmail?: string;
  questionCount: number;
  responseCount: number;
  completionRate?: number;
  questions?: SurveyQuestion[];
  settings: SurveySettings;
  createdAt: string;
  updatedAt: string;
}

export interface SurveySettings {
  allowAnonymous: boolean;
  requireAuth: boolean;
  allowMultiple: boolean;
  showResults: boolean;
}

export interface SurveyQuestion {
  id: number;
  surveyId: number;
  questionBankId?: number;
  questionText: string;
  questionType:
    | "MultipleChoice"
    | "Checkbox"
    | "ShortText"
    | "LongText"
    | "Rating"
    | "Scale"
    | "YesNo"
    | "Dropdown"
    | "RankingOrder";
  category:
    | "Demographics"
    | "Training"
    | "WorkEnvironment"
    | "GenderSensitivity"
    | "PolicyAwareness"
    | "ResourceAllocation"
    | "Impact"
    | "Satisfaction"
    | "Custom";
  options?: string[];
  isRequired: boolean;
  orderIndex: number;
  settings?: QuestionSettings;
  createdAt?: string;
  updatedAt?: string;
}

export interface QuestionSettings {
  allowOther?: boolean;
  min?: number;
  max?: number;
  minLabel?: string;
  maxLabel?: string;
  scale?: number;
  maxRating?: number;
  maxScale?: number;
  placeholder?: string;
}

export interface QuestionBank {
  id: number;
  question: string;
  questionType: SurveyQuestion["questionType"];
  category: SurveyQuestion["category"];
  options?: string[];
  settings?: QuestionSettings;
  isTemplate: boolean;
  createdBy: number;
  creatorName?: string;
  usageCount: number;
  createdAt: string;
  updatedAt?: string;
}

export interface SurveyResponse {
  id: number;
  surveyId: number;
  respondentId?: number;
  respondentName?: string;
  respondentEmail?: string;
  isAnonymous: boolean;
  isComplete: boolean; // Backend returns 'isComplete', not 'isCompleted'
  isCompleted?: boolean; // Deprecated alias for backward compatibility
  completedAt?: string; // Backend returns this when completed
  submittedAt?: string; // Legacy field
  ipAddress?: string;
  userAgent?: string;
  answerCount?: number;
  answers?: SurveyAnswer[];
  createdAt: string;
  startedAt?: string;
  updatedAt?: string;
}

export interface SurveyAnswer {
  id: number;
  responseId: number;
  questionId: number;
  questionText?: string;
  answerText: string;
  createdAt: string;
}

export interface CreateSurveyRequest {
  title: string;
  description: string;
  surveyType: AssessmentSurvey["surveyType"];
  startDate: string;
  endDate: string;
  settings: SurveySettings;
}

export interface UpdateSurveyRequest {
  title?: string;
  description?: string;
  status?: AssessmentSurvey["status"];
  startDate?: string;
  endDate?: string;
  settings?: Partial<SurveySettings>;
}

export interface CreateQuestionRequest {
  surveyId: number;
  questionBankId?: number;
  questionText: string;
  questionType: SurveyQuestion["questionType"];
  category: SurveyQuestion["category"];
  options?: string[];
  isRequired: boolean;
  orderIndex: number;
  settings?: QuestionSettings;
}

export interface BulkCreateQuestionsRequest {
  surveyId: number;
  questions: Omit<CreateQuestionRequest, "surveyId">[];
}

export interface CreateQuestionBankRequest {
  question: string;
  questionType: SurveyQuestion["questionType"];
  category: SurveyQuestion["category"];
  options?: string[];
  settings?: QuestionSettings;
  isTemplate?: boolean;
}

export interface UpdateQuestionBankRequest {
  question?: string;
  questionType?: SurveyQuestion["questionType"];
  category?: SurveyQuestion["category"];
  options?: string[];
  settings?: QuestionSettings;
  isTemplate?: boolean;
}

export interface CreateResponseRequest {
  surveyId: number;
  isAnonymous: boolean;
  respondentId?: number;
  ipAddress?: string;
  userAgent?: string;
}

export interface SubmitAnswerRequest {
  responseId: number;
  questionId: number;
  answerText: string;
}

export interface SubmitResponseRequest {
  surveyId: number;
  respondentId?: number;
  answers: Record<string, any>;
}

export interface SurveyStatistics {
  totalSurveys: number;
  byStatus: {
    Draft: number;
    Active: number;
    Closed: number;
    Archived: number;
  };
  byType: {
    TrainingNeedsAssessment: number;
    ProgramEvaluation: number;
    FocalPointAssessment: number;
    GenderAudit: number;
    CustomSurvey: number;
  };
}

export interface SurveyAnalytics {
  surveyId: number;
  title: string;
  totalResponses: number;
  completedResponses: number;
  incompleteResponses: number;
  completionRate: number;
  anonymousResponses: number;
  authenticatedResponses: number;
  averageCompletionTime?: string;
  questionCount: number;
  lastResponseAt?: string;
}

// Analytics Types
export interface AnalyticsResult {
  id: number;
  analysisType:
    | "TrainingNeeds"
    | "ProgramEvaluation"
    | "ResourceAllocation"
    | "GapAnalysis"
    | "StrategicPlanning";
  title: string;
  description: string;
  surveyIds: number[];
  activityIds: number[];
  dateRangeStart?: string;
  dateRangeEnd?: string;
  insights: any; // JSON object with insights
  recommendations: Recommendation[];
  generatedAt: string;
  generatedBy: number;
  status: "Generated" | "Reviewed" | "Implemented" | "Archived";
  confidenceScore: number;
}

export interface Recommendation {
  id: number;
  analyticsResultId: number;
  priority: "HIGH" | "MEDIUM" | "LOW";
  category:
    | "Training"
    | "Budget"
    | "Personnel"
    | "Activity"
    | "Policy"
    | "Resource"
    | "Strategic";
  title: string;
  description: string;
  reasoning: string[];
  estimatedImpactScore: number;
  estimatedCost?: number;
  estimatedCostSavings?: number;
  timeline: string;
  targetAudience?: string;
  successMetrics: SuccessMetric[];
  status:
    | "New"
    | "UnderReview"
    | "Accepted"
    | "Rejected"
    | "InProgress"
    | "Implemented"
    | "Deferred";
  reviewedBy?: number;
  reviewedAt?: string;
  reviewNotes?: string;
  relatedActivityId?: number;
  createdGadPlan: boolean;
}

export interface SuccessMetric {
  metric: string;
  target: string;
  measurableBy: string;
}

// Training Needs Analysis
export interface TrainingNeedsAnalysis {
  id: number;
  surveyId: number;
  analyticsResultId: number;
  topic: string;
  category: string;
  currentLevelAvg: number;
  desiredLevelAvg: number;
  gapScore: number;
  totalRespondents: number;
  respondentsNeedingTraining: number;
  priorityPercentage: number;
  preferredFormat: Record<string, number>;
  preferredDuration: Record<string, number>;
  availabilityMonths: number[];
  targetOffices: any;
  targetRoles: any;
  recommendedPriority: "HIGH" | "MEDIUM" | "LOW";
  recommendedFormat: string;
  recommendedDuration: string;
  estimatedParticipants: number;
  estimatedBudgetMin: number;
  estimatedBudgetMax: number;
}

export interface GenerateTrainingNeedsRequest {
  surveyId: number;
  analysisTitle: string;
  analysisDescription?: string;
}

// Program Evaluation
export interface ProgramEvaluationMetrics {
  id: number;
  surveyId: number;
  activityId: number;
  analyticsResultId: number;
  overallRating: number;
  satisfactionScore: number;
  relevanceScore: number;
  effectivenessScore: number;
  preTestAvg?: number;
  postTestAvg?: number;
  knowledgeGain?: number;
  totalParticipants: number;
  totalCompleted: number;
  completionRate: number;
  positiveFeedbackCount: number;
  negativeFeedbackCount: number;
  improvementSuggestions: any;
  totalCost: number;
  costPerParticipant: number;
  roiScore: number;
  replicate: boolean;
  enhanceAreas: any;
  scaleRecommendation: "Expand" | "Maintain" | "Reduce" | "Discontinue";
}

export interface GenerateProgramEvaluationRequest {
  surveyId: number;
  activityId: number;
  analysisTitle: string;
  analysisDescription?: string;
}

// Dashboard Statistics
export interface AnalyticsDashboardStats {
  totalSurveys: number;
  activeSurveys: number;
  totalResponses: number;
  pendingRecommendations: number;
  highPriorityRecommendations: number;
  acceptedRecommendations: number;
  estimatedCostSavings: number;
  averageResponseRate: number;
}

// Filters
export interface AnalyticsFilters {
  analysisType?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  category?: string;
  priority?: string;
}

export interface SurveyFilters {
  surveyType?: string;
  status?: string;
  search?: string;
}

export interface RecommendationFilters {
  priority?: string;
  category?: string;
  status?: string;
}

// Update Recommendation Status
export interface UpdateRecommendationStatusRequest {
  status: Recommendation["status"];
  reviewNotes?: string;
}

// ==================== PRESCRIPTIVE ANALYTICS API TYPES ====================

// Dashboard Overview
export interface DashboardOverview {
  newActions: number;
  highPriority: number;
  costSavings: number;
  activeSurveys: number;
  collectingResponses: number;
}

// Analysis Insight (shared across analysis types)
export interface AnalysisInsight {
  category?: string;
  metric?: string;
  area?: string;
  finding: string;
  priority?: string;
  trend?: string;
  impact?: string;
}

// Analysis Recommendation (shared across analysis types)
export interface AnalysisRecommendation {
  title: string;
  description: string;
  expectedImpact: string;
  priority: string;
  estimatedCost?: string;
  potentialSavings?: string;
  implementation?: string;
}

// Training Needs Analysis
export interface TrainingNeedsAnalysis {
  dataSource: string;
  responseCount: number;
  surveyCount: number;
  summary: string;
  insights: AnalysisInsight[];
  recommendations: AnalysisRecommendation[];
  targetGroups: string[];
}

// Program Evaluation Analysis
export interface ProgramEvaluationAnalysis {
  dataSource: string;
  responseCount: number;
  averageRating: string;
  summary: string;
  insights: AnalysisInsight[];
  recommendations: AnalysisRecommendation[];
  strengths: string[];
  weaknesses: string[];
}

// Budget By Source
export interface BudgetBySource {
  source: string;
  allocated: number;
  utilized: number;
}

// Resource Allocation Analysis
export interface ResourceAllocationAnalysis {
  dataSource: string;
  totalBudget: number;
  completedBudget: number;
  pendingBudget: number;
  unutilizedBudget: number;
  utilizationRate: string;
  totalPsCost: number;
  budgetBySource: BudgetBySource[];
  summary: string;
  insights: AnalysisInsight[];
  recommendations: AnalysisRecommendation[];
  optimizationOpportunities: string[];
}

// Activity Recommendation (from /api/analytics/recommendations)
export interface ActivityRecommendation {
  id: number;
  title: string;
  description: string;
  type: string;
  priority: string;
  status: string;
  estimatedBudget: number;
  budgetSource: string;
  gadPlan: string;
  year: number;
  createdAt: string;
}

// Comprehensive Report
export interface ComprehensiveReport {
  generatedAt: string;
  overview: DashboardOverview;
  analyses: {
    trainingNeeds: TrainingNeedsAnalysis;
    programEvaluation: ProgramEvaluationAnalysis;
    resourceAllocation: ResourceAllocationAnalysis;
  };
}

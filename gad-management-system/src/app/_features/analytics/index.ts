// Export pages
export {
  AnalyticsDashboard,
  AssessmentsList,
  TrainingNeedsAnalysis as TrainingNeedsAnalysisPage,
  ProgramEvaluation,
  SurveyBuilder,
  SurveyEditor,
  QuestionBankManagement,
  SurveyResponses,
  PublicSurvey,
} from "./pages";

// Export components
export * from "./components";

// Export store
export { useAnalyticsStore } from "./store";

// Export types (avoiding conflicts)
export type {
  AssessmentSurvey,
  SurveyQuestion,
  SurveyResponse,
  AnalyticsResult,
  Recommendation,
  TrainingNeedsAnalysis as TrainingNeedsAnalysisType,
  ProgramEvaluationMetrics,
  AnalyticsDashboardStats,
} from "./types";

// Export API functions
export * as analyticsApi from "./api";

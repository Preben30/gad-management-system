import axios from "axios";
import {
  CreateSurveyRequest,
  UpdateSurveyRequest,
  SubmitResponseRequest,
  GenerateTrainingNeedsRequest,
  GenerateProgramEvaluationRequest,
  SurveyFilters,
  RecommendationFilters,
  UpdateRecommendationStatusRequest,
} from "./types";

/**
 * Survey & Question Bank API Integration
 *
 * Base URL: http://localhost:3000
 * Authentication: JWT via HTTP-only cookie (accessToken)
 *
 * API Documentation:
 * - Surveys: POST/GET/PUT/DELETE /api/surveys
 * - Survey Status: PATCH /api/surveys/:id/status
 * - Questions: POST/GET/PUT/DELETE /api/surveys/:surveyId/questions
 * - Question Banks: POST/GET/PUT/DELETE /api/surveys/question-bank
 * - Responses: POST/GET /api/surveys/:surveyId/responses
 *
 * All endpoints return: { success: boolean, message: string, data: any }
 */

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_PUBLIC_API_URL,
  withCredentials: true,
});

// ==================== SURVEYS ====================

/**
 * Get all surveys with optional filters
 * Endpoint: GET /api/surveys
 */
export const getAllSurveys = async (filters?: SurveyFilters) => {
  const params = new URLSearchParams();
  if (filters?.surveyType) params.append("surveyType", filters.surveyType);
  if (filters?.status) params.append("status", filters.status);
  if (filters?.search) params.append("search", filters.search);

  const response = await axiosInstance.get(`/api/surveys?${params.toString()}`);
  return response.data;
};

/**
 * Get single survey by ID with questions
 * Endpoint: GET /api/surveys/:id
 */
export const getSurveyById = async (id: number) => {
  const response = await axiosInstance.get(`/api/surveys/${id}`);
  return response.data;
};

/**
 * Get survey by share link (for public access)
 * Endpoint: GET /api/surveys/share/:shareLink
 */
export const getSurveyByShareLink = async (shareLink: string) => {
  const response = await axiosInstance.get(`/api/surveys/share/${shareLink}`);
  return response.data;
};

/**
 * Create new survey
 * Endpoint: POST /api/surveys
 */
export const createSurvey = async (data: CreateSurveyRequest) => {
  const response = await axiosInstance.post("/api/surveys", data);
  return response.data;
};

/**
 * Update existing survey
 * Endpoint: PUT /api/surveys/:id
 */
export const updateSurvey = async (id: number, data: UpdateSurveyRequest) => {
  const response = await axiosInstance.put(`/api/surveys/${id}`, data);
  return response.data;
};

/**
 * Update survey status only
 * Endpoint: PATCH /api/surveys/:id/status
 */
export const updateSurveyStatus = async (
  id: number,
  status: "Draft" | "Active" | "Closed" | "Archived"
) => {
  const response = await axiosInstance.patch(`/api/surveys/${id}/status`, {
    status,
  });
  return response.data;
};

/**
 * Delete survey
 * Endpoint: DELETE /api/surveys/:id
 */
export const deleteSurvey = async (id: number) => {
  const response = await axiosInstance.delete(`/api/surveys/${id}`);
  return response.data;
};

/**
 * Get survey statistics
 * Endpoint: GET /api/surveys/statistics
 */
export const getSurveyStatistics = async () => {
  const response = await axiosInstance.get("/api/surveys/statistics");
  return response.data;
};

/**
 * Get survey analytics
 * Endpoint: GET /api/surveys/:id/analytics
 */
export const getSurveyAnalytics = async (surveyId: number) => {
  const response = await axiosInstance.get(
    `/api/surveys/${surveyId}/analytics`
  );
  return response.data;
};

// ==================== SURVEY QUESTIONS ====================

/**
 * Add single question to survey
 * Endpoint: POST /api/surveys/:surveyId/questions
 */
export const addSurveyQuestion = async (
  surveyId: number,
  questionData: any
) => {
  const response = await axiosInstance.post(
    `/api/surveys/${surveyId}/questions`,
    questionData
  );
  return response.data;
};

/**
 * Bulk add questions to survey
 * Endpoint: POST /api/surveys/:surveyId/questions/bulk
 * Note: Backend expects surveyId in BOTH URL and request body
 */
export const bulkAddSurveyQuestions = async (
  surveyId: number,
  questions: any[]
) => {
  const response = await axiosInstance.post(
    `/api/surveys/${surveyId}/questions/bulk`,
    { surveyId, questions }
  );
  return response.data;
};

/**
 * Get survey questions
 * Endpoint: GET /api/surveys/:surveyId/questions
 */
export const getSurveyQuestions = async (surveyId: number) => {
  const response = await axiosInstance.get(
    `/api/surveys/${surveyId}/questions`
  );
  return response.data;
};

/**
 * Update survey question
 * Endpoint: PATCH /api/surveys/:surveyId/questions/:questionId
 */
export const updateSurveyQuestion = async (
  surveyId: number,
  questionId: number,
  questionData: any
) => {
  const response = await axiosInstance.patch(
    `/api/surveys/${surveyId}/questions/${questionId}`,
    questionData
  );
  return response.data;
};

/**
 * Delete survey question
 * Endpoint: DELETE /api/surveys/:surveyId/questions/:questionId
 */
export const deleteSurveyQuestion = async (
  surveyId: number,
  questionId: number
) => {
  console.log("API: Deleting question", { surveyId, questionId });
  const response = await axiosInstance.delete(
    `/api/surveys/${surveyId}/questions/${questionId}`,
    {
      data: { questionId }, // Send questionId in body as well for backend compatibility
    }
  );
  return response.data;
};

// ==================== QUESTION BANK ====================

/**
 * Get all question bank templates
 * Endpoint: GET /api/surveys/question-bank/all
 */
export const getQuestionBanks = async (filters?: {
  category?: string;
  questionType?: string;
  isTemplate?: boolean;
  createdBy?: number;
}) => {
  const params = new URLSearchParams();
  if (filters?.category) params.append("category", filters.category);
  if (filters?.questionType)
    params.append("questionType", filters.questionType);
  if (filters?.isTemplate !== undefined)
    params.append("isTemplate", String(filters.isTemplate));
  if (filters?.createdBy) params.append("createdBy", String(filters.createdBy));

  const response = await axiosInstance.get(
    `/api/surveys/question-bank/all?${params.toString()}`
  );
  return response.data;
};

/**
 * Create question bank template
 * Endpoint: POST /api/surveys/question-bank
 */
export const createQuestionBank = async (data: any) => {
  const response = await axiosInstance.post("/api/surveys/question-bank", data);
  return response.data;
};

/**
 * Get question bank by ID
 * Endpoint: GET /api/surveys/question-bank/:id
 */
export const getQuestionBankById = async (id: number) => {
  const response = await axiosInstance.get(`/api/surveys/question-bank/${id}`);
  return response.data;
};

/**
 * Update question bank
 * Endpoint: PUT /api/surveys/question-bank/:id
 */
export const updateQuestionBank = async (id: number, data: any) => {
  const response = await axiosInstance.put(
    `/api/surveys/question-bank/${id}`,
    data
  );
  return response.data;
};

/**
 * Delete question bank
 * Endpoint: DELETE /api/surveys/question-bank/:id
 */
export const deleteQuestionBank = async (id: number) => {
  const response = await axiosInstance.delete(
    `/api/surveys/question-bank/${id}`
  );
  return response.data;
};

// ==================== SURVEY RESPONSES ====================

/**
 * Create survey response (start response)
 * Endpoint: POST /api/surveys/responses
 * Note: surveyId goes in the request BODY, not the URL
 */
export const createSurveyResponse = async (data: any) => {
  const response = await axiosInstance.post(`/api/surveys/responses`, data);
  return response.data;
};

/**
 * Get all responses for a survey
 * Endpoint: GET /api/surveys/:surveyId/responses
 */
export const getSurveyResponses = async (surveyId: number) => {
  const response = await axiosInstance.get(
    `/api/surveys/${surveyId}/responses`
  );
  return response.data;
};

/**
 * Get single response details with answers
 * Endpoint: GET /api/surveys/responses/:id
 */
export const getResponseById = async (responseId: number) => {
  const response = await axiosInstance.get(
    `/api/surveys/responses/${responseId}`
  );
  return response.data;
};

/**
 * Submit answer for a question
 * Endpoint: POST /api/surveys/responses/answer
 * Note: Backend expects 'answerText' field, not 'answer'
 */
export const submitAnswer = async (answerData: any) => {
  // Normalize the payload - backend expects answerText
  const payload = {
    responseId: answerData.responseId,
    questionId: answerData.questionId,
    answerText: answerData.answer || answerData.answerText,
  };

  const response = await axiosInstance.post(
    `/api/surveys/responses/answer`,
    payload
  );
  return response.data;
};

/**
 * Complete survey response
 * Endpoint: POST /api/surveys/responses/complete
 */
export const completeSurveyResponse = async (responseId: number) => {
  const response = await axiosInstance.post(`/api/surveys/responses/complete`, {
    responseId,
  });
  return response.data;
};

/**
 * Submit survey response (legacy - combines create response and submit answers)
 * @deprecated Use createSurveyResponse, submitAnswer, and completeSurveyResponse instead
 */
export const submitSurveyResponse = async (data: SubmitResponseRequest) => {
  const response = await axiosInstance.post(
    `/api/surveys/${data.surveyId}/responses`,
    data
  );
  return response.data;
};

// ==================== ANALYTICS ====================

/**
 * Generate training needs analysis
 */
export const generateTrainingNeedsAnalysis = async (
  data: GenerateTrainingNeedsRequest
) => {
  const response = await axiosInstance.post(
    "/api/analytics/training-needs",
    data
  );
  return response.data;
};

/**
 * Generate program evaluation
 */
export const generateProgramEvaluation = async (
  data: GenerateProgramEvaluationRequest
) => {
  const response = await axiosInstance.post(
    "/api/analytics/program-evaluation",
    data
  );
  return response.data;
};

/**
 * Get all analytics results
 */
export const getAllAnalytics = async (filters?: {
  analysisType?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
}) => {
  const params = new URLSearchParams();
  if (filters?.analysisType)
    params.append("analysisType", filters.analysisType);
  if (filters?.status) params.append("status", filters.status);
  if (filters?.dateFrom) params.append("dateFrom", filters.dateFrom);
  if (filters?.dateTo) params.append("dateTo", filters.dateTo);

  const response = await axiosInstance.get(
    `/api/analytics?${params.toString()}`
  );
  return response.data;
};

/**
 * Get single analytics result by ID
 */
export const getAnalyticsById = async (id: number) => {
  const response = await axiosInstance.get(`/api/analytics/${id}`);
  return response.data;
};

/**
 * Get training needs analysis by ID
 */
export const getTrainingNeedsById = async (id: number) => {
  const response = await axiosInstance.get(
    `/api/analytics/training-needs/${id}`
  );
  return response.data;
};

/**
 * Get program evaluation by ID
 */
export const getProgramEvaluationById = async (id: number) => {
  const response = await axiosInstance.get(
    `/api/analytics/program-evaluation/${id}`
  );
  return response.data;
};

// ==================== RECOMMENDATIONS ====================

/**
 * Get all recommendations with filters
 */
export const getAllRecommendations = async (
  filters?: RecommendationFilters
) => {
  const params = new URLSearchParams();
  if (filters?.priority) params.append("priority", filters.priority);
  if (filters?.category) params.append("category", filters.category);
  if (filters?.status) params.append("status", filters.status);

  const response = await axiosInstance.get(
    `/api/recommendations?${params.toString()}`
  );
  return response.data;
};

/**
 * Get single recommendation by ID
 */
export const getRecommendationById = async (id: number) => {
  const response = await axiosInstance.get(`/api/recommendations/${id}`);
  return response.data;
};

/**
 * Update recommendation status
 */
export const updateRecommendationStatus = async (
  id: number,
  data: UpdateRecommendationStatusRequest
) => {
  const response = await axiosInstance.put(
    `/api/recommendations/${id}/status`,
    data
  );
  return response.data;
};

/**
 * Accept recommendation and create GAD activity
 */
export const acceptRecommendation = async (id: number) => {
  const response = await axiosInstance.post(
    `/api/recommendations/${id}/accept`
  );
  return response.data;
};

/**
 * Reject recommendation
 */
export const rejectRecommendation = async (id: number, reason: string) => {
  const response = await axiosInstance.put(
    `/api/recommendations/${id}/status`,
    {
      status: "Rejected",
      reviewNotes: reason,
    }
  );
  return response.data;
};

// ==================== DASHBOARD ====================

/**
 * Get analytics dashboard statistics
 */
export const getAnalyticsDashboardStats = async () => {
  const response = await axiosInstance.get("/api/analytics/dashboard/stats");
  return response.data;
};

// ==================== PRESCRIPTIVE ANALYTICS API ====================

/**
 * Get dashboard overview metrics
 * Endpoint: GET /api/analytics/dashboard
 */
export const getDashboardOverview = async () => {
  const response = await axiosInstance.get("/api/analytics/dashboard");
  return response.data;
};

/**
 * Get AI-powered training needs analysis
 * Endpoint: GET /api/analytics/training-needs
 */
export const getTrainingNeedsAnalysis = async () => {
  const response = await axiosInstance.get("/api/analytics/training-needs");
  return response.data;
};

/**
 * Get AI-powered program evaluation analysis
 * Endpoint: GET /api/analytics/program-evaluation
 */
export const getProgramEvaluationAnalysis = async () => {
  const response = await axiosInstance.get("/api/analytics/program-evaluation");
  return response.data;
};

/**
 * Get AI-powered resource allocation analysis
 * Endpoint: GET /api/analytics/resource-allocation
 */
export const getResourceAllocationAnalysis = async () => {
  const response = await axiosInstance.get(
    "/api/analytics/resource-allocation"
  );
  return response.data;
};

/**
 * Get recent AI-generated activity recommendations
 * Endpoint: GET /api/analytics/recommendations
 */
export const getRecentAnalyticsRecommendations = async () => {
  const response = await axiosInstance.get("/api/analytics/recommendations");
  return response.data;
};

/**
 * Get comprehensive analytics report (all analyses combined)
 * Endpoint: GET /api/analytics/report
 */
export const getComprehensiveReport = async () => {
  const response = await axiosInstance.get("/api/analytics/report");
  return response.data;
};

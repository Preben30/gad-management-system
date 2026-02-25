import { create } from "zustand";
import {
  AssessmentSurvey,
  AnalyticsResult,
  Recommendation,
  AnalyticsDashboardStats,
  SurveyFilters,
  RecommendationFilters,
  CreateSurveyRequest,
  UpdateSurveyRequest,
  CreateQuestionRequest,
  BulkCreateQuestionsRequest,
  QuestionBank,
  SurveyQuestion,
  CreateQuestionBankRequest,
  UpdateQuestionBankRequest,
  SurveyResponse,
  DashboardOverview,
  TrainingNeedsAnalysis,
  ProgramEvaluationAnalysis,
  ResourceAllocationAnalysis,
  ActivityRecommendation,
  ComprehensiveReport,
} from "./types";
import * as api from "./api";
import { mockApi } from "./mock-api"; // Import mock API

// Toggle between real API and mock API
// Set to TRUE for mock data (when backend is not available)
// Set to FALSE to use real backend API at http://localhost:3000
const USE_MOCK_API = false; // ⬅️ Change this to switch between mock and real API

interface AnalyticsStore {
  // Surveys
  surveys: AssessmentSurvey[];
  currentSurvey: AssessmentSurvey | null;

  // Questions
  currentQuestions: SurveyQuestion[];
  questionBanks: QuestionBank[];

  // Responses
  responses: SurveyResponse[];

  // Analytics
  analyticsResults: AnalyticsResult[];
  currentAnalysis: AnalyticsResult | null;
  recommendations: Recommendation[];
  dashboardStats: AnalyticsDashboardStats | null;

  // Prescriptive Analytics
  dashboardOverview: DashboardOverview | null;
  analysisType: "training" | "evaluation" | "resource" | null;
  trainingNeedsAnalysis: TrainingNeedsAnalysis | null;
  programEvaluationAnalysis: ProgramEvaluationAnalysis | null;
  resourceAllocationAnalysis: ResourceAllocationAnalysis | null;
  activityRecommendations: ActivityRecommendation[];
  comprehensiveReport: ComprehensiveReport | null;
  isAnalyzing: boolean;

  // UI State
  isLoading: boolean;
  error: string | null;
  filters: {
    surveys: SurveyFilters;
    recommendations: RecommendationFilters;
  };

  // Actions - Surveys
  fetchSurveys: () => Promise<void>;
  fetchSurveyById: (id: number) => Promise<void>;
  fetchSurvey: (id: number) => Promise<void>; // Alias for fetchSurveyById
  createSurvey: (
    survey: CreateSurveyRequest
  ) => Promise<AssessmentSurvey | null>;
  updateSurvey: (id: number, data: UpdateSurveyRequest) => Promise<void>;
  updateSurveyStatus: (
    id: number,
    status: AssessmentSurvey["status"]
  ) => Promise<void>;
  deleteSurvey: (id: number) => Promise<void>;

  // Actions - Responses
  fetchResponses: (surveyId: number) => Promise<void>;

  // Actions - Questions
  fetchSurveyQuestions: (surveyId: number) => Promise<void>;
  addQuestion: (question: CreateQuestionRequest) => Promise<void>;
  bulkAddQuestions: (
    data: BulkCreateQuestionsRequest
  ) => Promise<SurveyQuestion[]>;
  updateQuestion: (
    surveyId: number,
    questionId: number,
    data: Partial<SurveyQuestion>
  ) => Promise<void>;
  deleteQuestion: (surveyId: number, questionId: number) => Promise<void>;

  // Actions - Question Banks
  fetchQuestionBanks: (filters?: any) => Promise<void>;
  createQuestionBank: (
    data: CreateQuestionBankRequest
  ) => Promise<QuestionBank | null>;
  updateQuestionBank: (
    id: number,
    data: UpdateQuestionBankRequest
  ) => Promise<void>;
  deleteQuestionBank: (id: number) => Promise<void>;

  // Actions - Analytics
  fetchDashboardStats: () => Promise<void>;
  fetchRecommendations: () => Promise<void>;
  generateAnalysis: (type: string, config: any) => Promise<void>;
  acceptRecommendation: (id: number) => Promise<void>;
  rejectRecommendation: (id: number, reason: string) => Promise<void>;

  // Actions - Prescriptive Analytics
  fetchDashboardOverview: () => Promise<void>;
  fetchTrainingNeedsAnalysis: () => Promise<void>;
  fetchProgramEvaluationAnalysis: () => Promise<void>;
  fetchResourceAllocationAnalysis: () => Promise<void>;
  fetchActivityRecommendations: () => Promise<void>;
  fetchComprehensiveReport: () => Promise<void>;
  runAnalysis: (type: "training" | "evaluation" | "resource") => Promise<void>;
  clearAnalysis: () => void;

  // Actions - UI
  updateFilters: (type: "surveys" | "recommendations", filters: any) => void;
  setCurrentSurvey: (survey: AssessmentSurvey | null) => void;
  setCurrentAnalysis: (analysis: AnalyticsResult | null) => void;
  clearError: () => void;
}

export const useAnalyticsStore = create<AnalyticsStore>((set, get) => ({
  surveys: [],
  currentSurvey: null,
  currentQuestions: [],
  questionBanks: [],
  responses: [],
  analyticsResults: [],
  currentAnalysis: null,
  recommendations: [],
  dashboardStats: null,

  // Prescriptive Analytics State
  dashboardOverview: null,
  analysisType: null,
  trainingNeedsAnalysis: null,
  programEvaluationAnalysis: null,
  resourceAllocationAnalysis: null,
  activityRecommendations: [],
  comprehensiveReport: null,
  isAnalyzing: false,

  isLoading: false,
  error: null,
  filters: {
    surveys: {},
    recommendations: {},
  },

  // Survey Actions
  fetchSurveys: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = USE_MOCK_API
        ? await mockApi.getAllSurveys()
        : await api.getAllSurveys(get().filters.surveys);
      set({ surveys: response.data, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  fetchSurveyById: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      const response = USE_MOCK_API
        ? await mockApi.getSurveyById(id)
        : await api.getSurveyById(id);
      set({ currentSurvey: response.data, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  // Alias for fetchSurveyById
  fetchSurvey: async (id: number) => {
    await get().fetchSurveyById(id);
  },

  fetchResponses: async (surveyId: number) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.getSurveyResponses(surveyId);
      set({ responses: response.data, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false, responses: [] });
    }
  },

  createSurvey: async (survey: CreateSurveyRequest) => {
    set({ isLoading: true, error: null });
    try {
      const response = USE_MOCK_API
        ? await mockApi.createSurvey(survey)
        : await api.createSurvey(survey);
      set((state) => ({
        surveys: [...state.surveys, response.data],
        isLoading: false,
      }));
      return response.data;
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      return null;
    }
  },

  updateSurvey: async (id: number, data: UpdateSurveyRequest) => {
    set({ isLoading: true, error: null });
    try {
      const response = USE_MOCK_API
        ? await mockApi.updateSurvey(id, data)
        : await api.updateSurvey(id, data);
      set((state) => ({
        surveys: state.surveys.map((s) =>
          s.id === id ? { ...s, ...response.data } : s
        ),
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  updateSurveyStatus: async (
    id: number,
    status: AssessmentSurvey["status"]
  ) => {
    set({ isLoading: true, error: null });
    try {
      await api.updateSurveyStatus(id, status);
      set((state) => ({
        surveys: state.surveys.map((s) => (s.id === id ? { ...s, status } : s)),
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  deleteSurvey: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      if (USE_MOCK_API) {
        await mockApi.deleteSurvey(id);
      } else {
        await api.deleteSurvey(id);
      }
      set((state) => ({
        surveys: state.surveys.filter((s) => s.id !== id),
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  // Question Actions
  fetchSurveyQuestions: async (surveyId: number) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.getSurveyQuestions(surveyId);
      set({ currentQuestions: response.data, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  addQuestion: async (question: CreateQuestionRequest) => {
    set({ isLoading: true, error: null });
    try {
      // Build payload matching ACTUAL backend expectations (based on validation errors)
      const payload: any = {
        surveyId: question.surveyId,
        questionText: question.questionText,
        questionType: question.questionType,
        category: question.category,
        isRequired: question.isRequired,
        orderIndex: question.orderIndex,
      };

      // Add optional fields
      if (question.options) {
        payload.options = question.options;
      }
      if (question.questionBankId) {
        payload.questionBankId = question.questionBankId;
      }
      if (question.settings) {
        payload.settings = question.settings;
      }

      const response = await api.addSurveyQuestion(question.surveyId, payload);
      // API returns { success: true, message: "...", data: { id, question, ... } }
      const newQuestion = response.data || response;
      set((state) => ({
        currentQuestions: [...state.currentQuestions, newQuestion],
        isLoading: false,
      }));
    } catch (error: any) {
      console.error("Store addQuestion error:", error);
      set({ error: error.message, isLoading: false });
      throw error; // Re-throw so the component can handle it
    }
  },

  bulkAddQuestions: async (data: BulkCreateQuestionsRequest) => {
    set({ isLoading: true, error: null });
    try {
      // Build payload matching ACTUAL backend expectations (based on validation errors)
      const normalized = data.questions.map((q) => {
        const payload: any = {
          surveyId: data.surveyId,
          questionText: (q as any).questionText || (q as any).question || "",
          questionType: q.questionType,
          category: q.category,
          isRequired: q.isRequired,
          orderIndex: q.orderIndex,
        };

        // Add optional fields
        if (q.options) {
          payload.options = q.options;
        }
        if (q.questionBankId) {
          payload.questionBankId = q.questionBankId;
        }
        if (q.settings) {
          payload.settings = q.settings;
        }

        return payload;
      });

      const response = await api.bulkAddSurveyQuestions(
        data.surveyId,
        normalized
      );

      // Response format: { success: true, message: "...", data: { count: 3, questions: [...] } }
      const newQuestions = response.data?.questions || response.questions || [];

      set((state) => ({
        currentQuestions: [...state.currentQuestions, ...newQuestions],
        isLoading: false,
      }));

      return newQuestions;
    } catch (error: any) {
      console.error("Store bulkAddQuestions error:", error);
      set({ error: error.message, isLoading: false });
      throw error; // Re-throw so the component can handle it
    }
  },

  updateQuestion: async (
    surveyId: number,
    questionId: number,
    data: Partial<SurveyQuestion>
  ) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.updateSurveyQuestion(
        surveyId,
        questionId,
        data
      );
      set((state) => ({
        currentQuestions: state.currentQuestions.map((q) =>
          q.id === questionId ? { ...q, ...response.data } : q
        ),
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  deleteQuestion: async (surveyId: number, questionId: number) => {
    set({ isLoading: true, error: null });
    try {
      console.log("Deleting question:", { surveyId, questionId });
      await api.deleteSurveyQuestion(surveyId, questionId);
      set((state) => ({
        currentQuestions: state.currentQuestions.filter(
          (q) => q.id !== questionId
        ),
        isLoading: false,
      }));
    } catch (error: any) {
      console.error("Error deleting question:", error);
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  // Question Bank Actions
  fetchQuestionBanks: async (filters?: any) => {
    set({ isLoading: true, error: null });
    try {
      const response = USE_MOCK_API
        ? await mockApi.getQuestionBanks(filters)
        : await api.getQuestionBanks(filters);
      set({ questionBanks: response.data, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  createQuestionBank: async (data: CreateQuestionBankRequest) => {
    set({ isLoading: true, error: null });
    try {
      const response = USE_MOCK_API
        ? await mockApi.createQuestionBank(data)
        : await api.createQuestionBank(data);
      set((state) => ({
        questionBanks: [...state.questionBanks, response.data],
        isLoading: false,
      }));
      return response.data;
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      return null;
    }
  },

  updateQuestionBank: async (id: number, data: UpdateQuestionBankRequest) => {
    set({ isLoading: true, error: null });
    try {
      const response = USE_MOCK_API
        ? await mockApi.updateQuestionBank(id, data)
        : await api.updateQuestionBank(id, data);
      set((state) => ({
        questionBanks: state.questionBanks.map((qb) =>
          qb.id === id ? response.data : qb
        ),
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  deleteQuestionBank: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      USE_MOCK_API
        ? await mockApi.deleteQuestionBank(id)
        : await api.deleteQuestionBank(id);
      set((state) => ({
        questionBanks: state.questionBanks.filter((qb) => qb.id !== id),
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  // Analytics Actions
  fetchDashboardStats: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.getAnalyticsDashboardStats();
      set({ dashboardStats: response.data, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  fetchRecommendations: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.getAllRecommendations(
        get().filters.recommendations
      );
      set({ recommendations: response.data, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  generateAnalysis: async (type, config) => {
    set({ isLoading: true, error: null });
    try {
      const response =
        type === "TrainingNeeds"
          ? await api.generateTrainingNeedsAnalysis(config)
          : await api.generateProgramEvaluation(config);

      set((state) => ({
        analyticsResults: [
          ...state.analyticsResults,
          response.data.analyticsResult,
        ],
        recommendations: [
          ...state.recommendations,
          ...response.data.recommendations,
        ],
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  acceptRecommendation: async (id) => {
    try {
      await api.acceptRecommendation(id);
      set((state) => ({
        recommendations: state.recommendations.map((r) =>
          r.id === id ? { ...r, status: "Accepted" as const } : r
        ),
      }));
    } catch (error: any) {
      set({ error: error.message });
    }
  },

  rejectRecommendation: async (id, reason) => {
    try {
      await api.rejectRecommendation(id, reason);
      set((state) => ({
        recommendations: state.recommendations.map((r) =>
          r.id === id
            ? { ...r, status: "Rejected" as const, reviewNotes: reason }
            : r
        ),
      }));
    } catch (error: any) {
      set({ error: error.message });
    }
  },

  updateFilters: (type, filters) => {
    set((state) => ({
      filters: {
        ...state.filters,
        [type]: filters,
      },
    }));
  },

  setCurrentSurvey: (survey) => {
    set({ currentSurvey: survey });
  },

  setCurrentAnalysis: (analysis) => {
    set({ currentAnalysis: analysis });
  },

  clearError: () => {
    set({ error: null });
  },

  // ==================== PRESCRIPTIVE ANALYTICS ACTIONS ====================

  fetchDashboardOverview: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.getDashboardOverview();
      set({ dashboardOverview: response.data, isLoading: false });
    } catch (error: any) {
      console.error("Error fetching dashboard overview:", error);
      set({ error: error.message, isLoading: false });
    }
  },

  fetchTrainingNeedsAnalysis: async () => {
    set({ isAnalyzing: true, error: null });
    try {
      const response = await api.getTrainingNeedsAnalysis();
      set({
        trainingNeedsAnalysis: response.data,
        analysisType: "training",
        isAnalyzing: false,
      });
    } catch (error: any) {
      console.error("Error fetching training needs analysis:", error);
      set({ error: error.message, isAnalyzing: false });
    }
  },

  fetchProgramEvaluationAnalysis: async () => {
    set({ isAnalyzing: true, error: null });
    try {
      const response = await api.getProgramEvaluationAnalysis();
      set({
        programEvaluationAnalysis: response.data,
        analysisType: "evaluation",
        isAnalyzing: false,
      });
    } catch (error: any) {
      console.error("Error fetching program evaluation analysis:", error);
      set({ error: error.message, isAnalyzing: false });
    }
  },

  fetchResourceAllocationAnalysis: async () => {
    set({ isAnalyzing: true, error: null });
    try {
      const response = await api.getResourceAllocationAnalysis();
      set({
        resourceAllocationAnalysis: response.data,
        analysisType: "resource",
        isAnalyzing: false,
      });
    } catch (error: any) {
      console.error("Error fetching resource allocation analysis:", error);
      set({ error: error.message, isAnalyzing: false });
    }
  },

  fetchActivityRecommendations: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.getRecentAnalyticsRecommendations();
      set({ activityRecommendations: response.data, isLoading: false });
    } catch (error: any) {
      console.error("Error fetching activity recommendations:", error);
      set({ error: error.message, isLoading: false });
    }
  },

  fetchComprehensiveReport: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.getComprehensiveReport();
      set({ comprehensiveReport: response.data, isLoading: false });
    } catch (error: any) {
      console.error("Error fetching comprehensive report:", error);
      set({ error: error.message, isLoading: false });
    }
  },

  runAnalysis: async (type: "training" | "evaluation" | "resource") => {
    const actions = {
      training: get().fetchTrainingNeedsAnalysis,
      evaluation: get().fetchProgramEvaluationAnalysis,
      resource: get().fetchResourceAllocationAnalysis,
    };
    await actions[type]();
  },

  clearAnalysis: () => {
    set({
      analysisType: null,
      trainingNeedsAnalysis: null,
      programEvaluationAnalysis: null,
      resourceAllocationAnalysis: null,
    });
  },
}));

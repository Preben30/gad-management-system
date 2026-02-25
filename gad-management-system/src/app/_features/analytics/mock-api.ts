import type {
  AssessmentSurvey,
  CreateSurveyRequest,
  SurveyQuestion,
  CreateQuestionRequest,
  BulkCreateQuestionsRequest,
  QuestionBank,
  CreateQuestionBankRequest,
  UpdateQuestionBankRequest,
} from "./types";

// Mock database
let mockSurveys: AssessmentSurvey[] = [];
let mockQuestions: SurveyQuestion[] = [];
let mockQuestionBanks: QuestionBank[] = [];
let nextSurveyId = 1;
let nextQuestionId = 1;
let nextQuestionBankId = 1;

// Helper to generate share link
const generateShareLink = () => {
  return Math.random().toString(36).substring(2, 12);
};

// Mock API functions
export const mockApi = {
  // ============= SURVEYS =============
  createSurvey: async (
    data: CreateSurveyRequest
  ): Promise<{ data: AssessmentSurvey }> => {
    await new Promise((resolve) => setTimeout(resolve, 500));

    const newSurvey: AssessmentSurvey = {
      id: nextSurveyId++,
      title: data.title,
      description: data.description,
      surveyType: data.surveyType,
      status: "Draft",
      shareLink: generateShareLink(),
      startDate: data.startDate,
      endDate: data.endDate,
      createdBy: 1,
      creatorName: "Current User",
      creatorEmail: "user@example.com",
      questionCount: 0,
      responseCount: 0,
      completionRate: 0,
      settings: data.settings,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    mockSurveys.push(newSurvey);
    return { data: newSurvey };
  },

  getAllSurveys: async (): Promise<{ data: AssessmentSurvey[] }> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return { data: mockSurveys };
  },

  getSurveyById: async (id: number): Promise<{ data: AssessmentSurvey }> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const survey = mockSurveys.find((s) => s.id === id);
    if (!survey) throw new Error("Survey not found");
    return { data: survey };
  },

  updateSurvey: async (
    id: number,
    data: any
  ): Promise<{ data: AssessmentSurvey }> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const index = mockSurveys.findIndex((s) => s.id === id);
    if (index === -1) throw new Error("Survey not found");

    mockSurveys[index] = {
      ...mockSurveys[index],
      ...data,
      updatedAt: new Date().toISOString(),
    };

    return { data: mockSurveys[index] };
  },

  updateSurveyStatus: async (
    id: number,
    status: AssessmentSurvey["status"]
  ): Promise<{ data: AssessmentSurvey }> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const index = mockSurveys.findIndex((s) => s.id === id);
    if (index === -1) throw new Error("Survey not found");

    mockSurveys[index] = {
      ...mockSurveys[index],
      status,
      updatedAt: new Date().toISOString(),
    };

    return { data: mockSurveys[index] };
  },

  deleteSurvey: async (id: number): Promise<{ data: { success: boolean } }> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    mockSurveys = mockSurveys.filter((s) => s.id !== id);
    mockQuestions = mockQuestions.filter((q) => q.surveyId !== id);
    return { data: { success: true } };
  },

  // ============= QUESTIONS =============
  getSurveyQuestions: async (
    surveyId: number
  ): Promise<{ data: SurveyQuestion[] }> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const questions = mockQuestions
      .filter((q) => q.surveyId === surveyId)
      .sort((a, b) => a.orderIndex - b.orderIndex);
    return { data: questions };
  },

  addQuestion: async (
    data: CreateQuestionRequest
  ): Promise<{ data: SurveyQuestion }> => {
    await new Promise((resolve) => setTimeout(resolve, 300));

    const newQuestion: SurveyQuestion = {
      id: nextQuestionId++,
      surveyId: data.surveyId,
      questionBankId: data.questionBankId,
      questionText: data.questionText,
      questionType: data.questionType,
      category: data.category,
      options: data.options,
      settings: data.settings,
      isRequired: data.isRequired,
      orderIndex: data.orderIndex,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    mockQuestions.push(newQuestion);

    // Update survey question count
    const surveyIndex = mockSurveys.findIndex((s) => s.id === data.surveyId);
    if (surveyIndex !== -1) {
      mockSurveys[surveyIndex].questionCount++;
    }

    // Update question bank usage count
    if (data.questionBankId) {
      const bankIndex = mockQuestionBanks.findIndex(
        (qb) => qb.id === data.questionBankId
      );
      if (bankIndex !== -1) {
        mockQuestionBanks[bankIndex].usageCount++;
      }
    }

    return { data: newQuestion };
  },

  bulkAddQuestions: async (
    data: BulkCreateQuestionsRequest
  ): Promise<{ data: SurveyQuestion[] }> => {
    await new Promise((resolve) => setTimeout(resolve, 500));

    const newQuestions: SurveyQuestion[] = [];

    for (const questionData of data.questions) {
      const newQuestion: SurveyQuestion = {
        id: nextQuestionId++,
        surveyId: data.surveyId,
        questionBankId: questionData.questionBankId,
        questionText: questionData.questionText,
        questionType: questionData.questionType,
        category: questionData.category,
        options: questionData.options,
        settings: questionData.settings,
        isRequired: questionData.isRequired,
        orderIndex: questionData.orderIndex,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      mockQuestions.push(newQuestion);
      newQuestions.push(newQuestion);

      // Update question bank usage count
      if (questionData.questionBankId) {
        const bankIndex = mockQuestionBanks.findIndex(
          (qb) => qb.id === questionData.questionBankId
        );
        if (bankIndex !== -1) {
          mockQuestionBanks[bankIndex].usageCount++;
        }
      }
    }

    // Update survey question count
    const surveyIndex = mockSurveys.findIndex((s) => s.id === data.surveyId);
    if (surveyIndex !== -1) {
      mockSurveys[surveyIndex].questionCount += newQuestions.length;
    }

    return { data: newQuestions };
  },

  updateQuestion: async (
    surveyId: number,
    questionId: number,
    data: Partial<CreateQuestionRequest>
  ): Promise<{ data: SurveyQuestion }> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const index = mockQuestions.findIndex(
      (q) => q.id === questionId && q.surveyId === surveyId
    );
    if (index === -1) throw new Error("Question not found");

    mockQuestions[index] = {
      ...mockQuestions[index],
      ...data,
      updatedAt: new Date().toISOString(),
    };

    return { data: mockQuestions[index] };
  },

  deleteQuestion: async (
    surveyId: number,
    questionId: number
  ): Promise<{ data: { success: boolean } }> => {
    await new Promise((resolve) => setTimeout(resolve, 300));

    const question = mockQuestions.find(
      (q) => q.id === questionId && q.surveyId === surveyId
    );

    if (question?.questionBankId) {
      const bankIndex = mockQuestionBanks.findIndex(
        (qb) => qb.id === question.questionBankId
      );
      if (bankIndex !== -1 && mockQuestionBanks[bankIndex].usageCount > 0) {
        mockQuestionBanks[bankIndex].usageCount--;
      }
    }

    mockQuestions = mockQuestions.filter(
      (q) => !(q.id === questionId && q.surveyId === surveyId)
    );

    // Update survey question count
    const surveyIndex = mockSurveys.findIndex((s) => s.id === surveyId);
    if (surveyIndex !== -1 && mockSurveys[surveyIndex].questionCount > 0) {
      mockSurveys[surveyIndex].questionCount--;
    }

    return { data: { success: true } };
  },

  // ============= QUESTION BANKS =============
  getQuestionBanks: async (filters?: {
    category?: string;
    questionType?: string;
    isTemplate?: boolean;
  }): Promise<{ data: QuestionBank[] }> => {
    await new Promise((resolve) => setTimeout(resolve, 300));

    let filtered = [...mockQuestionBanks];

    if (filters?.category) {
      filtered = filtered.filter((qb) => qb.category === filters.category);
    }

    if (filters?.questionType) {
      filtered = filtered.filter(
        (qb) => qb.questionType === filters.questionType
      );
    }

    if (filters?.isTemplate !== undefined) {
      filtered = filtered.filter((qb) => qb.isTemplate === filters.isTemplate);
    }

    return { data: filtered };
  },

  getQuestionBankById: async (id: number): Promise<{ data: QuestionBank }> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const questionBank = mockQuestionBanks.find((qb) => qb.id === id);
    if (!questionBank) throw new Error("Question bank not found");
    return { data: questionBank };
  },

  createQuestionBank: async (
    data: CreateQuestionBankRequest
  ): Promise<{ data: QuestionBank }> => {
    await new Promise((resolve) => setTimeout(resolve, 500));

    const newQuestionBank: QuestionBank = {
      id: nextQuestionBankId++,
      question: data.question,
      questionType: data.questionType,
      category: data.category,
      options: data.options,
      settings: data.settings,
      isTemplate: data.isTemplate ?? true,
      usageCount: 0,
      createdBy: 1,
      creatorName: "Current User",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    mockQuestionBanks.push(newQuestionBank);
    return { data: newQuestionBank };
  },

  updateQuestionBank: async (
    id: number,
    data: UpdateQuestionBankRequest
  ): Promise<{ data: QuestionBank }> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const index = mockQuestionBanks.findIndex((qb) => qb.id === id);
    if (index === -1) throw new Error("Question bank not found");

    mockQuestionBanks[index] = {
      ...mockQuestionBanks[index],
      ...data,
      updatedAt: new Date().toISOString(),
    };

    return { data: mockQuestionBanks[index] };
  },

  deleteQuestionBank: async (
    id: number
  ): Promise<{ data: { success: boolean } }> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    mockQuestionBanks = mockQuestionBanks.filter((qb) => qb.id !== id);
    return { data: { success: true } };
  },
};

// ============= INITIALIZE SAMPLE DATA =============
mockSurveys = [
  {
    id: nextSurveyId++,
    title: "2024 Gender Sensitivity Training Needs Assessment",
    description:
      "Assess training needs across departments for gender mainstreaming initiatives",
    surveyType: "TrainingNeedsAssessment",
    status: "Active",
    shareLink: "abc123xyz",
    startDate: "2024-01-01T00:00:00.000Z",
    endDate: "2024-12-31T23:59:59.000Z",
    createdBy: 1,
    creatorName: "Admin User",
    creatorEmail: "admin@example.com",
    questionCount: 15,
    responseCount: 87,
    completionRate: 72.5,
    settings: {
      allowAnonymous: true,
      requireAuth: false,
      allowMultiple: false,
      showResults: false,
    },
    createdAt: "2024-11-01T08:30:00.000Z",
    updatedAt: "2024-11-15T10:20:00.000Z",
  },
  {
    id: nextSurveyId++,
    title: "Q4 2024 Program Evaluation Survey",
    description: "Evaluate the effectiveness of implemented GAD programs",
    surveyType: "ProgramEvaluation",
    status: "Draft",
    shareLink: "def456uvw",
    startDate: "2024-10-01T00:00:00.000Z",
    endDate: "2024-12-31T23:59:59.000Z",
    createdBy: 1,
    creatorName: "Admin User",
    creatorEmail: "admin@example.com",
    questionCount: 8,
    responseCount: 0,
    completionRate: 0,
    settings: {
      allowAnonymous: false,
      requireAuth: true,
      allowMultiple: false,
      showResults: true,
    },
    createdAt: "2024-11-10T14:00:00.000Z",
    updatedAt: "2024-11-10T14:00:00.000Z",
  },
];

// Initialize Question Banks with diverse templates
mockQuestionBanks = [
  {
    id: nextQuestionBankId++,
    question: "What is your current position/role in the organization?",
    questionType: "ShortText",
    category: "Demographics",
    isTemplate: true,
    usageCount: 45,
    createdBy: 1,
    creatorName: "System",
    createdAt: "2024-01-15T08:00:00.000Z",
    updatedAt: "2024-01-15T08:00:00.000Z",
  },
  {
    id: nextQuestionBankId++,
    question: "What is your department/office?",
    questionType: "Dropdown",
    category: "Demographics",
    options: [
      "Human Resources",
      "Finance",
      "Operations",
      "IT",
      "Marketing",
      "GAD Focal Point",
      "Other",
    ],
    isTemplate: true,
    usageCount: 52,
    createdBy: 1,
    creatorName: "System",
    createdAt: "2024-01-15T08:00:00.000Z",
    updatedAt: "2024-01-15T08:00:00.000Z",
  },
  {
    id: nextQuestionBankId++,
    question: "How long have you been working in this organization?",
    questionType: "MultipleChoice",
    category: "Demographics",
    options: [
      "Less than 1 year",
      "1-3 years",
      "4-6 years",
      "7-10 years",
      "More than 10 years",
    ],
    isTemplate: true,
    usageCount: 38,
    createdBy: 1,
    creatorName: "System",
    createdAt: "2024-01-15T08:00:00.000Z",
    updatedAt: "2024-01-15T08:00:00.000Z",
  },
  {
    id: nextQuestionBankId++,
    question:
      "Have you attended any gender sensitivity or GAD-related training in the past year?",
    questionType: "YesNo",
    category: "Training",
    isTemplate: true,
    usageCount: 67,
    createdBy: 1,
    creatorName: "System",
    createdAt: "2024-01-15T08:00:00.000Z",
    updatedAt: "2024-01-15T08:00:00.000Z",
  },
  {
    id: nextQuestionBankId++,
    question:
      "Rate your understanding of Gender and Development (GAD) concepts",
    questionType: "Scale",
    category: "Training",
    settings: {
      min: 1,
      max: 5,
      minLabel: "No understanding",
      maxLabel: "Expert level",
    },
    isTemplate: true,
    usageCount: 43,
    createdBy: 1,
    creatorName: "System",
    createdAt: "2024-01-15T08:00:00.000Z",
    updatedAt: "2024-01-15T08:00:00.000Z",
  },
  {
    id: nextQuestionBankId++,
    question:
      "Which GAD topics would you like to learn more about? (Select all that apply)",
    questionType: "Checkbox",
    category: "Training",
    options: [
      "Gender Mainstreaming",
      "Women's Empowerment",
      "Gender-Based Violence Prevention",
      "Gender-Responsive Budgeting",
      "Work-Life Balance",
      "Gender-Fair Language",
      "LGBTQ+ Inclusion",
    ],
    isTemplate: true,
    usageCount: 29,
    createdBy: 1,
    creatorName: "System",
    createdAt: "2024-01-15T08:00:00.000Z",
    updatedAt: "2024-01-15T08:00:00.000Z",
  },
  {
    id: nextQuestionBankId++,
    question:
      "Rate your satisfaction with the workplace environment regarding gender equality",
    questionType: "Rating",
    category: "WorkEnvironment",
    settings: {
      max: 5,
    },
    isTemplate: true,
    usageCount: 31,
    createdBy: 1,
    creatorName: "System",
    createdAt: "2024-01-15T08:00:00.000Z",
    updatedAt: "2024-01-15T08:00:00.000Z",
  },
  {
    id: nextQuestionBankId++,
    question:
      "Does your workplace have policies that support work-life balance?",
    questionType: "YesNo",
    category: "PolicyAwareness",
    isTemplate: true,
    usageCount: 22,
    createdBy: 1,
    creatorName: "System",
    createdAt: "2024-01-15T08:00:00.000Z",
    updatedAt: "2024-01-15T08:00:00.000Z",
  },
  {
    id: nextQuestionBankId++,
    question: "Are you aware of the organization's GAD Plan and Budget?",
    questionType: "MultipleChoice",
    category: "PolicyAwareness",
    options: [
      "Yes, very familiar",
      "Somewhat familiar",
      "Heard of it but not familiar",
      "Not aware at all",
    ],
    isTemplate: true,
    usageCount: 18,
    createdBy: 1,
    creatorName: "System",
    createdAt: "2024-01-15T08:00:00.000Z",
    updatedAt: "2024-01-15T08:00:00.000Z",
  },
  {
    id: nextQuestionBankId++,
    question:
      "How effective do you think the organization is in promoting gender equality?",
    questionType: "Scale",
    category: "Impact",
    settings: {
      min: 1,
      max: 10,
      minLabel: "Not effective",
      maxLabel: "Highly effective",
    },
    isTemplate: true,
    usageCount: 26,
    createdBy: 1,
    creatorName: "System",
    createdAt: "2024-01-15T08:00:00.000Z",
    updatedAt: "2024-01-15T08:00:00.000Z",
  },
  {
    id: nextQuestionBankId++,
    question:
      "What improvements would you suggest for better gender mainstreaming in the organization?",
    questionType: "LongText",
    category: "Satisfaction",
    isTemplate: true,
    usageCount: 15,
    createdBy: 1,
    creatorName: "System",
    createdAt: "2024-01-15T08:00:00.000Z",
    updatedAt: "2024-01-15T08:00:00.000Z",
  },
  {
    id: nextQuestionBankId++,
    question: "Rank the following GAD activities by importance to you",
    questionType: "RankingOrder",
    category: "Satisfaction",
    options: [
      "Training and Capacity Building",
      "Policy Development",
      "Gender-Responsive Budgeting",
      "Community Outreach Programs",
      "Research and Data Collection",
    ],
    isTemplate: true,
    usageCount: 12,
    createdBy: 1,
    creatorName: "System",
    createdAt: "2024-01-15T08:00:00.000Z",
    updatedAt: "2024-01-15T08:00:00.000Z",
  },
];

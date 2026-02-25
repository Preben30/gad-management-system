import { z } from "zod";

// Enums
export const SurveyTypeEnum = z.enum([
	"TrainingNeedsAssessment",
	"ProgramEvaluation",
	"FocalPointAssessment",
	"GenderAudit",
	"CustomSurvey",
]);

export const SurveyStatusEnum = z.enum([
	"Draft",
	"Active",
	"Closed",
	"Archived",
]);

export const QuestionTypeEnum = z.enum([
	"MultipleChoice",
	"Checkbox",
	"ShortText",
	"LongText",
	"Rating",
	"Scale",
	"YesNo",
	"Dropdown",
	"RankingOrder",
]);

export const QuestionCategoryEnum = z.enum([
	"Demographics",
	"Training",
	"WorkEnvironment",
	"GenderSensitivity",
	"PolicyAwareness",
	"ResourceAllocation",
	"Impact",
	"Satisfaction",
	"Custom",
]);

// Survey Settings Schema
const surveySettingsSchema = z.object({
	allowAnonymous: z.boolean().default(false),
	requireAuth: z.boolean().default(true),
	allowMultiple: z.boolean().default(false),
	showResults: z.boolean().default(false),
});

// Question Settings Schema
const questionSettingsSchema = z.object({
	min: z.number().optional(),
	max: z.number().optional(),
	scale: z.number().optional(),
	allowOther: z.boolean().optional(),
});

// Create Survey Schema
export const createSurveySchema = z.object({
	title: z.string().min(3, "Title must be at least 3 characters"),
	description: z.string().min(10, "Description must be at least 10 characters"),
	surveyType: SurveyTypeEnum,
	startDate: z.string().datetime().optional(),
	endDate: z.string().datetime().optional(),
	settings: surveySettingsSchema.optional(),
});

export type CreateSurveyInput = z.infer<typeof createSurveySchema>;

// Update Survey Schema
export const updateSurveySchema = z.object({
	title: z.string().min(3).optional(),
	description: z.string().min(10).optional(),
	surveyType: SurveyTypeEnum.optional(),
	status: SurveyStatusEnum.optional(),
	startDate: z.string().datetime().optional(),
	endDate: z.string().datetime().optional(),
	settings: surveySettingsSchema.optional(),
});

export type UpdateSurveyInput = z.infer<typeof updateSurveySchema>;

// Update Survey Status Schema
export const updateSurveyStatusSchema = z.object({
	status: SurveyStatusEnum,
});

export type UpdateSurveyStatusInput = z.infer<typeof updateSurveyStatusSchema>;

// Filter Survey Schema
export const filterSurveySchema = z.object({
	status: SurveyStatusEnum.optional(),
	surveyType: SurveyTypeEnum.optional(),
	createdBy: z.coerce.number().positive().optional(),
	startDateFrom: z.string().datetime().optional(),
	startDateTo: z.string().datetime().optional(),
	endDateFrom: z.string().datetime().optional(),
	endDateTo: z.string().datetime().optional(),
});

export type FilterSurveyInput = z.infer<typeof filterSurveySchema>;

// Question Bank Schemas
export const createQuestionBankSchema = z.object({
	question: z.string().min(5, "Question must be at least 5 characters"),
	questionType: QuestionTypeEnum,
	category: QuestionCategoryEnum,
	options: z.array(z.string()).optional(), // Will be JSON stringified
	isTemplate: z.boolean().default(true),
});

export type CreateQuestionBankInput = z.infer<typeof createQuestionBankSchema>;

export const updateQuestionBankSchema = z.object({
	question: z.string().min(5).optional(),
	questionType: QuestionTypeEnum.optional(),
	category: QuestionCategoryEnum.optional(),
	options: z.array(z.string()).optional(),
	isTemplate: z.boolean().optional(),
});

export type UpdateQuestionBankInput = z.infer<typeof updateQuestionBankSchema>;

export const filterQuestionBankSchema = z.object({
	category: QuestionCategoryEnum.optional(),
	questionType: QuestionTypeEnum.optional(),
	isTemplate: z.coerce.boolean().optional(),
	createdBy: z.coerce.number().positive().optional(),
});

export type FilterQuestionBankInput = z.infer<typeof filterQuestionBankSchema>;

// Survey Question Schemas
export const createSurveyQuestionSchema = z.object({
	surveyId: z.number().positive(),
	questionBankId: z.number().positive().optional(),
	questionText: z.string().min(5),
	questionType: QuestionTypeEnum,
	category: QuestionCategoryEnum,
	options: z.array(z.string()).optional(),
	isRequired: z.boolean().default(false),
	orderIndex: z.number().int().min(0),
	settings: questionSettingsSchema.optional(),
});

export type CreateSurveyQuestionInput = z.infer<
	typeof createSurveyQuestionSchema
>;

export const updateSurveyQuestionSchema = z.object({
	questionText: z.string().min(5).optional(),
	questionType: QuestionTypeEnum.optional(),
	category: QuestionCategoryEnum.optional(),
	options: z.array(z.string()).optional(),
	isRequired: z.boolean().optional(),
	orderIndex: z.number().int().min(0).optional(),
	settings: questionSettingsSchema.optional(),
});

export type UpdateSurveyQuestionInput = z.infer<
	typeof updateSurveyQuestionSchema
>;

// Survey Response Schemas
export const createSurveyResponseSchema = z.object({
	surveyId: z.number().positive(),
	isAnonymous: z.boolean().default(false),
	respondentId: z.number().positive().optional(),
	ipAddress: z.string().optional(),
	userAgent: z.string().optional(),
});

export type CreateSurveyResponseInput = z.infer<
	typeof createSurveyResponseSchema
>;

export const submitSurveyAnswerSchema = z.object({
	responseId: z.number().positive(),
	questionId: z.number().positive(),
	answerText: z.string(), // Can be JSON string for complex answers
});

export type SubmitSurveyAnswerInput = z.infer<typeof submitSurveyAnswerSchema>;

export const completeSurveyResponseSchema = z.object({
	responseId: z.number().positive(),
});

export type CompleteSurveyResponseInput = z.infer<
	typeof completeSurveyResponseSchema
>;

// Bulk Add Questions Schema
export const bulkAddQuestionsSchema = z.object({
	surveyId: z.number().positive(),
	questions: z.array(
		z.object({
			questionBankId: z.number().positive().optional(),
			questionText: z.string().min(5),
			questionType: QuestionTypeEnum,
			category: QuestionCategoryEnum,
			options: z.array(z.string()).optional(),
			isRequired: z.boolean().default(false),
			orderIndex: z.number().int().min(0),
			settings: questionSettingsSchema.optional(),
		}),
	),
});

export type BulkAddQuestionsInput = z.infer<typeof bulkAddQuestionsSchema>;

import { nanoid } from "nanoid";
import prisma from "../../config/prisma.js";
import type {
	BulkAddQuestionsInput,
	CreateQuestionBankInput,
	CreateSurveyInput,
	CreateSurveyQuestionInput,
	CreateSurveyResponseInput,
	FilterQuestionBankInput,
	FilterSurveyInput,
	SubmitSurveyAnswerInput,
	UpdateQuestionBankInput,
	UpdateSurveyInput,
	UpdateSurveyQuestionInput,
} from "./survey.schema.js";

class SurveyService {
	// ============ SURVEY CRUD ============

	async create(data: CreateSurveyInput, createdBy: number) {
		const shareLink = nanoid(10); // Generate unique share link

		const survey = await prisma.survey.create({
			data: {
				...data,
				createdBy,
				shareLink,
				startDate: data.startDate ? new Date(data.startDate) : null,
				endDate: data.endDate ? new Date(data.endDate) : null,
				settings: data.settings ? JSON.stringify(data.settings) : null,
			},
			include: {
				creator: {
					select: {
						id: true,
						firstName: true,
						lastName: true,
						email: true,
					},
				},
				_count: {
					select: {
						questions: true,
						responses: true,
					},
				},
			},
		});

		return this.transformSurvey(survey);
	}

	async getAll(filters?: FilterSurveyInput) {
		const where: {
			status?: string;
			surveyType?: string;
			createdBy?: number;
			startDate?: { gte?: Date; lte?: Date };
			endDate?: { gte?: Date; lte?: Date };
		} = {};

		if (filters?.status) where.status = filters.status;
		if (filters?.surveyType) where.surveyType = filters.surveyType;
		if (filters?.createdBy) where.createdBy = filters.createdBy;

		if (filters?.startDateFrom || filters?.startDateTo) {
			where.startDate = {};
			if (filters.startDateFrom)
				where.startDate.gte = new Date(filters.startDateFrom);
			if (filters.startDateTo)
				where.startDate.lte = new Date(filters.startDateTo);
		}

		if (filters?.endDateFrom || filters?.endDateTo) {
			where.endDate = {};
			if (filters.endDateFrom)
				where.endDate.gte = new Date(filters.endDateFrom);
			if (filters.endDateTo) where.endDate.lte = new Date(filters.endDateTo);
		}

		const surveys = await prisma.survey.findMany({
			where: where as never,
			include: {
				creator: {
					select: {
						id: true,
						firstName: true,
						lastName: true,
						email: true,
					},
				},
				_count: {
					select: {
						questions: true,
						responses: true,
					},
				},
			},
			orderBy: [{ status: "asc" }, { createdAt: "desc" }],
		});

		return surveys.map((survey) => this.transformSurvey(survey as never));
	}

	async getById(id: number) {
		const survey = await prisma.survey.findUnique({
			where: { id },
			include: {
				creator: {
					select: {
						id: true,
						firstName: true,
						lastName: true,
						email: true,
					},
				},
				questions: {
					orderBy: { orderIndex: "asc" },
					include: {
						questionBank: {
							select: {
								id: true,
								question: true,
								category: true,
							},
						},
					},
				},
				_count: {
					select: {
						responses: true,
					},
				},
			},
		});

		if (!survey) return null;

		return this.transformSurveyWithQuestions(survey);
	}

	async getByShareLink(shareLink: string) {
		const survey = await prisma.survey.findUnique({
			where: { shareLink },
			include: {
				questions: {
					orderBy: { orderIndex: "asc" },
				},
				_count: {
					select: {
						responses: true,
					},
				},
			},
		});

		if (!survey) return null;
		if (survey.status !== "Active") return null; // Only active surveys can be accessed via share link

		return this.transformSurveyWithQuestions(survey);
	}

	async update(id: number, data: UpdateSurveyInput) {
		const updateData = { ...data } as {
			title?: string;
			description?: string | null;
			surveyType?: string;
			status?: string;
			startDate?: Date;
			endDate?: Date;
			settings?: string;
		};

		if (data.startDate) updateData.startDate = new Date(data.startDate);
		if (data.endDate) updateData.endDate = new Date(data.endDate);
		if (data.settings) updateData.settings = JSON.stringify(data.settings);

		const survey = await prisma.survey.update({
			where: { id },
			data: updateData as never,
			include: {
				creator: {
					select: {
						id: true,
						firstName: true,
						lastName: true,
						email: true,
					},
				},
				_count: {
					select: {
						questions: true,
						responses: true,
					},
				},
			},
		});

		return this.transformSurvey(survey as never);
	}

	async updateStatus(id: number, status: string) {
		const survey = await prisma.survey.update({
			where: { id },
			data: { status: status as never },
			include: {
				creator: {
					select: {
						id: true,
						firstName: true,
						lastName: true,
						email: true,
					},
				},
				_count: {
					select: {
						questions: true,
						responses: true,
					},
				},
			},
		});

		return this.transformSurvey(survey);
	}

	async delete(id: number) {
		await prisma.survey.delete({
			where: { id },
		});
	}

	async exists(id: number): Promise<boolean> {
		const count = await prisma.survey.count({
			where: { id },
		});
		return count > 0;
	}

	// ============ STATISTICS ============

	async getStatistics() {
		const [total, active, draft, closed, archived] = await Promise.all([
			prisma.survey.count(),
			prisma.survey.count({ where: { status: "Active" } }),
			prisma.survey.count({ where: { status: "Draft" } }),
			prisma.survey.count({ where: { status: "Closed" } }),
			prisma.survey.count({ where: { status: "Archived" } }),
		]);

		const totalResponses = await prisma.surveyResponse.count({
			where: { isComplete: true },
		});

		return {
			totalSurveys: total,
			activeSurveys: active,
			draftSurveys: draft,
			closedSurveys: closed,
			archivedSurveys: archived,
			totalResponses,
		};
	}

	async getSurveyAnalytics(surveyId: number) {
		const [survey, totalResponses, completeResponses, questions] =
			await Promise.all([
				prisma.survey.findUnique({ where: { id: surveyId } }),
				prisma.surveyResponse.count({ where: { surveyId } }),
				prisma.surveyResponse.count({
					where: { surveyId, isComplete: true },
				}),
				prisma.surveyQuestion.count({ where: { surveyId } }),
			]);

		if (!survey) return null;

		const completionRate =
			totalResponses > 0 ? (completeResponses / totalResponses) * 100 : 0;

		return {
			surveyId,
			title: survey.title,
			status: survey.status,
			totalQuestions: questions,
			totalResponses,
			completeResponses,
			incompleteResponses: totalResponses - completeResponses,
			completionRate: Number.parseFloat(completionRate.toFixed(2)),
		};
	}

	// ============ QUESTION BANK ============

	async createQuestionBank(data: CreateQuestionBankInput, createdBy?: number) {
		const questionBank = await prisma.questionBank.create({
			data: {
				...data,
				options: data.options ? JSON.stringify(data.options) : null,
				createdBy: createdBy || null,
			},
		});

		return this.transformQuestionBank(questionBank);
	}

	async getAllQuestionBanks(filters?: FilterQuestionBankInput) {
		const where = {} as {
			category?: string;
			questionType?: string;
			isTemplate?: boolean;
			createdBy?: number;
		};

		if (filters?.category) where.category = filters.category;
		if (filters?.questionType) where.questionType = filters.questionType;
		if (filters?.isTemplate !== undefined)
			where.isTemplate = filters.isTemplate;
		if (filters?.createdBy) where.createdBy = filters.createdBy;

		const questionBanks = await prisma.questionBank.findMany({
			where: where as never,
			orderBy: [{ category: "asc" }, { createdAt: "desc" }],
		});

		return questionBanks.map((qb) => this.transformQuestionBank(qb as never));
	}

	async getQuestionBankById(id: number) {
		const questionBank = await prisma.questionBank.findUnique({
			where: { id },
			include: {
				_count: {
					select: {
						usedInQuestions: true,
					},
				},
			},
		});

		if (!questionBank) return null;

		return {
			...this.transformQuestionBank(questionBank),
			usageCount: questionBank._count.usedInQuestions,
		};
	}

	async updateQuestionBank(id: number, data: UpdateQuestionBankInput) {
		const updateData = { ...data } as {
			question?: string;
			questionType?: string;
			category?: string | null;
			options?: string;
			isTemplate?: boolean;
			settings?: string;
		};

		if (data.options) updateData.options = JSON.stringify(data.options);

		const questionBank = await prisma.questionBank.update({
			where: { id },
			data: updateData as never,
		});

		return this.transformQuestionBank(questionBank);
	}

	async deleteQuestionBank(id: number) {
		await prisma.questionBank.delete({
			where: { id },
		});
	}

	// ============ SURVEY QUESTIONS ============

	async createSurveyQuestion(data: CreateSurveyQuestionInput) {
		const question = await prisma.surveyQuestion.create({
			data: {
				...data,
				options: data.options ? JSON.stringify(data.options) : null,
				settings: data.settings ? JSON.stringify(data.settings) : null,
			},
			include: {
				questionBank: {
					select: {
						id: true,
						question: true,
						category: true,
					},
				},
			},
		});

		return this.transformSurveyQuestion(question);
	}

	async bulkAddQuestions(data: BulkAddQuestionsInput) {
		const questions = await prisma.$transaction(
			data.questions.map((q) =>
				prisma.surveyQuestion.create({
					data: {
						surveyId: data.surveyId,
						questionBankId: q.questionBankId || null,
						questionText: q.questionText,
						questionType: q.questionType,
						category: q.category,
						options: q.options ? JSON.stringify(q.options) : null,
						isRequired: q.isRequired,
						orderIndex: q.orderIndex,
						settings: q.settings ? JSON.stringify(q.settings) : null,
					},
				}),
			),
		);

		return questions.map((q) => this.transformSurveyQuestion(q));
	}

	async getSurveyQuestions(surveyId: number) {
		const questions = await prisma.surveyQuestion.findMany({
			where: { surveyId },
			orderBy: { orderIndex: "asc" },
			include: {
				questionBank: {
					select: {
						id: true,
						question: true,
						category: true,
					},
				},
			},
		});

		return questions.map((q) => this.transformSurveyQuestion(q));
	}

	async updateSurveyQuestion(id: number, data: UpdateSurveyQuestionInput) {
		const updateData = { ...data } as {
			questionText?: string;
			questionType?: string;
			category?: string | null;
			options?: string;
			isRequired?: boolean;
			orderIndex?: number;
			settings?: string;
		};

		if (data.options) updateData.options = JSON.stringify(data.options);
		if (data.settings) updateData.settings = JSON.stringify(data.settings);

		const question = await prisma.surveyQuestion.update({
			where: { id },
			data: updateData as never,
			include: {
				questionBank: {
					select: {
						id: true,
						question: true,
						category: true,
					},
				},
			},
		});

		return this.transformSurveyQuestion(question as never);
	}

	async deleteSurveyQuestion(id: number) {
		await prisma.surveyQuestion.delete({
			where: { id },
		});
	}

	// ============ SURVEY RESPONSES ============

	async createResponse(data: CreateSurveyResponseInput) {
		const response = await prisma.surveyResponse.create({
			data: {
				...data,
				respondentId: data.respondentId || null,
			},
		});

		return response;
	}

	async submitAnswer(data: SubmitSurveyAnswerInput) {
		const answer = await prisma.surveyAnswer.create({
			data,
		});

		return answer;
	}

	async completeResponse(responseId: number) {
		const response = await prisma.surveyResponse.update({
			where: { id: responseId },
			data: {
				isComplete: true,
				completedAt: new Date(),
			},
		});

		return response;
	}

	async getResponsesBySurvey(surveyId: number, completeOnly = false) {
		const where = { surveyId } as { surveyId: number; isComplete?: boolean };
		if (completeOnly) where.isComplete = true;

		const responses = await prisma.surveyResponse.findMany({
			where,
			include: {
				answers: {
					include: {
						question: {
							select: {
								id: true,
								questionText: true,
								questionType: true,
								category: true,
							},
						},
					},
				},
			},
			orderBy: { createdAt: "desc" },
		});

		return responses.map((r) => this.transformResponse(r));
	}

	async getResponseById(id: number) {
		const response = await prisma.surveyResponse.findUnique({
			where: { id },
			include: {
				survey: {
					select: {
						id: true,
						title: true,
						surveyType: true,
					},
				},
				answers: {
					include: {
						question: {
							select: {
								id: true,
								questionText: true,
								questionType: true,
								category: true,
								options: true,
							},
						},
					},
				},
			},
		});

		if (!response) return null;

		return this.transformResponse(response);
	}

	// ============ TRANSFORMERS ============

	private transformSurvey(survey: {
		id: number;
		title: string;
		description: string | null;
		surveyType: string;
		status: string;
		startDate: Date | null;
		endDate: Date | null;
		shareLink: string | null;
		settings: string | null;
		createdBy: number;
		createdAt: Date;
		updatedAt: Date;
		creator?: {
			id: number;
			firstName: string;
			lastName: string;
			email: string;
		};
		_count?: { questions?: number; responses?: number };
	}) {
		const settings = survey.settings ? JSON.parse(survey.settings) : null;

		return {
			id: survey.id,
			title: survey.title,
			description: survey.description,
			surveyType: survey.surveyType,
			status: survey.status,
			startDate: survey.startDate,
			endDate: survey.endDate,
			shareLink: survey.shareLink,
			settings,
			createdAt: survey.createdAt,
			updatedAt: survey.updatedAt,
			creator: survey.creator
				? {
						id: survey.creator.id,
						name: `${survey.creator.firstName} ${survey.creator.lastName}`,
						email: survey.creator.email,
					}
				: null,
			totalQuestions: survey._count?.questions || 0,
			totalResponses: survey._count?.responses || 0,
		};
	}

	private transformSurveyWithQuestions(survey: {
		id: number;
		title: string;
		description: string | null;
		surveyType: string;
		status: string;
		startDate: Date | null;
		endDate: Date | null;
		shareLink: string | null;
		settings: string | null;
		createdBy: number;
		createdAt: Date;
		updatedAt: Date;
		creator?: {
			id: number;
			firstName: string;
			lastName: string;
			email: string;
		};
		_count?: { questions?: number; responses: number };
		questions?: Array<{
			id: number;
			surveyId: number;
			questionBankId: number | null;
			questionText: string;
			questionType: string;
			category: string | null;
			options: string | null;
			isRequired: boolean;
			orderIndex: number;
			settings: string | null;
			createdAt: Date;
			updatedAt: Date;
			questionBank?: { id: number; question: string } | null;
		}>;
	}) {
		const base = this.transformSurvey(survey);

		return {
			...base,
			questions: survey.questions
				? survey.questions.map((q) => this.transformSurveyQuestion(q))
				: [],
		};
	}

	private transformQuestionBank(questionBank: {
		id: number;
		question: string;
		questionType: string;
		category: string | null;
		options: string | null;
		isTemplate: boolean;
		settings?: string | null;
		createdBy: number | null;
		createdAt: Date;
		updatedAt: Date;
	}) {
		return {
			id: questionBank.id,
			question: questionBank.question,
			questionType: questionBank.questionType,
			category: questionBank.category,
			options: questionBank.options ? JSON.parse(questionBank.options) : null,
			isTemplate: questionBank.isTemplate,
			createdBy: questionBank.createdBy,
			createdAt: questionBank.createdAt,
			updatedAt: questionBank.updatedAt,
		};
	}

	private transformSurveyQuestion(question: {
		id: number;
		surveyId: number;
		questionBankId: number | null;
		questionText: string;
		questionType: string;
		category: string | null;
		options: string | null;
		isRequired: boolean;
		orderIndex: number;
		settings: string | null;
		createdAt: Date;
		updatedAt: Date;
		questionBank?: { id: number; question: string } | null;
	}) {
		return {
			id: question.id,
			surveyId: question.surveyId,
			questionBankId: question.questionBankId,
			questionText: question.questionText,
			questionType: question.questionType,
			category: question.category,
			options: question.options ? JSON.parse(question.options) : null,
			isRequired: question.isRequired,
			orderIndex: question.orderIndex,
			settings: question.settings ? JSON.parse(question.settings) : null,
			createdAt: question.createdAt,
			updatedAt: question.updatedAt,
			questionBank: question.questionBank || null,
		};
	}

	private transformResponse(response: {
		id: number;
		surveyId: number;
		respondentId: number | null;
		isAnonymous: boolean;
		isComplete: boolean;
		startedAt: Date;
		completedAt: Date | null;
		createdAt: Date;
		updatedAt: Date;
		survey?: object | null;
		answers?: Array<{
			id: number;
			questionId: number;
			answerText: string;
			createdAt: Date;
			question?: object | null;
		}>;
	}) {
		return {
			id: response.id,
			surveyId: response.surveyId,
			respondentId: response.respondentId,
			isAnonymous: response.isAnonymous,
			isComplete: response.isComplete,
			startedAt: response.startedAt,
			completedAt: response.completedAt,
			createdAt: response.createdAt,
			updatedAt: response.updatedAt,
			survey: response.survey || null,
			answers: response.answers
				? response.answers.map((a) => ({
						id: a.id,
						questionId: a.questionId,
						answerText: a.answerText,
						question: a.question || null,
						createdAt: a.createdAt,
					}))
				: [],
		};
	}
}

export const surveyService = new SurveyService();

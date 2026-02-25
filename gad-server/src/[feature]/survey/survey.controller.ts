import type { Request, Response } from "express";
import { errorResponse, successResponse } from "../../util/apiResponse.js";
import {
	bulkAddQuestionsSchema,
	completeSurveyResponseSchema,
	createQuestionBankSchema,
	createSurveyQuestionSchema,
	createSurveyResponseSchema,
	createSurveySchema,
	filterQuestionBankSchema,
	filterSurveySchema,
	submitSurveyAnswerSchema,
	updateQuestionBankSchema,
	updateSurveyQuestionSchema,
	updateSurveySchema,
	updateSurveyStatusSchema,
} from "./survey.schema.js";
import { surveyService } from "./survey.service.js";

export const surveyController = {
	// ============ SURVEY CRUD ============

	getAll: async (req: Request, res: Response) => {
		try {
			const parsed = filterSurveySchema.safeParse(req.query);
			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid filter parameters", parsed.error));
			}
			const surveys = await surveyService.getAll(parsed.data);
			res.json(successResponse("Fetched surveys successfully", surveys));
		} catch (error) {
			res.status(500).json(errorResponse("Failed to fetch surveys", error));
		}
	},

	getById: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			const survey = await surveyService.getById(id);
			if (!survey)
				return res
					.status(404)
					.json(errorResponse("Survey not found", "No record found"));
			res.json(successResponse("Fetched survey successfully", survey));
		} catch (error) {
			res.status(500).json(errorResponse("Failed to fetch survey", error));
		}
	},

	getByShareLink: async (req: Request, res: Response) => {
		try {
			const shareLink = req.params.shareLink;
			const survey = await surveyService.getByShareLink(shareLink);
			res.json(successResponse("Fetched survey successfully", survey));
		} catch (error) {
			res
				.status(404)
				.json(errorResponse("Survey not found or not accessible", error));
		}
	},

	create: async (req: Request, res: Response) => {
		try {
			const parsed = await createSurveySchema.safeParseAsync(req.body);
			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid input data", parsed.error));
			}
			const createdBy = req.auth?.user_id;
			if (!createdBy) {
				return res
					.status(401)
					.json(
						errorResponse("Authentication required", "User not authenticated"),
					);
			}
			const survey = await surveyService.create(parsed.data, createdBy);
			res
				.status(201)
				.json(successResponse("Survey created successfully", survey));
		} catch (error) {
			console.log(error);
			res.status(400).json(errorResponse("Failed to create survey", error));
		}
	},

	update: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			const parsed = updateSurveySchema.parse(req.body);
			const survey = await surveyService.update(id, parsed);
			res.json(successResponse("Survey updated successfully", survey));
		} catch (error) {
			res.status(400).json(errorResponse("Failed to update survey", error));
		}
	},

	updateStatus: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			const parsed = updateSurveyStatusSchema.parse(req.body);
			const survey = await surveyService.updateStatus(id, parsed.status);
			res.json(successResponse("Survey status updated successfully", survey));
		} catch (error) {
			res
				.status(400)
				.json(errorResponse("Failed to update survey status", error));
		}
	},

	delete: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			await surveyService.delete(id);
			res.json(successResponse("Survey deleted successfully"));
		} catch (error) {
			res.status(400).json(errorResponse("Failed to delete survey", error));
		}
	},

	// ============ STATISTICS ============

	getStatistics: async (_req: Request, res: Response) => {
		try {
			const statistics = await surveyService.getStatistics();
			res.json(
				successResponse("Fetched survey statistics successfully", statistics),
			);
		} catch (error) {
			res
				.status(500)
				.json(errorResponse("Failed to fetch survey statistics", error));
		}
	},

	getSurveyAnalytics: async (req: Request, res: Response) => {
		try {
			const surveyId = Number(req.params.surveyId);
			const analytics = await surveyService.getSurveyAnalytics(surveyId);
			res.json(
				successResponse("Fetched survey analytics successfully", analytics),
			);
		} catch (error) {
			res
				.status(500)
				.json(errorResponse("Failed to fetch survey analytics", error));
		}
	},

	// ============ QUESTION BANK ============

	createQuestionBank: async (req: Request, res: Response) => {
		try {
			const parsed = await createQuestionBankSchema.safeParseAsync(req.body);
			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid input data", parsed.error));
			}
			const createdBy = req.auth?.user_id;
			const questionBank = await surveyService.createQuestionBank(
				parsed.data,
				createdBy,
			);
			res
				.status(201)
				.json(
					successResponse("Question bank created successfully", questionBank),
				);
		} catch (error) {
			res
				.status(400)
				.json(errorResponse("Failed to create question bank", error));
		}
	},

	getAllQuestionBanks: async (req: Request, res: Response) => {
		try {
			const parsed = filterQuestionBankSchema.safeParse(req.query);
			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid filter parameters", parsed.error));
			}
			const questionBanks = await surveyService.getAllQuestionBanks(
				parsed.data,
			);
			res.json(
				successResponse("Fetched question banks successfully", questionBanks),
			);
		} catch (error) {
			res
				.status(500)
				.json(errorResponse("Failed to fetch question banks", error));
		}
	},

	getQuestionBankById: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			const questionBank = await surveyService.getQuestionBankById(id);
			if (!questionBank)
				return res
					.status(404)
					.json(errorResponse("Question bank not found", "No record found"));
			res.json(
				successResponse("Fetched question bank successfully", questionBank),
			);
		} catch (error) {
			res
				.status(500)
				.json(errorResponse("Failed to fetch question bank", error));
		}
	},

	updateQuestionBank: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			const parsed = updateQuestionBankSchema.parse(req.body);
			const questionBank = await surveyService.updateQuestionBank(id, parsed);
			res.json(
				successResponse("Question bank updated successfully", questionBank),
			);
		} catch (error) {
			res
				.status(400)
				.json(errorResponse("Failed to update question bank", error));
		}
	},

	deleteQuestionBank: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			await surveyService.deleteQuestionBank(id);
			res.json(successResponse("Question bank deleted successfully"));
		} catch (error) {
			res
				.status(400)
				.json(errorResponse("Failed to delete question bank", error));
		}
	},

	// ============ SURVEY QUESTIONS ============

	createSurveyQuestion: async (req: Request, res: Response) => {
		try {
			const parsed = await createSurveyQuestionSchema.safeParseAsync(req.body);
			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid input data", parsed.error));
			}
			const question = await surveyService.createSurveyQuestion(parsed.data);
			res
				.status(201)
				.json(
					successResponse("Survey question created successfully", question),
				);
		} catch (error) {
			res
				.status(400)
				.json(errorResponse("Failed to create survey question", error));
		}
	},

	bulkAddQuestions: async (req: Request, res: Response) => {
		try {
			const parsed = await bulkAddQuestionsSchema.safeParseAsync(req.body);
			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid input data", parsed.error));
			}
			const questions = await surveyService.bulkAddQuestions(parsed.data);
			res
				.status(201)
				.json(successResponse("Questions added successfully", questions));
		} catch (error) {
			res.status(400).json(errorResponse("Failed to add questions", error));
		}
	},

	getSurveyQuestions: async (req: Request, res: Response) => {
		try {
			const surveyId = Number(req.params.surveyId);
			const questions = await surveyService.getSurveyQuestions(surveyId);
			res.json(
				successResponse("Fetched survey questions successfully", questions),
			);
		} catch (error) {
			res
				.status(500)
				.json(errorResponse("Failed to fetch survey questions", error));
		}
	},

	updateSurveyQuestion: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			const parsed = updateSurveyQuestionSchema.parse(req.body);
			const question = await surveyService.updateSurveyQuestion(id, parsed);
			res.json(
				successResponse("Survey question updated successfully", question),
			);
		} catch (error) {
			res
				.status(400)
				.json(errorResponse("Failed to update survey question", error));
		}
	},

	deleteSurveyQuestion: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			await surveyService.deleteSurveyQuestion(id);
			res.json(successResponse("Survey question deleted successfully"));
		} catch (error) {
			res
				.status(400)
				.json(errorResponse("Failed to delete survey question", error));
		}
	},

	// ============ SURVEY RESPONSES ============

	createResponse: async (req: Request, res: Response) => {
		try {
			const parsed = await createSurveyResponseSchema.safeParseAsync(req.body);
			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid input data", parsed.error));
			}
			const response = await surveyService.createResponse(parsed.data);
			res
				.status(201)
				.json(
					successResponse("Survey response created successfully", response),
				);
		} catch (error) {
			res
				.status(400)
				.json(errorResponse("Failed to create survey response", error));
		}
	},

	submitAnswer: async (req: Request, res: Response) => {
		try {
			const parsed = await submitSurveyAnswerSchema.safeParseAsync(req.body);
			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid input data", parsed.error));
			}
			const answer = await surveyService.submitAnswer(parsed.data);
			res
				.status(201)
				.json(successResponse("Answer submitted successfully", answer));
		} catch (error) {
			res.status(400).json(errorResponse("Failed to submit answer", error));
		}
	},

	completeResponse: async (req: Request, res: Response) => {
		try {
			const parsed = await completeSurveyResponseSchema.safeParseAsync(
				req.body,
			);
			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid input data", parsed.error));
			}
			const response = await surveyService.completeResponse(
				parsed.data.responseId,
			);
			res.json(
				successResponse("Survey response completed successfully", response),
			);
		} catch (error) {
			res
				.status(400)
				.json(errorResponse("Failed to complete survey response", error));
		}
	},

	getResponsesBySurvey: async (req: Request, res: Response) => {
		try {
			const surveyId = Number(req.params.surveyId);
			const completeOnly = req.query.completeOnly === "true";
			const responses = await surveyService.getResponsesBySurvey(
				surveyId,
				completeOnly,
			);
			res.json(
				successResponse("Fetched survey responses successfully", responses),
			);
		} catch (error) {
			res
				.status(500)
				.json(errorResponse("Failed to fetch survey responses", error));
		}
	},

	getResponseById: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			const response = await surveyService.getResponseById(id);
			if (!response)
				return res
					.status(404)
					.json(errorResponse("Survey response not found", "No record found"));
			res.json(
				successResponse("Fetched survey response successfully", response),
			);
		} catch (error) {
			res
				.status(500)
				.json(errorResponse("Failed to fetch survey response", error));
		}
	},
};

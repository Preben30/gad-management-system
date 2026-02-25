import type { Request, Response } from "express";
import { errorResponse, successResponse } from "../../util/apiResponse.js";
import { analyticsService } from "./analytics.service.js";

export const analyticsController = {
	// Get dashboard overview
	getDashboardOverview: async (_req: Request, res: Response) => {
		try {
			const overview = await analyticsService.getDashboardOverview();
			res.json(
				successResponse("Dashboard overview fetched successfully", overview),
			);
		} catch (error) {
			res
				.status(500)
				.json(errorResponse("Failed to fetch dashboard overview", error));
		}
	},

	// Analyze Training Needs
	analyzeTrainingNeeds: async (_req: Request, res: Response) => {
		try {
			const analysis = await analyticsService.analyzeTrainingNeeds();
			res.json(successResponse("Training needs analysis completed", analysis));
		} catch (error) {
			res
				.status(500)
				.json(errorResponse("Failed to analyze training needs", error));
		}
	},

	// Analyze Program Evaluation
	analyzeProgramEvaluation: async (_req: Request, res: Response) => {
		try {
			const analysis = await analyticsService.analyzeProgramEvaluation();
			res.json(
				successResponse("Program evaluation analysis completed", analysis),
			);
		} catch (error) {
			res
				.status(500)
				.json(errorResponse("Failed to analyze program evaluation", error));
		}
	},

	// Analyze Resource Allocation
	analyzeResourceAllocation: async (_req: Request, res: Response) => {
		try {
			const analysis = await analyticsService.analyzeResourceAllocation();
			res.json(
				successResponse("Resource allocation analysis completed", analysis),
			);
		} catch (error) {
			res
				.status(500)
				.json(errorResponse("Failed to analyze resource allocation", error));
		}
	},

	// Get Recent Recommendations
	getRecentRecommendations: async (_req: Request, res: Response) => {
		try {
			const recommendations = await analyticsService.getRecentRecommendations();
			res.json(
				successResponse(
					"Recent recommendations fetched successfully",
					recommendations,
				),
			);
		} catch (error) {
			res
				.status(500)
				.json(errorResponse("Failed to fetch recommendations", error));
		}
	},

	// Generate Comprehensive Report
	generateComprehensiveReport: async (_req: Request, res: Response) => {
		try {
			const report = await analyticsService.generateComprehensiveReport();
			res.json(
				successResponse("Comprehensive analytics report generated", report),
			);
		} catch (error) {
			res
				.status(500)
				.json(errorResponse("Failed to generate comprehensive report", error));
		}
	},
};

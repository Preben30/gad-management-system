import type { Request, Response } from "express";
import { errorResponse, successResponse } from "../../util/apiResponse.js";
import { dashboardService } from "./dashboard.service.js";

export const dashboardController = {
	getKPIs: async (_req: Request, res: Response) => {
		try {
			const kpis = await dashboardService.getKPIs();

			res.json(successResponse("Dashboard KPIs retrieved successfully", kpis));
		} catch (error) {
			console.error("Error retrieving dashboard KPIs:", error);
			res.status(500).json(errorResponse("Failed to retrieve dashboard KPIs"));
		}
	},

	getRecentActivities: async (req: Request, res: Response) => {
		try {
			const limit = req.query.limit
				? Number.parseInt(req.query.limit as string, 10)
				: 20;

			const activities = await dashboardService.getRecentActivities(limit);

			res.json(
				successResponse("Recent activities retrieved successfully", activities),
			);
		} catch (error) {
			console.error("Error retrieving recent activities:", error);
			res
				.status(500)
				.json(errorResponse("Failed to retrieve recent activities"));
		}
	},

	getBudgetOverview: async (req: Request, res: Response) => {
		try {
			const year = req.query.year
				? Number.parseInt(req.query.year as string, 10)
				: undefined;

			const month = req.query.month
				? Number.parseInt(req.query.month as string, 10)
				: undefined;

			const quarter = req.query.quarter
				? Number.parseInt(req.query.quarter as string, 10)
				: undefined;

			// Validate quarter if provided
			if (quarter !== undefined && (quarter < 1 || quarter > 4)) {
				return res
					.status(400)
					.json(errorResponse("Quarter must be between 1 and 4"));
			}

			// Validate month if provided
			if (month !== undefined && (month < 1 || month > 12)) {
				return res
					.status(400)
					.json(errorResponse("Month must be between 1 and 12"));
			}

			const overview = await dashboardService.getBudgetOverview(
				year,
				month,
				quarter,
			);

			res.json(
				successResponse("Budget overview retrieved successfully", overview),
			);
		} catch (error) {
			console.error("Error retrieving budget overview:", error);
			res.status(500).json(errorResponse("Failed to retrieve budget overview"));
		}
	},
};

import type { Request, Response } from "express";
import { errorResponse, successResponse } from "../../util/apiResponse.js";
import { budgetSchema } from "./budget.schema.js";
import { budgetService } from "./budget.service.js";

export const budgetController = {
	get: async (_req: Request, res: Response) => {
		try {
			const budget = await budgetService.get();

			if (!budget) {
				return res.status(404).json(errorResponse("Budget not found"));
			}

			res.json(successResponse("Budget retrieved successfully", budget));
		} catch (error) {
			console.error("Error retrieving budget:", error);
			res.status(500).json(errorResponse("Failed to retrieve budget"));
		}
	},

	createOrUpdate: async (req: Request, res: Response) => {
		try {
			const parsed = await budgetSchema.safeParseAsync(req.body);

			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid budget data", parsed.error));
			}

			const budget = await budgetService.createOrUpdate(parsed.data);

			res.json(successResponse("Budget saved successfully", budget));
		} catch (error) {
			console.error("Error saving budget:", error);
			res.status(500).json(errorResponse("Failed to save budget"));
		}
	},
};

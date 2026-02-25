import type { Request, Response } from "express";
import { errorResponse, successResponse } from "../../util/apiResponse.js";
import {
	createGadBudgetPlanSchema,
	updateGadBudgetPlanSchema,
} from "./gadBudgetPlan.schema.js";
import { gadBudgetPlanService } from "./gadBudgetPlan.service.js";

export const gadBudgetPlanController = {
	getAll: async (_req: Request, res: Response) => {
		try {
			const budgetPlans = await gadBudgetPlanService.getAll();
			res.json(
				successResponse("Fetched Gad Budget Plans successfully", budgetPlans),
			);
		} catch (error) {
			res
				.status(500)
				.json(errorResponse("Failed to fetch Gad Budget Plans", error));
		}
	},

	getById: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			const budgetPlan = await gadBudgetPlanService.getById(id);
			if (!budgetPlan)
				return res
					.status(404)
					.json(errorResponse("Gad Budget Plan not found", "No record found"));
			res.json(
				successResponse("Fetched Gad Budget Plan successfully", budgetPlan),
			);
		} catch (error) {
			res
				.status(500)
				.json(errorResponse("Failed to fetch Gad Budget Plan", error));
		}
	},

	create: async (req: Request, res: Response) => {
		try {
			const parsed = await createGadBudgetPlanSchema.safeParseAsync(req.body);
			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid input data", parsed.error));
			}
			const budgetPlan = await gadBudgetPlanService.create(parsed.data);
			res
				.status(201)
				.json(
					successResponse("Gad Budget Plan created successfully", budgetPlan),
				);
		} catch (error) {
			res
				.status(400)
				.json(errorResponse("Failed to create Gad Budget Plan", error));
		}
	},

	update: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			const parsed = updateGadBudgetPlanSchema.parse(req.body);
			const budgetPlan = await gadBudgetPlanService.update(id, parsed);
			res.json(
				successResponse("Gad Budget Plan updated successfully", budgetPlan),
			);
		} catch (error) {
			res
				.status(400)
				.json(errorResponse("Failed to update Gad Budget Plan", error));
		}
	},

	delete: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			await gadBudgetPlanService.delete(id);
			res.json(successResponse("Gad Budget Plan deleted successfully"));
		} catch (error) {
			res
				.status(400)
				.json(errorResponse("Failed to delete Gad Budget Plan", error));
		}
	},
};

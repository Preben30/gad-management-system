import type { Request, Response } from "express";
import { errorResponse, successResponse } from "../../util/apiResponse.js";
import {
	createBudgetSourceSchema,
	updateBudgetSourceSchema,
} from "./budgetSource.schema.js";
import { budgetSourceService } from "./budgetSource.service.js";

export const budgetSourceController = {
	getAll: async (_req: Request, res: Response) => {
		try {
			const budgetSources = await budgetSourceService.getAll();
			res.json(
				successResponse("Fetched Budget Sources successfully", budgetSources),
			);
		} catch (error) {
			res
				.status(500)
				.json(errorResponse("Failed to fetch Budget Sources", error));
		}
	},

	getById: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			const budgetSource = await budgetSourceService.getById(id);
			if (!budgetSource)
				return res
					.status(404)
					.json(errorResponse("Budget Source not found", "No record found"));
			res.json(
				successResponse("Fetched Budget Source successfully", budgetSource),
			);
		} catch (error) {
			res
				.status(500)
				.json(errorResponse("Failed to fetch Budget Source", error));
		}
	},

	create: async (req: Request, res: Response) => {
		try {
			const parsed = await createBudgetSourceSchema.safeParseAsync(req.body);
			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid input data", parsed.error));
			}
			const budgetSource = await budgetSourceService.create(parsed.data);
			res
				.status(201)
				.json(
					successResponse("Budget Source created successfully", budgetSource),
				);
		} catch (error) {
			res
				.status(400)
				.json(errorResponse("Failed to create Budget Source", error));
		}
	},

	update: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			const parsed = updateBudgetSourceSchema.parse(req.body);
			const budgetSource = await budgetSourceService.update(id, parsed);
			res.json(
				successResponse("Budget Source updated successfully", budgetSource),
			);
		} catch (error) {
			res
				.status(400)
				.json(errorResponse("Failed to update Budget Source", error));
		}
	},

	delete: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			await budgetSourceService.delete(id);
			res.json(successResponse("Budget Source deleted successfully"));
		} catch (error) {
			res
				.status(400)
				.json(errorResponse("Failed to delete Budget Source", error));
		}
	},
};

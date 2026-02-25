import type { Request, Response } from "express";
import { errorResponse, successResponse } from "../../util/apiResponse.js";
import { aiGadPlanService } from "./aiGadPlan.service.js";
import {
	createGadPlanSchema,
	GadPlanStatusEnum,
	updateGadPlanSchema,
} from "./gadPlan.schema.js";
import { gadPlanService } from "./gadPlan.service.js";

export const gadPlanController = {
	getAll: async (_req: Request, res: Response) => {
		try {
			const plans = await gadPlanService.getAll();
			res.json(successResponse("Fetched Gad Plans successfully", plans));
		} catch (error) {
			res.status(500).json(errorResponse("Failed to fetch Gad Plans", error));
		}
	},

	getById: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			const plan = await gadPlanService.getById(id);
			if (!plan)
				return res
					.status(404)
					.json(errorResponse("Gad Plan not found", "No record found"));
			res.json(successResponse("Fetched Gad Plan successfully", plan));
		} catch (error) {
			res.status(500).json(errorResponse("Failed to fetch Gad Plan", error));
		}
	},

	create: async (req: Request, res: Response) => {
		try {
			const auth = req.auth;
			const body = req.body;

			body.createdBy = auth.user_id;
			const parsed = await createGadPlanSchema.safeParseAsync(body);

			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid input data", parsed.error));
			}

			const plan = await gadPlanService.create(parsed.data);
			res
				.status(201)
				.json(successResponse("Gad Plan created successfully", plan));
		} catch (error) {
			res.status(400).json(errorResponse("Failed to create Gad Plan", error));
		}
	},

	update: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			const parsed = await updateGadPlanSchema.parseAsync(req.body);
			const plan = await gadPlanService.update(id, parsed);
			res.json(successResponse("Gad Plan updated successfully", plan));
		} catch (error) {
			res.status(400).json(errorResponse("Failed to update Gad Plan", error));
		}
	},

	delete: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			await gadPlanService.delete(id);
			res.json(successResponse("Gad Plan deleted successfully"));
		} catch (error) {
			res.status(400).json(errorResponse("Failed to delete Gad Plan", error));
		}
	},

	getByStatus: async (req: Request, res: Response) => {
		try {
			const { status } = req.params;
			const parsedStatus = GadPlanStatusEnum.parse(status);
			const plans = await gadPlanService.getByStatus(parsedStatus);
			res.json(
				successResponse("Fetched Gad Plans by status successfully", plans),
			);
		} catch (error) {
			res
				.status(500)
				.json(errorResponse("Failed to fetch Gad Plans by status", error));
		}
	},

	generateOne: async (_req: Request, res: Response) => {
		try {
			// Call the service function to generate the GAD Plan
			const aiGadPlan = await aiGadPlanService.generateOne();

			// Return success response
			res
				.status(201)
				.json(successResponse("AI-generated GAD Plan created", aiGadPlan));
		} catch (error) {
			console.error(error);
			res
				.status(400)
				.json(errorResponse("Failed to generate AI GAD Plan", error));
		}
	},

	generateOneV2: async (req: Request, res: Response) => {
		try {
			const { prompt } = req.body;
			// Call the service function to generate the GAD Plan
			const aiGadPlan = await aiGadPlanService.generateOneV2(prompt);

			// Return success response
			res
				.status(201)
				.json(successResponse("AI-generated GAD Plan created", aiGadPlan));
		} catch (error) {
			console.error(error);
			res
				.status(400)
				.json(errorResponse("Failed to generate AI GAD Plan", error));
		}
	},
};

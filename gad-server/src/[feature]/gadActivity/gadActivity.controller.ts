import type { Request, Response } from "express";
import { errorResponse, successResponse } from "../../util/apiResponse.js";
import { aiGadActivityService } from "./aiGadActivity.service.js";
import {
	createGadActivitySchema,
	updateActivityStatusSchema,
	updateGadActivitySchema,
} from "./gadActivity.schema.js";
import { gadActivityService } from "./gadActivity.service.js";

export const gadActivityController = {
	getAll: async (_req: Request, res: Response) => {
		try {
			const activities = await gadActivityService.getAll();
			res.json(successResponse("Fetched activities successfully", activities));
		} catch (error) {
			res.status(500).json(errorResponse("Failed to fetch activities", error));
		}
	},

	getAllByGadPlanId: async (req: Request, res: Response) => {
		try {
			const gadPlanId = Number(req.params.gadPlanId);
			const activities = await gadActivityService.getAllByGadPlanId(gadPlanId);
			res.json(
				successResponse(
					"Fetched activities by GAD plan successfully",
					activities,
				),
			);
		} catch (error) {
			res
				.status(500)
				.json(errorResponse("Failed to fetch activities by GAD plan", error));
		}
	},

	getById: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			const activity = await gadActivityService.getById(id);
			if (!activity)
				return res
					.status(404)
					.json(errorResponse("Activity not found", "No record found"));
			res.json(successResponse("Fetched activity successfully", activity));
		} catch (error) {
			res.status(500).json(errorResponse("Failed to fetch activity", error));
		}
	},

	create: async (req: Request, res: Response) => {
		try {
			console.log("=== CREATE ACTIVITY REQUEST ===");
			console.log("Request body:", JSON.stringify(req.body, null, 2));

			const parsed = await createGadActivitySchema.safeParseAsync(req.body);
			if (!parsed.success) {
				console.error(
					"Validation failed:",
					JSON.stringify(parsed.error, null, 2),
				);
				return res
					.status(400)
					.json(errorResponse("Invalid input data", parsed.error));
			}

			console.log(
				"Validation passed. Creating activity with data:",
				JSON.stringify(parsed.data, null, 2),
			);
			const activity = await gadActivityService.create(parsed.data);
			console.log("Activity created successfully. ID:", activity.id);

			res
				.status(201)
				.json(successResponse("Activity created successfully", activity));
		} catch (error) {
			console.error("=== CREATE ACTIVITY ERROR ===");
			console.error("Error details:", error);
			console.error(
				"Error stack:",
				error instanceof Error ? error.stack : "N/A",
			);
			res.status(400).json(errorResponse("Failed to create activity", error));
		}
	},

	update: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			const parsed = await updateGadActivitySchema.safeParseAsync(req.body);
			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid input data", parsed.error));
			}
			const activity = await gadActivityService.update(id, parsed.data);
			res.json(successResponse("Activity updated successfully", activity));
		} catch (error) {
			res.status(400).json(errorResponse("Failed to update activity", error));
		}
	},

	updateStatus: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			const parsed = updateActivityStatusSchema.parse(req.body);
			const activity = await gadActivityService.updateStatus(id, parsed.status);
			res.json(
				successResponse("Activity status updated successfully", activity),
			);
		} catch (error) {
			res
				.status(400)
				.json(errorResponse("Failed to update activity status", error));
		}
	},

	delete: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			await gadActivityService.delete(id);
			res.json(successResponse("Activity deleted successfully"));
		} catch (error) {
			res.status(400).json(errorResponse("Failed to delete activity", error));
		}
	},

	generateOne: async (req: Request, res: Response) => {
		try {
			const aiActivity = await aiGadActivityService.generateOne(req.body);
			res
				.status(201)
				.json(successResponse("AI-generated GAD activity created", aiActivity));
		} catch (error) {
			console.error(error);
			res
				.status(400)
				.json(errorResponse("Failed to generate AI activity", error));
		}
	},

	// Generate multiple AI-based GAD activities
	generateMultiple: async (req: Request, res: Response) => {
		try {
			const aiActivities = await aiGadActivityService.generateMultiple(
				req.body,
			);
			res
				.status(201)
				.json(
					successResponse(
						`${aiActivities.length} AI-generated GAD activities created`,
						aiActivities,
					),
				);
		} catch (error) {
			console.error(error);
			res
				.status(400)
				.json(errorResponse("Failed to generate multiple AI activity", error));
		}
	},

	// Generate multiple AI-based GAD activities

	generateOneV2: async (req: Request, res: Response) => {
		try {
			const aiActivity = await aiGadActivityService.generateOneV2(req.body);
			res
				.status(201)
				.json(successResponse("AI-generated GAD activity created", aiActivity));
		} catch (error) {
			console.error(error);
			res
				.status(400)
				.json(errorResponse("Failed to generate AI activity", error));
		}
	},

	generateMultipleV2: async (req: Request, res: Response) => {
		try {
			const aiActivities = await aiGadActivityService.generateMultipleV2(
				req.body,
			);
			res
				.status(201)
				.json(
					successResponse(
						`${aiActivities.length} AI-generated GAD activities created`,
						aiActivities,
					),
				);
		} catch (error) {
			console.error(error);
			res
				.status(400)
				.json(errorResponse("Failed to generate multiple AI activity", error));
		}
	},
};

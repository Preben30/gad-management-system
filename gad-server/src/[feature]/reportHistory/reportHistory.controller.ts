import type { Request, Response } from "express";
import { errorResponse, successResponse } from "../../util/apiResponse.js";
import {
	filterReportHistorySchema,
	updateReportHistorySchema,
} from "./reportHistory.schema.js";
import { reportHistoryService } from "./reportHistory.service.js";

export const reportHistoryController = {
	// Get all report histories with optional filters
	getAll: async (req: Request, res: Response) => {
		try {
			const parsed = filterReportHistorySchema.safeParse(req.query);
			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid filter parameters", parsed.error));
			}

			const histories = await reportHistoryService.getAll(parsed.data);
			res.json(
				successResponse("Report histories fetched successfully", histories),
			);
		} catch (error) {
			res
				.status(500)
				.json(errorResponse("Failed to fetch report histories", error));
		}
	},

	// Get report history by ID
	getById: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			const history = await reportHistoryService.getById(id);

			if (!history) {
				return res
					.status(404)
					.json(errorResponse("Report history not found", "No record found"));
			}

			res.json(successResponse("Report history fetched successfully", history));
		} catch (error) {
			res
				.status(500)
				.json(errorResponse("Failed to fetch report history", error));
		}
	},

	// Get report histories by current user
	getByCurrentUser: async (req: Request, res: Response) => {
		try {
			// Assuming user info is attached to req by auth middleware
			const userId = (req as unknown as { user: { user_id: number } }).user
				.user_id;

			const histories = await reportHistoryService.getByUser(userId);
			res.json(
				successResponse(
					"User report histories fetched successfully",
					histories,
				),
			);
		} catch (error) {
			res
				.status(500)
				.json(errorResponse("Failed to fetch user report histories", error));
		}
	},

	// Update report history (mainly for status updates)
	update: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			const parsed = updateReportHistorySchema.safeParse(req.body);

			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid input data", parsed.error));
			}

			const history = await reportHistoryService.update(id, parsed.data);
			res.json(successResponse("Report history updated successfully", history));
		} catch (error) {
			res
				.status(500)
				.json(errorResponse("Failed to update report history", error));
		}
	},

	// Mark report as downloaded
	markAsDownloaded: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			const history = await reportHistoryService.markAsDownloaded(id);
			res.json(
				successResponse("Report marked as downloaded successfully", history),
			);
		} catch (error) {
			res
				.status(500)
				.json(errorResponse("Failed to mark report as downloaded", error));
		}
	},

	// Delete report history
	delete: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			await reportHistoryService.delete(id);
			res.json(successResponse("Report history deleted successfully"));
		} catch (error) {
			res
				.status(500)
				.json(errorResponse("Failed to delete report history", error));
		}
	},

	// Get statistics
	getStatistics: async (req: Request, res: Response) => {
		try {
			// Optional: filter by user if userId query param is provided
			const userId = req.query.userId ? Number(req.query.userId) : undefined;

			const stats = await reportHistoryService.getStatistics(userId);
			res.json(successResponse("Statistics fetched successfully", stats));
		} catch (error) {
			res.status(500).json(errorResponse("Failed to fetch statistics", error));
		}
	},
};

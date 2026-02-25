import type { Request, Response } from "express";
import { errorResponse, successResponse } from "../../util/apiResponse.js";
import {
	createPSAttributionSchema,
	filterPSAttributionSchema,
	updatePSAttributionSchema,
	updatePSAttributionStatusSchema,
} from "./psAttribution.schema.js";
import { psAttributionService } from "./psAttribution.service.js";

class PSAttributionController {
	/**
	 * Create a new PS Attribution
	 * POST /api/ps-attributions
	 */
	async create(req: Request, res: Response) {
		try {
			const parsed = await createPSAttributionSchema.safeParseAsync(req.body);

			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid input data", parsed.error));
			}

			// Validate personnel exists
			const personnelExists = await psAttributionService.personnelExists(
				parsed.data.personnelId,
			);
			if (!personnelExists) {
				return res.status(404).json(
					errorResponse("Personnel not found", [
						{
							field: "personnelId",
							message: `Personnel with ID ${parsed.data.personnelId} does not exist`,
						},
					]),
				);
			}

			// Validate activity exists if provided
			if (parsed.data.gadActivityId) {
				const activityExists = await psAttributionService.activityExists(
					parsed.data.gadActivityId,
				);
				if (!activityExists) {
					return res.status(404).json(
						errorResponse("GAD Activity not found", [
							{
								field: "gadActivityId",
								message: `GAD Activity with ID ${parsed.data.gadActivityId} does not exist`,
							},
						]),
					);
				}
			}

			const psAttribution = await psAttributionService.create(parsed.data);

			return res
				.status(201)
				.json(
					successResponse("PS Attribution created successfully", psAttribution),
				);
		} catch (error) {
			console.error("Error creating PS Attribution:", error);
			return res
				.status(500)
				.json(errorResponse("Failed to create PS Attribution", error));
		}
	}

	/**
	 * Get all PS Attributions with optional filters
	 * GET /api/ps-attributions
	 */
	async getAll(req: Request, res: Response) {
		try {
			const parsed = filterPSAttributionSchema.safeParse(req.query);

			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid filter parameters", parsed.error));
			}

			const psAttributions = await psAttributionService.getAll(parsed.data);

			return res.json(
				successResponse(
					"PS Attributions retrieved successfully",
					psAttributions,
				),
			);
		} catch (error) {
			console.error("Error fetching PS Attributions:", error);
			return res
				.status(500)
				.json(errorResponse("Failed to fetch PS Attributions", error));
		}
	}

	/**
	 * Get PS Attribution by ID
	 * GET /api/ps-attributions/:id
	 */
	async getById(req: Request, res: Response) {
		try {
			const id = Number.parseInt(req.params.id, 10);

			if (Number.isNaN(id)) {
				return res.status(400).json(
					errorResponse("Invalid PS Attribution ID", [
						{
							field: "id",
							message: "ID must be a valid number",
						},
					]),
				);
			}

			const psAttribution = await psAttributionService.getById(id);

			if (!psAttribution) {
				return res
					.status(404)
					.json(errorResponse("PS Attribution not found", null));
			}

			return res.json(
				successResponse("PS Attribution retrieved successfully", psAttribution),
			);
		} catch (error) {
			console.error("Error fetching PS Attribution:", error);
			return res
				.status(500)
				.json(errorResponse("Failed to fetch PS Attribution", error));
		}
	}

	/**
	 * Get PS Attributions by Personnel ID
	 * GET /api/ps-attributions/personnel/:personnelId
	 */
	async getByPersonnelId(req: Request, res: Response) {
		try {
			const personnelId = Number.parseInt(req.params.personnelId, 10);

			if (Number.isNaN(personnelId)) {
				return res.status(400).json(
					errorResponse("Invalid Personnel ID", [
						{
							field: "personnelId",
							message: "Personnel ID must be a valid number",
						},
					]),
				);
			}

			const psAttributions =
				await psAttributionService.getByPersonnelId(personnelId);

			return res.json(
				successResponse(
					"PS Attributions for personnel retrieved successfully",
					psAttributions,
				),
			);
		} catch (error) {
			console.error("Error fetching PS Attributions by personnel:", error);
			return res
				.status(500)
				.json(
					errorResponse("Failed to fetch PS Attributions by personnel", error),
				);
		}
	}

	/**
	 * Get PS Attributions by GAD Activity ID
	 * GET /api/ps-attributions/activity/:activityId
	 */
	async getByActivityId(req: Request, res: Response) {
		try {
			const activityId = Number.parseInt(req.params.activityId, 10);

			if (Number.isNaN(activityId)) {
				return res.status(400).json(
					errorResponse("Invalid Activity ID", [
						{
							field: "activityId",
							message: "Activity ID must be a valid number",
						},
					]),
				);
			}

			const psAttributions =
				await psAttributionService.getByActivityId(activityId);

			return res.json(
				successResponse(
					"PS Attributions for activity retrieved successfully",
					psAttributions,
				),
			);
		} catch (error) {
			console.error("Error fetching PS Attributions by activity:", error);
			return res
				.status(500)
				.json(
					errorResponse("Failed to fetch PS Attributions by activity", error),
				);
		}
	}

	/**
	 * Update PS Attribution
	 * PUT /api/ps-attributions/:id
	 */
	async update(req: Request, res: Response) {
		try {
			const id = Number.parseInt(req.params.id, 10);

			if (Number.isNaN(id)) {
				return res.status(400).json(
					errorResponse("Invalid PS Attribution ID", [
						{
							field: "id",
							message: "ID must be a valid number",
						},
					]),
				);
			}

			// Check if exists
			const exists = await psAttributionService.exists(id);
			if (!exists) {
				return res
					.status(404)
					.json(errorResponse("PS Attribution not found", null));
			}

			const parsed = await updatePSAttributionSchema.safeParseAsync(req.body);

			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid input data", parsed.error));
			}

			// Validate personnel exists if provided
			if (parsed.data.personnelId !== undefined) {
				const personnelExists = await psAttributionService.personnelExists(
					parsed.data.personnelId,
				);
				if (!personnelExists) {
					return res.status(404).json(
						errorResponse("Personnel not found", [
							{
								field: "personnelId",
								message: `Personnel with ID ${parsed.data.personnelId} does not exist`,
							},
						]),
					);
				}
			}

			// Validate activity exists if provided
			if (parsed.data.gadActivityId !== undefined) {
				const activityExists = await psAttributionService.activityExists(
					parsed.data.gadActivityId,
				);
				if (!activityExists) {
					return res.status(404).json(
						errorResponse("GAD Activity not found", [
							{
								field: "gadActivityId",
								message: `GAD Activity with ID ${parsed.data.gadActivityId} does not exist`,
							},
						]),
					);
				}
			}

			const psAttribution = await psAttributionService.update(id, parsed.data);

			return res.json(
				successResponse("PS Attribution updated successfully", psAttribution),
			);
		} catch (error) {
			console.error("Error updating PS Attribution:", error);
			return res
				.status(500)
				.json(errorResponse("Failed to update PS Attribution", error));
		}
	}

	/**
	 * Delete PS Attribution
	 * DELETE /api/ps-attributions/:id
	 */
	async delete(req: Request, res: Response) {
		try {
			const id = Number.parseInt(req.params.id, 10);

			if (Number.isNaN(id)) {
				return res.status(400).json(
					errorResponse("Invalid PS Attribution ID", [
						{
							field: "id",
							message: "ID must be a valid number",
						},
					]),
				);
			}

			const exists = await psAttributionService.exists(id);
			if (!exists) {
				return res
					.status(404)
					.json(errorResponse("PS Attribution not found", null));
			}

			await psAttributionService.delete(id);

			return res.json(
				successResponse("PS Attribution deleted successfully", null),
			);
		} catch (error) {
			console.error("Error deleting PS Attribution:", error);
			return res
				.status(500)
				.json(errorResponse("Failed to delete PS Attribution", error));
		}
	}

	/**
	 * Update PS Attribution status only
	 * PATCH /api/ps-attributions/:id/status
	 */
	async updateStatus(req: Request, res: Response) {
		try {
			const id = Number.parseInt(req.params.id, 10);

			if (Number.isNaN(id)) {
				return res.status(400).json(
					errorResponse("Invalid PS Attribution ID", [
						{
							field: "id",
							message: "ID must be a valid number",
						},
					]),
				);
			}

			// Check if exists
			const exists = await psAttributionService.exists(id);
			if (!exists) {
				return res
					.status(404)
					.json(errorResponse("PS Attribution not found", null));
			}

			const parsed = updatePSAttributionStatusSchema.parse(req.body);

			const psAttribution = await psAttributionService.updateStatus(
				id,
				parsed.status,
			);

			return res.json(
				successResponse(
					"PS Attribution status updated successfully",
					psAttribution,
				),
			);
		} catch (error) {
			console.error("Error updating PS Attribution status:", error);
			return res
				.status(500)
				.json(errorResponse("Failed to update PS Attribution status", error));
		}
	}

	/**
	 * Get PS Attribution statistics
	 * GET /api/ps-attributions/statistics
	 */
	async getStatistics(_req: Request, res: Response) {
		try {
			const statistics = await psAttributionService.getStatistics();

			return res.json(
				successResponse(
					"PS Attribution statistics retrieved successfully",
					statistics,
				),
			);
		} catch (error) {
			console.error("Error fetching PS Attribution statistics:", error);
			return res
				.status(500)
				.json(
					errorResponse("Failed to fetch PS Attribution statistics", error),
				);
		}
	}
}

export const psAttributionController = new PSAttributionController();

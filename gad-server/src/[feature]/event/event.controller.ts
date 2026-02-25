import type { Request, Response } from "express";
import { errorResponse, successResponse } from "../../util/apiResponse.js";
import {
	createEventSchema,
	filterEventSchema,
	updateEventSchema,
	updateEventStatusSchema,
} from "./event.schema.js";
import { eventService } from "./event.service.js";

class EventController {
	/**
	 * Create a new Event
	 * POST /api/events
	 */
	async create(req: Request, res: Response) {
		try {
			const parsed = await createEventSchema.safeParseAsync(req.body);

			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid input data", parsed.error));
			}

			// Validate GAD Plan exists if provided
			if (parsed.data.gadPlanId) {
				const gadPlanExists = await eventService.gadPlanExists(
					parsed.data.gadPlanId,
				);
				if (!gadPlanExists) {
					return res.status(404).json(
						errorResponse("GAD Plan not found", [
							{
								field: "gadPlanId",
								message: `GAD Plan with ID ${parsed.data.gadPlanId} does not exist`,
							},
						]),
					);
				}
			}

			// Validate GAD Activity exists if provided
			if (parsed.data.gadActivityId) {
				const gadActivityExists = await eventService.gadActivityExists(
					parsed.data.gadActivityId,
				);
				if (!gadActivityExists) {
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

			const userId = req.auth.user_id;
			const event = await eventService.create(parsed.data, userId);

			return res
				.status(201)
				.json(successResponse("Event created successfully", event));
		} catch (error) {
			console.error("Error creating Event:", error);
			return res
				.status(500)
				.json(errorResponse("Failed to create Event", error));
		}
	}

	/**
	 * Get all Events with optional filters
	 * GET /api/events
	 */
	async getAll(req: Request, res: Response) {
		try {
			const parsed = filterEventSchema.safeParse(req.query);

			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid filter parameters", parsed.error));
			}

			const events = await eventService.getAll(parsed.data);

			return res.json(successResponse("Events retrieved successfully", events));
		} catch (error) {
			console.error("Error fetching Events:", error);
			return res
				.status(500)
				.json(errorResponse("Failed to fetch Events", error));
		}
	}

	/**
	 * Get Event by ID
	 * GET /api/events/:id
	 */
	async getById(req: Request, res: Response) {
		try {
			const id = Number.parseInt(req.params.id, 10);

			if (Number.isNaN(id)) {
				return res.status(400).json(
					errorResponse("Invalid Event ID", [
						{
							field: "id",
							message: "ID must be a valid number",
						},
					]),
				);
			}

			const event = await eventService.getById(id);

			if (!event) {
				return res.status(404).json(errorResponse("Event not found", null));
			}

			return res.json(successResponse("Event retrieved successfully", event));
		} catch (error) {
			console.error("Error fetching Event:", error);
			return res
				.status(500)
				.json(errorResponse("Failed to fetch Event", error));
		}
	}

	/**
	 * Update Event
	 * PUT /api/events/:id
	 */
	async update(req: Request, res: Response) {
		try {
			const id = Number.parseInt(req.params.id, 10);

			if (Number.isNaN(id)) {
				return res.status(400).json(
					errorResponse("Invalid Event ID", [
						{
							field: "id",
							message: "ID must be a valid number",
						},
					]),
				);
			}

			// Check if exists
			const exists = await eventService.exists(id);
			if (!exists) {
				return res.status(404).json(errorResponse("Event not found", null));
			}

			const parsed = await updateEventSchema.safeParseAsync(req.body);

			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid input data", parsed.error));
			}

			// Validate GAD Plan exists if provided
			if (
				parsed.data.gadPlanId !== undefined &&
				parsed.data.gadPlanId !== null
			) {
				const gadPlanExists = await eventService.gadPlanExists(
					parsed.data.gadPlanId,
				);
				if (!gadPlanExists) {
					return res.status(404).json(
						errorResponse("GAD Plan not found", [
							{
								field: "gadPlanId",
								message: `GAD Plan with ID ${parsed.data.gadPlanId} does not exist`,
							},
						]),
					);
				}
			}

			// Validate GAD Activity exists if provided
			if (
				parsed.data.gadActivityId !== undefined &&
				parsed.data.gadActivityId !== null
			) {
				const gadActivityExists = await eventService.gadActivityExists(
					parsed.data.gadActivityId,
				);
				if (!gadActivityExists) {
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

			const event = await eventService.update(id, parsed.data);

			return res.json(successResponse("Event updated successfully", event));
		} catch (error) {
			console.error("Error updating Event:", error);
			return res
				.status(500)
				.json(errorResponse("Failed to update Event", error));
		}
	}

	/**
	 * Delete Event
	 * DELETE /api/events/:id
	 */
	async delete(req: Request, res: Response) {
		try {
			const id = Number.parseInt(req.params.id, 10);

			if (Number.isNaN(id)) {
				return res.status(400).json(
					errorResponse("Invalid Event ID", [
						{
							field: "id",
							message: "ID must be a valid number",
						},
					]),
				);
			}

			const exists = await eventService.exists(id);
			if (!exists) {
				return res.status(404).json(errorResponse("Event not found", null));
			}

			await eventService.delete(id);

			return res.json(successResponse("Event deleted successfully", null));
		} catch (error) {
			console.error("Error deleting Event:", error);
			return res
				.status(500)
				.json(errorResponse("Failed to delete Event", error));
		}
	}

	/**
	 * Update Event status only
	 * PATCH /api/events/:id/status
	 */
	async updateStatus(req: Request, res: Response) {
		try {
			const id = Number.parseInt(req.params.id, 10);

			if (Number.isNaN(id)) {
				return res.status(400).json(
					errorResponse("Invalid Event ID", [
						{
							field: "id",
							message: "ID must be a valid number",
						},
					]),
				);
			}

			// Check if exists
			const exists = await eventService.exists(id);
			if (!exists) {
				return res.status(404).json(errorResponse("Event not found", null));
			}

			const parsed = updateEventStatusSchema.parse(req.body);

			const event = await eventService.updateStatus(id, parsed.status);

			return res.json(
				successResponse("Event status updated successfully", event),
			);
		} catch (error) {
			console.error("Error updating Event status:", error);
			return res
				.status(500)
				.json(errorResponse("Failed to update Event status", error));
		}
	}

	/**
	 * Get Event statistics
	 * GET /api/events/statistics
	 */
	async getStatistics(_req: Request, res: Response) {
		try {
			const statistics = await eventService.getStatistics();

			return res.json(
				successResponse("Event statistics retrieved successfully", statistics),
			);
		} catch (error) {
			console.error("Error fetching Event statistics:", error);
			return res
				.status(500)
				.json(errorResponse("Failed to fetch Event statistics", error));
		}
	}
}

export const eventController = new EventController();

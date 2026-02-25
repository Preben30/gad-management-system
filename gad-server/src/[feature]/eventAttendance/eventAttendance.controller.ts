import type { Request, Response } from "express";
import { errorResponse, successResponse } from "../../util/apiResponse.js";
import {
	filterAttendanceSchema,
	guestRegisterSchema,
	markAttendanceSchema,
	registerForEventSchema,
	updateAttendanceSchema,
} from "./eventAttendance.schema.js";
import { eventAttendanceService } from "./eventAttendance.service.js";

class EventAttendanceController {
	/**
	 * Register for an event
	 * POST /api/event-attendance/register
	 */
	async register(req: Request, res: Response) {
		try {
			const parsed = registerForEventSchema.safeParse(req.body);

			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid input data", parsed.error));
			}

			const userId = req.auth.user_id;

			// Validate event exists
			const eventExists = await eventAttendanceService.eventExists(
				parsed.data.eventId,
			);
			if (!eventExists) {
				return res.status(404).json(
					errorResponse("Event not found", [
						{
							field: "eventId",
							message: `Event with ID ${parsed.data.eventId} does not exist`,
						},
					]),
				);
			}

			const attendance = await eventAttendanceService.register(
				parsed.data,
				userId,
			);

			return res
				.status(201)
				.json(successResponse("Successfully registered for event", attendance));
			// biome-ignore lint/suspicious/noExplicitAny: Error object with custom message
		} catch (error: any) {
			console.error("Error registering for event:", error);
			return res
				.status(400)
				.json(
					errorResponse(error.message || "Failed to register for event", error),
				);
		}
	}

	/**
	 * Mark attendance (user clicks attend - creates PS record)
	 * POST /api/event-attendance/mark
	 */
	async markAttendance(req: Request, res: Response) {
		try {
			const parsed = await markAttendanceSchema.safeParseAsync(req.body);

			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid input data", parsed.error));
			}

			const userId = req.auth.user_id;

			// Validate event exists
			const eventExists = await eventAttendanceService.eventExists(
				parsed.data.eventId,
			);
			if (!eventExists) {
				return res.status(404).json(
					errorResponse("Event not found", [
						{
							field: "eventId",
							message: `Event with ID ${parsed.data.eventId} does not exist`,
						},
					]),
				);
			}

			const attendance = await eventAttendanceService.markAttendance(
				parsed.data,
				userId,
			);

			return res
				.status(201)
				.json(
					successResponse(
						"Attendance marked successfully and PS record created",
						attendance,
					),
				);
			// biome-ignore lint/suspicious/noExplicitAny: Error object with custom message
		} catch (error: any) {
			console.error("Error marking attendance:", error);
			return res
				.status(400)
				.json(
					errorResponse(error.message || "Failed to mark attendance", error),
				);
		}
	}

	/**
	 * Get all attendances with optional filters
	 * GET /api/event-attendance
	 */
	async getAll(req: Request, res: Response) {
		try {
			const parsed = filterAttendanceSchema.safeParse(req.query);

			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid filter parameters", parsed.error));
			}

			const attendances = await eventAttendanceService.getAll(parsed.data);

			return res.json(
				successResponse("Attendances retrieved successfully", attendances),
			);
		} catch (error) {
			console.error("Error fetching attendances:", error);
			return res
				.status(500)
				.json(errorResponse("Failed to fetch attendances", error));
		}
	}

	/**
	 * Get attendance by ID
	 * GET /api/event-attendance/:id
	 */
	async getById(req: Request, res: Response) {
		try {
			const id = Number.parseInt(req.params.id, 10);

			if (Number.isNaN(id)) {
				return res.status(400).json(
					errorResponse("Invalid Attendance ID", [
						{
							field: "id",
							message: "ID must be a valid number",
						},
					]),
				);
			}

			const attendance = await eventAttendanceService.getById(id);

			if (!attendance) {
				return res
					.status(404)
					.json(errorResponse("Attendance not found", null));
			}

			return res.json(
				successResponse("Attendance retrieved successfully", attendance),
			);
		} catch (error) {
			console.error("Error fetching attendance:", error);
			return res
				.status(500)
				.json(errorResponse("Failed to fetch attendance", error));
		}
	}

	/**
	 * Get user's attendances (my attendances)
	 * GET /api/event-attendance/my-attendances
	 */
	async getMyAttendances(req: Request, res: Response) {
		try {
			const userId = req.auth.user_id;
			const attendances = await eventAttendanceService.getByUserId(userId);

			return res.json(
				successResponse("Your attendances retrieved successfully", attendances),
			);
		} catch (error) {
			console.error("Error fetching user attendances:", error);
			return res
				.status(500)
				.json(errorResponse("Failed to fetch your attendances", error));
		}
	}

	/**
	 * Get event's attendances
	 * GET /api/event-attendance/event/:eventId
	 */
	async getByEventId(req: Request, res: Response) {
		try {
			const eventId = Number.parseInt(req.params.eventId, 10);

			if (Number.isNaN(eventId)) {
				return res.status(400).json(
					errorResponse("Invalid Event ID", [
						{
							field: "eventId",
							message: "Event ID must be a valid number",
						},
					]),
				);
			}

			const attendances = await eventAttendanceService.getByEventId(eventId);

			return res.json(
				successResponse(
					"Event attendances retrieved successfully",
					attendances,
				),
			);
		} catch (error) {
			console.error("Error fetching event attendances:", error);
			return res
				.status(500)
				.json(errorResponse("Failed to fetch event attendances", error));
		}
	}

	/**
	 * Update attendance
	 * PUT /api/event-attendance/:id
	 */
	async update(req: Request, res: Response) {
		try {
			const id = Number.parseInt(req.params.id, 10);

			if (Number.isNaN(id)) {
				return res.status(400).json(
					errorResponse("Invalid Attendance ID", [
						{
							field: "id",
							message: "ID must be a valid number",
						},
					]),
				);
			}

			// Check if exists
			const exists = await eventAttendanceService.exists(id);
			if (!exists) {
				return res
					.status(404)
					.json(errorResponse("Attendance not found", null));
			}

			const parsed = await updateAttendanceSchema.safeParseAsync(req.body);

			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid input data", parsed.error));
			}

			const userId = req.auth.user_id;
			const attendance = await eventAttendanceService.update(
				id,
				parsed.data,
				userId,
			);

			return res.json(
				successResponse("Attendance updated successfully", attendance),
			);
		} catch (error) {
			console.error("Error updating attendance:", error);
			return res
				.status(500)
				.json(errorResponse("Failed to update attendance", error));
		}
	}

	/**
	 * Delete attendance
	 * DELETE /api/event-attendance/:id
	 */
	async delete(req: Request, res: Response) {
		try {
			const id = Number.parseInt(req.params.id, 10);

			if (Number.isNaN(id)) {
				return res.status(400).json(
					errorResponse("Invalid Attendance ID", [
						{
							field: "id",
							message: "ID must be a valid number",
						},
					]),
				);
			}

			const exists = await eventAttendanceService.exists(id);
			if (!exists) {
				return res
					.status(404)
					.json(errorResponse("Attendance not found", null));
			}

			await eventAttendanceService.delete(id);

			return res.json(successResponse("Attendance deleted successfully", null));
		} catch (error) {
			console.error("Error deleting attendance:", error);
			return res
				.status(500)
				.json(errorResponse("Failed to delete attendance", error));
		}
	}

	/**
	 * Get attendance statistics
	 * GET /api/event-attendance/statistics
	 */
	async getStatistics(_req: Request, res: Response) {
		try {
			const statistics = await eventAttendanceService.getStatistics();

			return res.json(
				successResponse(
					"Attendance statistics retrieved successfully",
					statistics,
				),
			);
		} catch (error) {
			console.error("Error fetching attendance statistics:", error);
			return res
				.status(500)
				.json(errorResponse("Failed to fetch attendance statistics", error));
		}
	}

	/**
	 * Get event by registration link (PUBLIC - no auth required)
	 * GET /api/event-attendance/register/:registrationLink
	 */
	async getEventByLink(req: Request, res: Response) {
		try {
			const { registrationLink } = req.params;
			const event =
				await eventAttendanceService.getEventByRegistrationLink(
					registrationLink,
				);

			if (!event) {
				return res
					.status(404)
					.json(
						errorResponse(
							"Event not found or registration is closed",
							"Invalid registration link",
						),
					);
			}

			return res.json(
				successResponse("Event details fetched successfully", event),
			);
		} catch (error) {
			console.error("Error fetching event by link:", error);
			return res
				.status(500)
				.json(errorResponse("Failed to fetch event", error));
		}
	}

	/**
	 * Register as guest (PUBLIC - no auth required)
	 * POST /api/event-attendance/register/:registrationLink
	 */
	async registerAsGuest(req: Request, res: Response) {
		try {
			const { registrationLink } = req.params;
			const parsed = await guestRegisterSchema.safeParseAsync(req.body);

			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid input data", parsed.error));
			}

			const attendance = await eventAttendanceService.registerGuest(
				registrationLink,
				parsed.data,
			);

			return res
				.status(201)
				.json(successResponse("Registration successful", attendance));
			// biome-ignore lint/suspicious/noExplicitAny: Error object with custom message
		} catch (error: any) {
			console.error("Error registering guest:", error);
			return res
				.status(400)
				.json(errorResponse("Registration failed", error.message || error));
		}
	}
}

export const eventAttendanceController = new EventAttendanceController();

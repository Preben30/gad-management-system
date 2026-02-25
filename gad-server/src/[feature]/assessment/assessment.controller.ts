import type { Request, Response } from "express";
import { errorResponse, successResponse } from "../../util/apiResponse.js";
import {
	createAssessmentSchema,
	updateAssessmentSchema,
} from "./assessment.schema.js";
import { assessmentService } from "./assessment.service.js";

export const assessmentController = {
	// Get all assessments
	getAll: async (_req: Request, res: Response) => {
		try {
			const assessments = await assessmentService.getAll();
			res.json(
				successResponse("Fetched assessments successfully", assessments),
			);
		} catch (error) {
			res.status(500).json(errorResponse("Failed to fetch assessments", error));
		}
	},

	// Get assessment by ID
	getById: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			const assessment = await assessmentService.getById(id);
			if (!assessment) {
				return res
					.status(404)
					.json(errorResponse("Assessment not found", "No record found"));
			}
			res.json(successResponse("Fetched assessment successfully", assessment));
		} catch (error) {
			res.status(500).json(errorResponse("Failed to fetch assessment", error));
		}
	},

	// Create assessment
	create: async (req: Request, res: Response) => {
		try {
			const parsed = await createAssessmentSchema.safeParseAsync(req.body);
			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid input data", parsed.error));
			}

			const assessment = await assessmentService.create(parsed.data);
			res
				.status(201)
				.json(successResponse("Assessment created successfully", assessment));
		} catch (error) {
			res.status(500).json(errorResponse("Failed to create assessment", error));
		}
	},

	// Update assessment
	update: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			const parsed = updateAssessmentSchema.parse(req.body);
			const assessment = await assessmentService.update(id, parsed);
			res.json(successResponse("Assessment updated successfully", assessment));
		} catch (error) {
			res.status(400).json(errorResponse("Failed to update assessment", error));
		}
	},

	// Delete assessment
	delete: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			await assessmentService.delete(id);
			res.json(successResponse("Assessment deleted successfully"));
		} catch (error) {
			res.status(400).json(errorResponse("Failed to delete assessment", error));
		}
	},
};

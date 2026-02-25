import type { Request, Response } from "express";
import { errorResponse, successResponse } from "../../util/apiResponse.js";
import {
	createOfficeUnitSchema,
	updateOfficeUnitSchema,
} from "./officeUnit.schema.js";
import { officeUnitService } from "./officeUnit.service.js";

export const officeUnitController = {
	getAll: async (_req: Request, res: Response) => {
		try {
			const officeUnits = await officeUnitService.getAll();
			res.json(
				successResponse("Fetched office/units successfully", officeUnits),
			);
		} catch (error) {
			res
				.status(500)
				.json(errorResponse("Failed to fetch office/units", error));
		}
	},

	getById: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			const officeUnit = await officeUnitService.getById(id);
			if (!officeUnit)
				return res
					.status(404)
					.json(errorResponse("Office/Unit not found", "No record found"));
			res.json(successResponse("Fetched office/unit successfully", officeUnit));
		} catch (error) {
			res.status(500).json(errorResponse("Failed to fetch office/unit", error));
		}
	},

	create: async (req: Request, res: Response) => {
		try {
			const parsed = await createOfficeUnitSchema.safeParseAsync(req.body);
			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid input data", parsed.error));
			}
			const officeUnit = await officeUnitService.create(parsed.data);
			res
				.status(201)
				.json(successResponse("Office/Unit created successfully", officeUnit));
		} catch (error) {
			res
				.status(400)
				.json(errorResponse("Failed to create office/unit", error));
		}
	},

	update: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			const parsed = updateOfficeUnitSchema.parse(req.body);
			const officeUnit = await officeUnitService.update(id, parsed);
			res.json(successResponse("Office/Unit updated successfully", officeUnit));
		} catch (error) {
			res
				.status(400)
				.json(errorResponse("Failed to update office/unit", error));
		}
	},

	delete: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			await officeUnitService.delete(id);
			res.json(successResponse("Office/Unit deleted successfully"));
		} catch (error) {
			res
				.status(400)
				.json(errorResponse("Failed to delete office/unit", error));
		}
	},
};

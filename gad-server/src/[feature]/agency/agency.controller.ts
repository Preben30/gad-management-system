import type { Request, Response } from "express";
import { errorResponse, successResponse } from "../../util/apiResponse.js";
import { createAgencySchema, updateAgencySchema } from "./agency.schema.js";
import { agencyService } from "./agency.service.js";

export const agencyController = {
	getAll: async (_req: Request, res: Response) => {
		try {
			const agencies = await agencyService.getAll();
			res.json(successResponse("Fetched agencies successfully", agencies));
		} catch (error) {
			res.status(500).json(errorResponse("Failed to fetch agencies", error));
		}
	},

	getById: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			const agency = await agencyService.getById(id);
			if (!agency)
				return res
					.status(404)
					.json(errorResponse("Agency not found", "No record found"));
			res.json(successResponse("Fetched agency successfully", agency));
		} catch (error) {
			res.status(500).json(errorResponse("Failed to fetch agency", error));
		}
	},

	create: async (req: Request, res: Response) => {
		try {
			const parsed = await createAgencySchema.safeParseAsync(req.body);
			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid input data", parsed.error));
			}
			const agency = await agencyService.create(parsed.data);
			res
				.status(201)
				.json(successResponse("Agency created successfully", agency));
		} catch (error) {
			res.status(400).json(errorResponse("Failed to create agency", error));
		}
	},

	update: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			const parsed = updateAgencySchema.parse(req.body);
			const agency = await agencyService.update(id, parsed);
			res.json(successResponse("Agency updated successfully", agency));
		} catch (error) {
			res.status(400).json(errorResponse("Failed to update agency", error));
		}
	},

	delete: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			await agencyService.delete(id);
			res.json(successResponse("Agency deleted successfully"));
		} catch (error) {
			res.status(400).json(errorResponse("Failed to delete agency", error));
		}
	},
};

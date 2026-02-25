import type { Request, Response } from "express";
import { errorResponse, successResponse } from "../../util/apiResponse.js";
import {
	createDocumentSchema,
	updateDocumentSchema,
} from "./document.schema.js";
import { documentService } from "./document.service.js";

export const documentController = {
	getAll: async (_req: Request, res: Response) => {
		try {
			const documents = await documentService.getAll();
			res.json(successResponse("Fetched documents successfully", documents));
		} catch (error) {
			res.status(500).json(errorResponse("Failed to fetch documents", error));
		}
	},

	getById: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			const document = await documentService.getById(id);
			if (!document)
				return res
					.status(404)
					.json(errorResponse("Document not found", "No record found"));
			res.json(successResponse("Fetched document successfully", document));
		} catch (error) {
			res.status(500).json(errorResponse("Failed to fetch document", error));
		}
	},

	create: async (req: Request, res: Response) => {
		try {
			const parsed = await createDocumentSchema.safeParseAsync(req.body);
			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid input data", parsed.error));
			}
			const document = await documentService.create(parsed.data);
			res
				.status(201)
				.json(successResponse("Document created successfully", document));
		} catch (error) {
			res.status(400).json(errorResponse("Failed to create document", error));
		}
	},

	update: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			const parsed = updateDocumentSchema.parse(req.body);
			const document = await documentService.update(id, parsed);
			res.json(successResponse("Document updated successfully", document));
		} catch (error) {
			res.status(400).json(errorResponse("Failed to update document", error));
		}
	},

	delete: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			await documentService.delete(id);
			res.json(successResponse("Document deleted successfully"));
		} catch (error) {
			res.status(400).json(errorResponse("Failed to delete document", error));
		}
	},
};

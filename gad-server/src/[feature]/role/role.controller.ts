import type { Request, Response } from "express";
import { errorResponse, successResponse } from "../../util/apiResponse.js";
import { createRoleSchema, updateRoleSchema } from "./role.schema.js";
import { roleService } from "./role.service.js";

export const roleController = {
	getAll: async (_req: Request, res: Response) => {
		try {
			const roles = await roleService.getAll();
			res.json(successResponse("Fetched roles successfully", roles));
		} catch (error) {
			res.status(500).json(errorResponse("Failed to fetch roles", error));
		}
	},

	getById: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			const role = await roleService.getById(id);
			if (!role)
				return res
					.status(404)
					.json(errorResponse("Role not found", "No record found"));
			res.json(successResponse("Fetched role successfully", role));
		} catch (error) {
			res.status(500).json(errorResponse("Failed to fetch role", error));
		}
	},

	create: async (req: Request, res: Response) => {
		try {
			const parsed = await createRoleSchema.safeParseAsync(req.body);
			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid input data", parsed.error));
			}
			const role = await roleService.create(parsed.data);
			res.status(201).json(successResponse("Role created successfully", role));
		} catch (error) {
			res.status(400).json(errorResponse("Invalid input data", error));
		}
	},

	update: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			const parsed = updateRoleSchema.parse(req.body);
			const role = await roleService.update(id, parsed);
			res.json(successResponse("Role updated successfully", role));
		} catch (error) {
			res.status(400).json(errorResponse("Failed to update role", error));
		}
	},

	delete: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			await roleService.delete(id);
			res.json(successResponse("User deleted successfully"));
		} catch (error) {
			res.status(400).json(errorResponse("Failed to delete user", error));
		}
	},
};

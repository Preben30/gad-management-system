import type { Request, Response } from "express";
import { errorResponse, successResponse } from "../../util/apiResponse.js";
import { createUserSchema, updateUserSchema } from "./user.schema.js";
import { userService } from "./user.service.js";

export const userController = {
	getAll: async (_req: Request, res: Response) => {
		try {
			const users = await userService.getAll();
			res.json(successResponse("Fetched users successfully", users));
		} catch (error) {
			res.status(500).json(errorResponse("Failed to fetch users", error));
		}
	},

	getById: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			const user = await userService.getById(id);
			if (!user)
				return res
					.status(404)
					.json(errorResponse("User not found", "No record found"));
			res.json(successResponse("Fetched user successfully", user));
		} catch (error) {
			res.status(500).json(errorResponse("Failed to fetch user", error));
		}
	},

	create: async (req: Request, res: Response) => {
		try {
			const parsed = await createUserSchema.safeParseAsync(req.body);
			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid input data", parsed.error));
			}
			const user = await userService.create(parsed.data);
			res.status(201).json(successResponse("User created successfully", user));
		} catch (error) {
			res.status(400).json(errorResponse("Invalid input data", error));
		}
	},

	update: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			const parsed = updateUserSchema.parse(req.body);
			const user = await userService.update(id, parsed);
			res.json(successResponse("User updated successfully", user));
		} catch (error) {
			res.status(400).json(errorResponse("Failed to update user", error));
		}
	},

	delete: async (req: Request, res: Response) => {
		try {
			const id = Number(req.params.id);
			await userService.delete(id);
			res.json(successResponse("User deleted successfully"));
		} catch (error) {
			res.status(400).json(errorResponse("Failed to delete user", error));
		}
	},
};

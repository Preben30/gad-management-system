import { z } from "zod";
import { roleService } from "./role.service.js";

// Create role schema for role creation
export const createRoleSchema = z
	.object({
		name: z.string().min(1, "Role name is required"),
		description: z.string().optional(),
		createdAt: z.date().optional(),
		updatedAt: z.date().optional(),
	})
	.superRefine(async (data, ctx) => {
		// Check if the role name already exists
		const exists = await roleService.nameExists(data.name);
		if (exists) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				message: "Role name already in use",
				path: ["name"],
			});
		}
	});

// Update role schema (used for updating role details)
export const updateRoleSchema = z.object({
	name: z.string().min(1).optional(),
	description: z.string().optional(),
	updatedAt: z.date().optional(),
});

// Export types for use in service layers
export type CreateRoleInput = z.infer<typeof createRoleSchema>;
export type UpdateRoleInput = z.infer<typeof updateRoleSchema>;

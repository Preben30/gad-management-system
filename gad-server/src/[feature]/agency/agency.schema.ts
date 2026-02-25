import { z } from "zod";

// Enum for agency status
export const agencyStatusEnum = z.enum(["Active", "Inactive"]);

// Create Agency schema
export const createAgencySchema = z.object({
	name: z.string().min(1, "Agency name is required"),
	description: z.string().optional(),
	status: agencyStatusEnum.default("Active"),
	createdAt: z.date().optional(),
	updatedAt: z.date().optional(),
});

// Update Agency schema (used for updating)
export const updateAgencySchema = z.object({
	name: z.string().min(1).optional(),
	description: z.string().optional(),
	status: agencyStatusEnum.optional(),
	updatedAt: z.date().optional(),
});

// Export types for use in service layers
export type CreateAgencyInput = z.infer<typeof createAgencySchema>;
export type UpdateAgencyInput = z.infer<typeof updateAgencySchema>;

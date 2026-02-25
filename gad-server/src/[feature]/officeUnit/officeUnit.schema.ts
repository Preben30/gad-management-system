import { z } from "zod";

// Enum for office unit status
export const officeUnitStatusEnum = z.enum(["Active", "Inactive"]);

// Enum for office unit type
export const officeUnitTypeEnum = z.enum(["Office", "Unit"]);

// Create OfficeUnit schema
export const createOfficeUnitSchema = z.object({
	name: z.string().min(1, "Office/Unit name is required"),
	description: z.string().optional(),
	type: officeUnitTypeEnum,
	status: officeUnitStatusEnum.default("Active"),
	createdAt: z.date().optional(),
	updatedAt: z.date().optional(),
});

// Update OfficeUnit schema (used for updating)
export const updateOfficeUnitSchema = z.object({
	name: z.string().min(1).optional(),
	description: z.string().optional(),
	type: officeUnitTypeEnum.optional(),
	status: officeUnitStatusEnum.optional(),
	updatedAt: z.date().optional(),
});

// Export types for use in service layers
export type CreateOfficeUnitInput = z.infer<typeof createOfficeUnitSchema>;
export type UpdateOfficeUnitInput = z.infer<typeof updateOfficeUnitSchema>;

import { z } from "zod";

// Enum for budget source status
export const budgetSourceStatusEnum = z.enum(["Active", "Inactive"]);

// Create BudgetSource schema
export const createBudgetSourceSchema = z.object({
	name: z.string().min(1, "Budget Source name is required"),
	description: z.string().optional(),
	status: budgetSourceStatusEnum.default("Active"),
	createdAt: z.date().optional(),
	updatedAt: z.date().optional(),
});

// Update BudgetSource schema (used for updating)
export const updateBudgetSourceSchema = z.object({
	name: z.string().min(1).optional(),
	description: z.string().optional(),
	status: budgetSourceStatusEnum.optional(),
	updatedAt: z.date().optional(),
});

// Export types for use in service layers
export type CreateBudgetSourceInput = z.infer<typeof createBudgetSourceSchema>;
export type UpdateBudgetSourceInput = z.infer<typeof updateBudgetSourceSchema>;

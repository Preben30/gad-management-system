import { z } from "zod";
import { gadBudgetPlanService } from "./gadBudgetPlan.service.js";

// Create Gad Budget Plan schema
export const createGadBudgetPlanSchema = z
	.object({
		gadPlanId: z.number(),
		totalAmount: z.number().min(0, "Total amount must be a positive number"),
		remarks: z.string().optional(),
		createdAt: z.date().optional(),
		updatedAt: z.date().optional(),
	})
	.superRefine(async (data, ctx) => {
		// Custom validation for related records
		const gadPlanExists = await gadBudgetPlanService.gadPlanExists(
			data.gadPlanId,
		);
		if (!gadPlanExists) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				message: "GadPlan does not exist",
				path: ["gadPlanId"],
			});
		}
	});

// Update Gad Budget Plan schema (used for updating)
export const updateGadBudgetPlanSchema = z.object({
	totalAmount: z.number().min(0).optional(),
	remarks: z.string().optional(),
	updatedAt: z.date().optional(),
});

// Export types for use in service layers
export type CreateGadBudgetPlanInput = z.infer<
	typeof createGadBudgetPlanSchema
>;
export type UpdateGadBudgetPlanInput = z.infer<
	typeof updateGadBudgetPlanSchema
>;

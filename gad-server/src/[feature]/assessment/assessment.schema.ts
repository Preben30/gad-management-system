// assessment.schema.ts
import { z } from "zod";
import { gadBudgetPlanService } from "../gadBudgetPlan/gadBudgetPlan.service.js";
import { userService } from "../user/user.service.js";

// Create Assessment schema
export const createAssessmentSchema = z
	.object({
		gadPlanId: z.number(), // GadPlan ID (required)
		reviewerId: z.number(), // Reviewer ID (required)
		remarks: z.string().optional(), // Optional remarks for the assessment
		rating: z.number().int().min(1).max(5).optional(), // Optional rating (1 to 5)
		createdAt: z.date().optional(),
		updatedAt: z.date().optional(),
	})
	.superRefine(async (data, ctx) => {
		// Custom validation to check if the associated GadPlan exists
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

		// Custom validation to check if the reviewer exists
		const reviewerExists = await userService.userExists(data.reviewerId);
		if (!reviewerExists) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				message: "Reviewer does not exist",
				path: ["reviewerId"],
			});
		}
	});

// Update Assessment schema (used for updating an existing assessment)
export const updateAssessmentSchema = z.object({
	remarks: z.string().optional(),
	rating: z.number().int().min(1).max(5).optional(),
	updatedAt: z.date().optional(),
});

// Export types for use in service layers
export type CreateAssessmentInput = z.infer<typeof createAssessmentSchema>;
export type UpdateAssessmentInput = z.infer<typeof updateAssessmentSchema>;

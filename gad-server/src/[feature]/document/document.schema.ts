import { z } from "zod";
import { gadBudgetPlanService } from "../gadBudgetPlan/gadBudgetPlan.service.js";
import { userService } from "../user/user.service.js";

// Create document schema
export const createDocumentSchema = z
	.object({
		gadPlanId: z.number().int(),
		name: z.string().min(1, "Name is required"),
		filePath: z.string().min(1, "File Path is required"),
		fileType: z.string().min(1, "File Type is required"),
		uploadedBy: z.number().int(),
		uploadedAt: z.date().optional(),
	})
	.superRefine(async (data, ctx) => {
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

		const userExists = await userService.userExists(data.uploadedBy);
		if (!userExists) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				message: "User does not exist",
				path: ["uploadedBy"],
			});
		}
	});

// Update document schema
export const updateDocumentSchema = z.object({
	gadPlanId: z.number().int().optional(),
	name: z.string().min(1).optional(),
	filePath: z.string().min(1).optional(),
	fileType: z.string().min(1).optional(),
	uploadedBy: z.number().int().optional(),
	uploadedAt: z.date().optional(),
});

// Export types for use
export type CreateDocumentInput = z.infer<typeof createDocumentSchema>;
export type UpdateDocumentInput = z.infer<typeof updateDocumentSchema>;

import { z } from "zod";
import { userService } from "../user/user.service.js";

// Enum for GadPlanStatus
export const GadPlanStatusEnum = z.enum([
	"Draft",
	"ForApproval",
	"Approved",
	"ReturnForImprovement",
]);

// Create Gad Plan schema for creating a new plan
export const createGadPlanSchema = z
	.object({
		title: z.string().min(1, "Title is required"),
		description: z.string().optional(),
		year: z
			.number()
			.int("Year must be an integer")
			.min(2000, "Year must be >= 2000")
			.max(2100, "Year must be <= 2100"),
		status: GadPlanStatusEnum.default("Draft"),
		createdBy: z.number(),
		assignedTo: z.number().optional(),
		approvedBy: z.number().optional(),
		approvalDate: z.date().optional(),
		isAiGenerated: z.boolean().default(false),
		createdAt: z.date().optional(),
		updatedAt: z.date().optional(),
	})
	.superRefine(async (data, ctx) => {
		const createdByExists = await userService.userExists(data.createdBy);
		if (!createdByExists) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				message: "User does not exist",
				path: ["createdBy"],
			});
		}
		if (data.approvedBy !== undefined && data.approvedBy !== null) {
			const approvedByExists = await userService.userExists(data.approvedBy);
			if (!approvedByExists) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: "User does not exist",
					path: ["approvedBy"],
				});
			}
		}
		if (data.assignedTo !== undefined && data.assignedTo !== null) {
			const assignedToExists = await userService.userExists(data.assignedTo);
			if (!assignedToExists) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: "User does not exist",
					path: ["assignedTo"],
				});
			}
		}
	});

// Update Gad Plan schema (used for updating plan details)
export const updateGadPlanSchema = z
	.object({
		title: z.string().min(1).optional(),
		description: z.string().optional(),
		year: z
			.number()
			.int("Year must be an integer")
			.min(2000, "Year must be >= 2000")
			.max(2100, "Year must be <= 2100")
			.optional(),
		status: GadPlanStatusEnum.optional(),
		assignedTo: z.number().optional(),
		approvedBy: z.number().optional(),
		approvalDate: z.date().optional(),
		isAiGenerated: z.boolean().optional(),
		updatedAt: z.date().optional(),
	})
	.superRefine(async (data, ctx) => {
		if (data.approvedBy !== undefined && data.approvedBy !== null) {
			const approvedByExists = await userService.userExists(data.approvedBy);
			if (!approvedByExists) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: "Approved by user does not exist",
					path: ["approvedBy"],
				});
			}
		}
	});

// Export types for use in service layers
export type CreateGadPlanInput = z.infer<typeof createGadPlanSchema>;
export type UpdateGadPlanInput = z.infer<typeof updateGadPlanSchema>;
export type GadPlanStatusEnumType = z.infer<typeof GadPlanStatusEnum>;

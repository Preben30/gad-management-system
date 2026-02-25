import { z } from "zod";

import { agencyService } from "../agency/agency.service.js";
import { budgetSourceService } from "../budgetSource/budgetSource.service.js";
import { gadPlanService } from "../gadPlan/gadPlan.service.js";
import { officeUnitService } from "../officeUnit/officeUnit.service.js";

// Enum for activity status
export const gadActivityStatusEnum = z.enum([
	"Pending",
	"Completed",
	"Rejected",
	"Canceled",
]);

// Enum for focus type
export const focusTypeEnum = z.enum(["Client_Focused", "Organization_Focused"]);

// Create activity schema for adding new activities
export const createGadActivitySchema = z
	.object({
		gadPlanId: z.number(),
		activity: z.string().min(1, "Activity is required"),
		gadIssueOrMandates: z.string().optional(),
		indicatorTarget: z.string().optional(),
		objective: z.string().optional(),
		timeline: z.string().optional(),
		budget: z.number().nonnegative("Budget must be non-negative"),
		budgetSourceId: z.number().optional(),
		status: gadActivityStatusEnum.optional(),
		focusType: focusTypeEnum.default("Client_Focused"),
		relevantLguProgramOrProject: z.string().optional(),
		responsibleOfficeUnitIds: z
			.array(z.number())
			.min(1, "At least one responsible office/unit is required")
			.optional(),
		relevantAgencyIds: z
			.array(z.number())
			.min(1, "At least one relevant agency is required")
			.optional(),
	})
	.superRefine(async (data, ctx) => {
		// Validate gad plan exists
		const gadPlanExists = await gadPlanService.gadPlanExists(data.gadPlanId);
		if (!gadPlanExists) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				message: "GAD Plan does not exist",
				path: ["gadPlanId"],
			});
		}

		// Validate office units exist
		if (
			data.responsibleOfficeUnitIds &&
			data.responsibleOfficeUnitIds.length > 0
		) {
			for (const officeUnitId of data.responsibleOfficeUnitIds) {
				const exists = await officeUnitService.officeUnitExists(officeUnitId);
				if (!exists) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: `Office/Unit with ID ${officeUnitId} does not exist`,
						path: ["responsibleOfficeUnitIds"],
					});
				}
			}
		}

		// Validate agencies exist
		if (data.relevantAgencyIds && data.relevantAgencyIds.length > 0) {
			for (const agencyId of data.relevantAgencyIds) {
				const exists = await agencyService.agencyExists(agencyId);
				if (!exists) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: `Agency with ID ${agencyId} does not exist`,
						path: ["relevantAgencyIds"],
					});
				}
			}
		}

		// Validate budget source exists if provided
		if (data.budgetSourceId) {
			const exists = await budgetSourceService.budgetSourceExists(
				data.budgetSourceId,
			);
			if (!exists) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: "Budget source does not exist",
					path: ["budgetSourceId"],
				});
			}
		}
	});

// Update activity schema (used for updating activity details)
export const updateGadActivitySchema = z
	.object({
		gadPlanId: z.number().optional(),
		activity: z.string().min(1).optional(),
		gadIssueOrMandates: z.string().optional(),
		indicatorTarget: z.string().optional(),
		objective: z.string().optional(),
		timeline: z.string().optional(),
		budget: z.number().positive().optional(),
		budgetSourceId: z.number().optional(),
		aiGenerated: z.boolean().optional(),
		status: gadActivityStatusEnum.optional(),
		focusType: focusTypeEnum.optional(),
		relevantLguProgramOrProject: z.string().optional(),
		responsibleOfficeUnitIds: z.array(z.number()).optional(),
		relevantAgencyIds: z.array(z.number()).optional(),
		updatedAt: z.date().optional(),
	})
	.superRefine(async (data, ctx) => {
		// Validate office units exist if provided
		if (
			data.responsibleOfficeUnitIds &&
			data.responsibleOfficeUnitIds.length > 0
		) {
			for (const officeUnitId of data.responsibleOfficeUnitIds) {
				const exists = await officeUnitService.officeUnitExists(officeUnitId);
				if (!exists) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: `Office/Unit with ID ${officeUnitId} does not exist`,
						path: ["responsibleOfficeUnitIds"],
					});
				}
			}
		}

		// Validate agencies exist if provided
		if (data.relevantAgencyIds && data.relevantAgencyIds.length > 0) {
			for (const agencyId of data.relevantAgencyIds) {
				const exists = await agencyService.agencyExists(agencyId);
				if (!exists) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: `Agency with ID ${agencyId} does not exist`,
						path: ["relevantAgencyIds"],
					});
				}
			}
		}

		// Validate budget source exists if provided
		if (data.budgetSourceId) {
			const exists = await budgetSourceService.budgetSourceExists(
				data.budgetSourceId,
			);
			if (!exists) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: "Budget source does not exist",
					path: ["budgetSourceId"],
				});
			}
		}
	});

// Update activity status only schema
export const updateActivityStatusSchema = z.object({
	status: gadActivityStatusEnum,
});

// Export types for use in service and controller
export type CreateGadActivityInput = z.infer<typeof createGadActivitySchema>;
export type UpdateGadActivityInput = z.infer<typeof updateGadActivitySchema>;
export type UpdateActivityStatusInput = z.infer<
	typeof updateActivityStatusSchema
>;

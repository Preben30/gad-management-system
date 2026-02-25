import type { GadPlanStatus } from "@prisma/client";
import prisma from "../../config/prisma.js";
import type { UpdateGadPlanStatusInput } from "./gadPlanReview.schema.js";

export const gadPlanReviewService = {
	// Get GAD plans with activity summary
	getGadPlansByStatus: async (status?: GadPlanStatus) => {
		const whereClause = status ? { status } : {};

		const gadPlans = await prisma.gadPlan.findMany({
			where: whereClause,
			include: {
				creator: {
					select: {
						firstName: true,
						middleName: true,
						lastName: true,
						suffix: true,
					},
				},
				gadActivities: {
					select: {
						budget: true,
					},
				},
			},
			orderBy: {
				createdAt: "desc",
			},
		});

		// Transform data to include summary
		return gadPlans.map((plan) => {
			const createdBy = [
				plan.creator.firstName,
				plan.creator.middleName,
				plan.creator.lastName,
				plan.creator.suffix,
			]
				.filter(Boolean)
				.join(" ");

			const totalBudget = plan.gadActivities.reduce(
				(sum, activity) => sum + activity.budget,
				0,
			);
			const activityCount = plan.gadActivities.length;

			return {
				id: plan.id,
				planName: plan.title,
				description: plan.description,
				year: plan.year,
				status: plan.status,
				createdBy,
				createdAt: plan.createdAt,
				totalBudget,
				activityCount,
				feedback: plan.feedback,
			};
		});
	},

	// Get pending GAD plans (status: ForApproval)
	getPendingPlans: async () => {
		return gadPlanReviewService.getGadPlansByStatus("ForApproval");
	},

	// Get approved GAD plans
	getApprovedPlans: async () => {
		return gadPlanReviewService.getGadPlansByStatus("Approved");
	},

	// Get plans returned for improvement
	getReturnedPlans: async () => {
		return gadPlanReviewService.getGadPlansByStatus("ReturnForImprovement");
	},

	// Get all GAD plans
	getAllPlans: async () => {
		return gadPlanReviewService.getGadPlansByStatus();
	},

	// Approve a GAD plan
	approvePlan: async (id: number, approvedBy: number) => {
		return prisma.gadPlan.update({
			where: { id },
			data: {
				status: "Approved",
				approvedBy,
				approvalDate: new Date(),
			},
			include: {
				creator: {
					select: {
						firstName: true,
						middleName: true,
						lastName: true,
						suffix: true,
					},
				},
				approver: {
					select: {
						firstName: true,
						middleName: true,
						lastName: true,
						suffix: true,
					},
				},
			},
		});
	},

	// Return plan for improvement with feedback
	returnForImprovement: async (id: number, feedback: string) => {
		return prisma.gadPlan.update({
			where: { id },
			data: {
				status: "ReturnForImprovement",
				feedback,
			},
			include: {
				creator: {
					select: {
						firstName: true,
						middleName: true,
						lastName: true,
						suffix: true,
					},
				},
			},
		});
	},

	// Update GAD plan status with optional feedback
	updateStatus: async (id: number, data: UpdateGadPlanStatusInput) => {
		return prisma.gadPlan.update({
			where: { id },
			data: {
				status: data.status,
				feedback: data.feedback,
			},
		});
	},
};

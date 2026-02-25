import prisma from "../../config/prisma.js";
import { budgetService } from "../budget/budget.service.js";
import type {
	CreateGadPlanInput,
	GadPlanStatusEnumType,
	UpdateGadPlanInput,
} from "./gadPlan.schema.js";

export const gadPlanService = {
	getAll: async () => {
		return prisma.gadPlan.findMany({
			include: {
				creator: {
					select: {
						firstName: true,
						middleName: true,
						lastName: true,
						suffix: true,
					},
				},
				assignee: {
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
				gadBudgetPlans: true,
				gadActivities: true,
				assessments: true,
				documents: true,
			},
			orderBy: {
				createdAt: "desc",
			},
		});
	},

	getById: async (id: number) => {
		return prisma.gadPlan.findUnique({
			where: { id },
			include: {
				creator: {
					select: {
						firstName: true,
						middleName: true,
						lastName: true,
						suffix: true,
					},
				},
				assignee: {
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
				gadBudgetPlans: true,
				gadActivities: true,
				assessments: true,
				documents: true,
			},
		});
	},

	create: async (data: CreateGadPlanInput) => {
		// Get the total budget amount
		const totalBudgetAmount = await budgetService.getTotalAmount();

		// Create the GAD plan with its budget plan
		return prisma.gadPlan.create({
			data: {
				...data,
				gadBudgetPlans: {
					create: {
						totalAmount: totalBudgetAmount,
					},
				},
			},
			include: {
				gadBudgetPlans: true,
				gadActivities: true,
			},
		});
	},

	update: async (id: number, data: UpdateGadPlanInput) => {
		return prisma.gadPlan.update({
			where: { id },
			data,
		});
	},

	delete: async (id: number) => {
		return prisma.gadPlan.delete({
			where: { id },
		});
	},

	getByStatus: async (status: GadPlanStatusEnumType) => {
		return await prisma.gadPlan.findMany({
			where: { status },
		});
	},

	gadPlanExists: async (id: number): Promise<boolean> => {
		const plan = await prisma.gadPlan.findUnique({
			where: { id },
			select: { id: true },
		});
		return Boolean(plan);
	},
};

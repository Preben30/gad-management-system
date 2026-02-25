import prisma from "../../config/prisma.js";
import type {
	CreateGadBudgetPlanInput,
	UpdateGadBudgetPlanInput,
} from "./gadBudgetPlan.schema.js";

export const gadBudgetPlanService = {
	getAll: async () => {
		return prisma.gadBudgetPlan.findMany({
			include: {
				gadPlan: {
					select: {
						id: true,
						title: true,
						year: true,
					},
				},
			},
		});
	},

	getById: async (id: number) => {
		return prisma.gadBudgetPlan.findUnique({
			where: { id },
			include: {
				gadPlan: {
					select: {
						id: true,
						title: true,
						year: true,
					},
				},
			},
		});
	},

	create: async (data: CreateGadBudgetPlanInput) => {
		return prisma.gadBudgetPlan.create({
			data,
		});
	},

	update: async (id: number, data: UpdateGadBudgetPlanInput) => {
		return prisma.gadBudgetPlan.update({
			where: { id },
			data,
		});
	},

	delete: async (id: number) => {
		return prisma.gadBudgetPlan.delete({
			where: { id },
		});
	},

	gadPlanExists: async (gadPlanId: number): Promise<boolean> => {
		const gadPlan = await prisma.gadPlan.findUnique({
			where: { id: gadPlanId },
			select: { id: true },
		});
		return Boolean(gadPlan);
	},
};

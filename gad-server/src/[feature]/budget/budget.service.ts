import prisma from "../../config/prisma.js";
import type { BudgetInput } from "./budget.schema.js";

export const budgetService = {
	get: async () => {
		return prisma.budget.findFirst({
			where: { id: 1 },
		});
	},

	createOrUpdate: async (data: BudgetInput) => {
		const existing = await prisma.budget.findFirst({
			where: { id: 1 },
		});

		if (existing) {
			return prisma.budget.update({
				where: { id: 1 },
				data,
			});
		}

		return prisma.budget.create({
			data: {
				id: 1,
				...data,
			},
		});
	},

	getTotalAmount: async () => {
		const budget = await prisma.budget.findFirst({
			where: { id: 1 },
			select: { totalAmount: true },
		});
		return budget?.totalAmount ?? 0;
	},
};

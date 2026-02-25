import prisma from "../../config/prisma.js";
import type {
	CreateBudgetSourceInput,
	UpdateBudgetSourceInput,
} from "./budgetSource.schema.js";

export const budgetSourceService = {
	getAll: async () => {
		return prisma.budgetSource.findMany({
			include: {
				gadActivities: {
					select: {
						id: true,
						activity: true,
					},
				},
			},
		});
	},

	getById: async (id: number) => {
		return prisma.budgetSource.findUnique({
			where: { id },
			include: {
				gadActivities: {
					select: {
						id: true,
						activity: true,
					},
				},
			},
		});
	},

	create: async (data: CreateBudgetSourceInput) => {
		return prisma.budgetSource.create({
			data,
		});
	},

	update: async (id: number, data: UpdateBudgetSourceInput) => {
		return prisma.budgetSource.update({
			where: { id },
			data,
		});
	},

	delete: async (id: number) => {
		return prisma.budgetSource.delete({
			where: { id },
		});
	},

	budgetSourceExists: async (id: number) => {
		const budgetSource = await prisma.budgetSource.findUnique({
			where: { id },
		});
		return !!budgetSource;
	},
};

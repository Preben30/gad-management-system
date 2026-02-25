import prisma from "../../config/prisma.js";
import type { CreateAgencyInput, UpdateAgencyInput } from "./agency.schema.js";

export const agencyService = {
	getAll: async () => {
		return prisma.agency.findMany({
			include: {
				gadActivities: {
					include: {
						gadActivity: {
							select: {
								id: true,
								activity: true,
							},
						},
					},
				},
			},
		});
	},

	getById: async (id: number) => {
		return prisma.agency.findUnique({
			where: { id },
			include: {
				gadActivities: {
					include: {
						gadActivity: {
							select: {
								id: true,
								activity: true,
							},
						},
					},
				},
			},
		});
	},

	create: async (data: CreateAgencyInput) => {
		return prisma.agency.create({
			data,
		});
	},

	update: async (id: number, data: UpdateAgencyInput) => {
		return prisma.agency.update({
			where: { id },
			data,
		});
	},

	delete: async (id: number) => {
		return prisma.agency.delete({
			where: { id },
		});
	},

	agencyExists: async (id: number) => {
		const agency = await prisma.agency.findUnique({
			where: { id },
		});
		return !!agency;
	},
};

import prisma from "../../config/prisma.js";
import type {
	CreateOfficeUnitInput,
	UpdateOfficeUnitInput,
} from "./officeUnit.schema.js";

export const officeUnitService = {
	getAll: async () => {
		return prisma.officeUnit.findMany({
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
		return prisma.officeUnit.findUnique({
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

	create: async (data: CreateOfficeUnitInput) => {
		return prisma.officeUnit.create({
			data,
		});
	},

	update: async (id: number, data: UpdateOfficeUnitInput) => {
		return prisma.officeUnit.update({
			where: { id },
			data,
		});
	},

	delete: async (id: number) => {
		return prisma.officeUnit.delete({
			where: { id },
		});
	},

	officeUnitExists: async (id: number) => {
		const officeUnit = await prisma.officeUnit.findUnique({
			where: { id },
		});
		return !!officeUnit;
	},
};

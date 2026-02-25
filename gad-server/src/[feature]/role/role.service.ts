import prisma from "../../config/prisma.js";
import type { CreateRoleInput, UpdateRoleInput } from "./role.schema.js";

export const roleService = {
	getAll: async () => {
		return prisma.role.findMany();
	},

	getById: async (id: number) => {
		return prisma.role.findUnique({
			where: { id },
		});
	},

	create: async (data: CreateRoleInput) => {
		return prisma.role.create({
			data,
		});
	},

	update: async (id: number, data: UpdateRoleInput) => {
		return prisma.role.update({
			where: { id },
			data,
		});
	},

	delete: async (id: number) => {
		return prisma.role.delete({
			where: { id },
		});
	},

	nameExists: async (name: string): Promise<boolean> => {
		const role = await prisma.role.findUnique({
			where: { name },
			select: { id: true },
		});
		return Boolean(role);
	},
};

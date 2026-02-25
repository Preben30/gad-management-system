import prisma from "../../config/prisma.js";
import { userInviteMail } from "../../util/email.util.js";
import type { CreateUserInput, UpdateUserInput } from "./user.schema.js";

export const userService = {
	getAll: async () => {
		return prisma.user.findMany({
			include: { role: { select: { name: true } } },
		});
	},

	getById: async (id: number) => {
		return prisma.user.findMany({
			where: { id },
			include: { role: { select: { name: true } } },
		});
	},

	create: async (data: CreateUserInput) => {
		userInviteMail({
			firstName: data.firstName,
			lastName: data.lastName,
			email: data.email,
			password: data.password,
		});
		return prisma.user.create({
			data,
			include: { role: { select: { name: true } } },
		});
	},

	update: async (id: number, data: UpdateUserInput) => {
		return await prisma.user.update({
			where: { id },
			data,
			include: { role: { select: { name: true } } },
		});
	},

	delete: async (id: number) => {
		return prisma.user.delete({
			where: { id },
		});
	},

	emailExists: async (email: string): Promise<boolean> => {
		const user = await prisma.user.findUnique({
			where: { email },
			select: { id: true },
		});
		return Boolean(user);
	},

	userExists: async (userId: number): Promise<boolean> => {
		const user = await prisma.user.findUnique({
			where: { id: userId },
			select: { id: true },
		});
		return Boolean(user);
	},
};

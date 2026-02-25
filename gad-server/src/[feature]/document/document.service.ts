import prisma from "../../config/prisma.js";
import type {
	CreateDocumentInput,
	UpdateDocumentInput,
} from "./document.schema.js";

export const documentService = {
	getAll: async () => {
		return prisma.document.findMany({
			include: {
				gadPlan: true, // Include related GadPlan data
				uploader: true, // Include related User data (uploader)
			},
		});
	},

	getById: async (id: number) => {
		return prisma.document.findUnique({
			where: { id },
			include: {
				gadPlan: true,
				uploader: true,
			},
		});
	},

	create: async (data: CreateDocumentInput) => {
		return prisma.document.create({
			data,
		});
	},

	update: async (id: number, data: UpdateDocumentInput) => {
		return prisma.document.update({
			where: { id },
			data,
		});
	},

	delete: async (id: number) => {
		return prisma.document.delete({
			where: { id },
		});
	},
};

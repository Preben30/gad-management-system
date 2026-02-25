// assessment.service.ts
import prisma from "../../config/prisma.js"; // Prisma client
import type {
	CreateAssessmentInput,
	UpdateAssessmentInput,
} from "./assessment.schema.js";

export const assessmentService = {
	// Get all assessments
	getAll: async () => {
		return prisma.assessment.findMany({
			include: {
				gadPlan: true,
				reviewer: true,
			},
		});
	},

	// Get assessment by ID
	getById: async (id: number) => {
		return prisma.assessment.findUnique({
			where: { id },
			include: {
				gadPlan: true,
				reviewer: true,
			},
		});
	},

	// Create new assessment
	create: async (data: CreateAssessmentInput) => {
		return prisma.assessment.create({
			data,
		});
	},

	// Update existing assessment
	update: async (id: number, data: UpdateAssessmentInput) => {
		return prisma.assessment.update({
			where: { id },
			data,
		});
	},

	// Delete assessment
	delete: async (id: number) => {
		return prisma.assessment.delete({
			where: { id },
		});
	},
};

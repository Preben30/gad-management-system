import prisma from "../../config/prisma.js";
import type {
	CreateReportHistoryInput,
	FilterReportHistoryInput,
	UpdateReportHistoryInput,
} from "./reportHistory.schema.js";

export const reportHistoryService = {
	// Create a new report history record
	create: async (data: CreateReportHistoryInput) => {
		return prisma.reportHistory.create({
			data,
			include: {
				generator: {
					select: {
						id: true,
						firstName: true,
						middleName: true,
						lastName: true,
						email: true,
					},
				},
			},
		});
	},

	// Get all report histories with optional filters
	getAll: async (filters?: FilterReportHistoryInput) => {
		const where: Record<string, unknown> = {};

		if (filters) {
			if (filters.reportType) where.reportType = filters.reportType;
			if (filters.format) where.format = filters.format;
			if (filters.status) where.status = filters.status;
			if (filters.generatedBy) where.generatedBy = filters.generatedBy;

			if (filters.startDate || filters.endDate) {
				where.createdAt = {};
				if (filters.startDate)
					(where.createdAt as Record<string, unknown>).gte = new Date(
						filters.startDate,
					);
				if (filters.endDate)
					(where.createdAt as Record<string, unknown>).lte = new Date(
						filters.endDate,
					);
			}
		}

		return prisma.reportHistory.findMany({
			where,
			include: {
				generator: {
					select: {
						id: true,
						firstName: true,
						middleName: true,
						lastName: true,
						email: true,
					},
				},
			},
			orderBy: {
				createdAt: "desc",
			},
		});
	},

	// Get report history by ID
	getById: async (id: number) => {
		return prisma.reportHistory.findUnique({
			where: { id },
			include: {
				generator: {
					select: {
						id: true,
						firstName: true,
						middleName: true,
						lastName: true,
						email: true,
					},
				},
			},
		});
	},

	// Get report histories by user
	getByUser: async (userId: number) => {
		return prisma.reportHistory.findMany({
			where: { generatedBy: userId },
			include: {
				generator: {
					select: {
						id: true,
						firstName: true,
						middleName: true,
						lastName: true,
						email: true,
					},
				},
			},
			orderBy: {
				createdAt: "desc",
			},
		});
	},

	// Update report history
	update: async (id: number, data: UpdateReportHistoryInput) => {
		return prisma.reportHistory.update({
			where: { id },
			data,
			include: {
				generator: {
					select: {
						id: true,
						firstName: true,
						middleName: true,
						lastName: true,
						email: true,
					},
				},
			},
		});
	},

	// Mark report as downloaded
	markAsDownloaded: async (id: number) => {
		return prisma.reportHistory.update({
			where: { id },
			data: {
				downloadAt: new Date(),
			},
		});
	},

	// Delete report history
	delete: async (id: number) => {
		return prisma.reportHistory.delete({
			where: { id },
		});
	},

	// Get statistics
	getStatistics: async (userId?: number) => {
		const where = userId ? { generatedBy: userId } : {};

		const [total, completed, failed, generating] = await Promise.all([
			prisma.reportHistory.count({ where }),
			prisma.reportHistory.count({
				where: { ...where, status: "Completed" },
			}),
			prisma.reportHistory.count({ where: { ...where, status: "Failed" } }),
			prisma.reportHistory.count({
				where: { ...where, status: "Generating" },
			}),
		]);

		return {
			total,
			completed,
			failed,
			generating,
		};
	},

	// Check if report history exists
	exists: async (id: number) => {
		const count = await prisma.reportHistory.count({
			where: { id },
		});
		return count > 0;
	},
};

import { z } from "zod";

// Enum schemas matching Prisma enums
export const reportStatusEnum = z.enum(["Generating", "Completed", "Failed"]);

export const reportTypeEnum = z.enum([
	"annual_plan",
	"accomplishment",
	"budget_utilization",
	"quarterly_progress",
	"activity_implementation",
]);

export const reportFormatEnum = z.enum(["excel", "pdf", "word"]);

// Schema for creating a report history record
export const createReportHistorySchema = z.object({
	reportName: z.string().min(1, "Report name is required"),
	reportType: reportTypeEnum,
	format: reportFormatEnum,
	status: reportStatusEnum.default("Generating"),
	filePath: z.string().optional(),
	fileSize: z.number().int().positive().optional(),
	filters: z.string().optional(), // JSON string
	generatedBy: z.number().int().positive(),
	errorMessage: z.string().optional(),
});

// Schema for updating report history
export const updateReportHistorySchema = z.object({
	reportName: z.string().min(1).optional(),
	status: reportStatusEnum.optional(),
	filePath: z.string().optional(),
	fileSize: z.number().int().positive().optional(),
	errorMessage: z.string().optional(),
	downloadAt: z.date().optional(),
});

// Schema for filtering report history
export const filterReportHistorySchema = z.object({
	reportType: reportTypeEnum.optional(),
	format: reportFormatEnum.optional(),
	status: reportStatusEnum.optional(),
	generatedBy: z.number().int().positive().optional(),
	startDate: z.string().datetime().optional(),
	endDate: z.string().datetime().optional(),
});

// Export types
export type CreateReportHistoryInput = z.infer<
	typeof createReportHistorySchema
>;
export type UpdateReportHistoryInput = z.infer<
	typeof updateReportHistorySchema
>;
export type FilterReportHistoryInput = z.infer<
	typeof filterReportHistorySchema
>;

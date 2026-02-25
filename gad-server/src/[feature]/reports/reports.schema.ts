import { z } from "zod";

// Report types enum
export const reportTypeSchema = z.enum([
	"annual_plan",
	"accomplishment",
	"budget_utilization",
	"quarterly_progress",
	"activity_implementation",
]);

// Report format enum
export const reportFormatSchema = z.enum(["excel", "pdf", "word"]);

// Report generation schema
export const generateReportSchema = z.object({
	reportType: reportTypeSchema,
	startDate: z.string().optional(), // ISO date string
	endDate: z.string().optional(), // ISO date string
	year: z.number().optional(),
	quarter: z.number().min(1).max(4).optional(), // Quarter (1-4)
	includeActivities: z.boolean().default(true),
	includeBudgetDetails: z.boolean().default(true),
	includeProgressIndicators: z.boolean().default(true),
	includeChartsData: z.boolean().default(false),
	gadPlanIds: z.array(z.number()).optional(), // Filter by specific GAD plans
	activityIds: z.array(z.number()).optional(), // Filter by specific activities
	focusType: z.array(z.string()).optional(), // Filter by focus type
	status: z.array(z.string()).optional(), // Activity status filter: Completed, Pending, Rejected, Canceled
	gadPlanStatus: z
		.array(z.enum(["Draft", "ForApproval", "Approved", "ReturnForImprovement"]))
		.optional(), // GAD Plan status filter
});

// Report download schema (extends generate schema with format)
export const downloadReportSchema = generateReportSchema.extend({
	format: reportFormatSchema,
});

export type GenerateReportInput = z.infer<typeof generateReportSchema>;
export type DownloadReportInput = z.infer<typeof downloadReportSchema>;
export type ReportType = z.infer<typeof reportTypeSchema>;
export type ReportFormat = z.infer<typeof reportFormatSchema>;

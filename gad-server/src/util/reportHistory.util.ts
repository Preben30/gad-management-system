import fs from "node:fs";
import type { Request } from "express";
import { reportHistoryService } from "../[feature]/reportHistory/reportHistory.service.js";

interface ReportMetadata {
	reportName: string;
	reportType:
		| "annual_plan"
		| "accomplishment"
		| "budget_utilization"
		| "quarterly_progress"
		| "activity_implementation";
	format: "excel" | "pdf" | "word";
	filters: Record<string, unknown>;
	userId: number;
}

export const saveReportHistory = async (
	metadata: ReportMetadata,
	filePath?: string,
) => {
	try {
		// Validate user ID
		if (!metadata.userId || metadata.userId === 0) {
			console.error(
				"Cannot save report history: Invalid or missing user ID",
				metadata.userId,
			);
			return null;
		}

		// Get file size if file path is provided
		let fileSize: number | undefined;
		if (filePath && fs.existsSync(filePath)) {
			const stats = fs.statSync(filePath);
			fileSize = stats.size;
		}

		// Create report history record
		const history = await reportHistoryService.create({
			reportName: metadata.reportName,
			reportType: metadata.reportType,
			format: metadata.format,
			status: "Completed",
			filePath: filePath,
			fileSize: fileSize,
			filters: JSON.stringify(metadata.filters),
			generatedBy: metadata.userId,
		});

		return history;
	} catch (error) {
		console.error("Error saving report history:", error);
		// Don't throw - we don't want to fail report generation if history save fails
		return null;
	}
};

export const updateReportHistoryStatus = async (
	historyId: number,
	status: "Generating" | "Completed" | "Failed",
	errorMessage?: string,
) => {
	try {
		await reportHistoryService.update(historyId, {
			status,
			errorMessage,
		});
	} catch (error) {
		console.error("Error updating report history status:", error);
	}
};

export const getUserIdFromRequest = (req: Request): number | null => {
	// Extract user ID from JWT token attached by auth middleware
	// The auth middleware attaches decoded token to req.auth
	const auth = (req as unknown as { auth?: { user_id: number } }).auth;

	if (!auth || !auth.user_id) {
		console.warn(
			"No user found in request.auth - report history will not be saved",
		);
		return null;
	}

	return auth.user_id;
};

export const generateReportName = (
	reportType: string,
	filters: Record<string, unknown>,
): string => {
	const reportNames: Record<string, string> = {
		annual_plan: "Annual GAD Plan Report",
		accomplishment: "GAD Accomplishment Report",
		budget_utilization: "Budget Utilization Report",
		quarterly_progress: "Quarterly Progress Report",
		activity_implementation: "Activity Implementation Report",
	};

	const baseName = reportNames[reportType] || "GAD Report";
	const year = filters.year || new Date().getFullYear();
	const quarter = filters.quarter ? ` Q${filters.quarter}` : "";

	return `${baseName}${quarter} - ${year}`;
};

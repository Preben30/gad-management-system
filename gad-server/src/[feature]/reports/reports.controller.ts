import type { Request, Response } from "express";
import { errorResponse, successResponse } from "../../util/apiResponse.js";
import {
	generateReportName,
	getUserIdFromRequest,
	saveReportHistory,
} from "../../util/reportHistory.util.js";
import { reportsDownloadService } from "./reports.download.service.js";
import {
	downloadReportSchema,
	generateReportSchema,
} from "./reports.schema.js";
import { reportsService } from "./reports.service.js";

export const reportsController = {
	generateReport: async (req: Request, res: Response) => {
		try {
			const parsed = await generateReportSchema.safeParseAsync(req.body);

			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid report parameters", parsed.error));
			}

			const report = await reportsService.generateReport(parsed.data);

			res.json(successResponse("Report generated successfully", report));
		} catch (error) {
			console.error("Error generating report:", error);
			res.status(500).json(errorResponse("Failed to generate report"));
		}
	},

	generateAnnualPlanReport: async (req: Request, res: Response) => {
		try {
			const parsed = await generateReportSchema.safeParseAsync({
				...req.body,
				reportType: "annual_plan",
			});

			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid report parameters", parsed.error));
			}

			const report = await reportsService.generateAnnualPlanReport(parsed.data);

			res.json(
				successResponse("Annual plan report generated successfully", report),
			);
		} catch (error) {
			console.error("Error generating annual plan report:", error);
			res
				.status(500)
				.json(errorResponse("Failed to generate annual plan report"));
		}
	},

	generateAccomplishmentReport: async (req: Request, res: Response) => {
		try {
			const parsed = await generateReportSchema.safeParseAsync({
				...req.body,
				reportType: "accomplishment",
			});

			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid report parameters", parsed.error));
			}

			const report = await reportsService.generateAccomplishmentReport(
				parsed.data,
			);

			res.json(
				successResponse("Accomplishment report generated successfully", report),
			);
		} catch (error) {
			console.error("Error generating accomplishment report:", error);
			res
				.status(500)
				.json(errorResponse("Failed to generate accomplishment report"));
		}
	},

	generateBudgetUtilizationReport: async (req: Request, res: Response) => {
		try {
			const parsed = await generateReportSchema.safeParseAsync({
				...req.body,
				reportType: "budget_utilization",
			});

			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid report parameters", parsed.error));
			}

			const report = await reportsService.generateBudgetUtilizationReport(
				parsed.data,
			);

			res.json(
				successResponse(
					"Budget utilization report generated successfully",
					report,
				),
			);
		} catch (error) {
			console.error("Error generating budget utilization report:", error);
			res
				.status(500)
				.json(errorResponse("Failed to generate budget utilization report"));
		}
	},

	generateQuarterlyProgressReport: async (req: Request, res: Response) => {
		try {
			const parsed = await generateReportSchema.safeParseAsync({
				...req.body,
				reportType: "quarterly_progress",
			});

			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid report parameters", parsed.error));
			}

			const report = await reportsService.generateQuarterlyProgressReport(
				parsed.data,
			);

			res.json(
				successResponse(
					"Quarterly progress report generated successfully",
					report,
				),
			);
		} catch (error) {
			console.error("Error generating quarterly progress report:", error);
			res
				.status(500)
				.json(errorResponse("Failed to generate quarterly progress report"));
		}
	},

	generateActivityImplementationReport: async (req: Request, res: Response) => {
		try {
			const parsed = await generateReportSchema.safeParseAsync({
				...req.body,
				reportType: "activity_implementation",
			});

			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid report parameters", parsed.error));
			}

			const report = await reportsService.generateActivityImplementationReport(
				parsed.data,
			);

			res.json(
				successResponse(
					"Activity implementation report generated successfully",
					report,
				),
			);
		} catch (error) {
			console.error("Error generating activity implementation report:", error);
			res
				.status(500)
				.json(
					errorResponse("Failed to generate activity implementation report"),
				);
		}
	},

	// Download endpoints
	downloadAnnualPlanReport: async (req: Request, res: Response) => {
		try {
			const parsed = await downloadReportSchema.safeParseAsync({
				...req.body,
				reportType: "annual_plan",
			});

			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid report parameters", parsed.error));
			}

			// Generate report data
			const reportData = await reportsService.generateAnnualPlanReport(
				parsed.data,
			);

			// Generate filename
			const timestamp = new Date().toISOString().split("T")[0];
			const filename = `Annual_GAD_Plan_Report_${
				parsed.data.year || timestamp
			}`;

			// Save report history
			const userId = getUserIdFromRequest(req);
			if (userId !== null) {
				const reportName = generateReportName("annual_plan", parsed.data);
				await saveReportHistory({
					reportName,
					reportType: "annual_plan",
					format: parsed.data.format,
					filters: parsed.data,
					userId: userId,
				});
			}

			// Generate file based on format
			switch (parsed.data.format) {
				case "excel":
					await reportsDownloadService.generateExcelFile(
						reportData,
						res,
						filename,
					);
					break;
				case "pdf":
					await reportsDownloadService.generatePDFFile(
						reportData,
						res,
						filename,
					);
					break;
				case "word":
					await reportsDownloadService.generateWordFile(
						reportData,
						res,
						filename,
					);
					break;
				default:
					return res
						.status(400)
						.json(errorResponse("Invalid format specified"));
			}
		} catch (error) {
			console.error("Error downloading annual plan report:", error);
			res
				.status(500)
				.json(errorResponse("Failed to download annual plan report"));
		}
	},

	downloadAccomplishmentReport: async (req: Request, res: Response) => {
		try {
			const parsed = await downloadReportSchema.safeParseAsync({
				...req.body,
				reportType: "accomplishment",
			});

			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid report parameters", parsed.error));
			}

			// Generate report data
			const reportData = await reportsService.generateAccomplishmentReport(
				parsed.data,
			);

			// Generate filename
			const timestamp = new Date().toISOString().split("T")[0];
			const filename = `GAD_Accomplishment_Report_${
				parsed.data.year || timestamp
			}`;

			// Save report history
			const userId = getUserIdFromRequest(req);
			if (userId !== null) {
				const reportName = generateReportName("accomplishment", parsed.data);
				await saveReportHistory({
					reportName,
					reportType: "accomplishment",
					format: parsed.data.format,
					filters: parsed.data,
					userId: userId,
				});
			}

			// Generate file based on format
			switch (parsed.data.format) {
				case "excel":
					await reportsDownloadService.generateExcelFile(
						reportData,
						res,
						filename,
					);
					break;
				case "pdf":
					await reportsDownloadService.generatePDFFile(
						reportData,
						res,
						filename,
					);
					break;
				case "word":
					await reportsDownloadService.generateWordFile(
						reportData,
						res,
						filename,
					);
					break;
				default:
					return res
						.status(400)
						.json(errorResponse("Invalid format specified"));
			}
		} catch (error) {
			console.error("Error downloading accomplishment report:", error);
			res
				.status(500)
				.json(errorResponse("Failed to download accomplishment report"));
		}
	},

	downloadBudgetUtilizationReport: async (req: Request, res: Response) => {
		try {
			const parsed = await downloadReportSchema.safeParseAsync({
				...req.body,
				reportType: "budget_utilization",
			});

			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid report parameters", parsed.error));
			}

			// Generate report data
			const reportData = await reportsService.generateBudgetUtilizationReport(
				parsed.data,
			);

			// Generate filename
			const timestamp = new Date().toISOString().split("T")[0];
			const filename = `Budget_Utilization_Report_${
				parsed.data.year || timestamp
			}`;

			// Save report history
			const userId = getUserIdFromRequest(req);
			if (userId !== null) {
				const reportName = generateReportName(
					"budget_utilization",
					parsed.data,
				);
				await saveReportHistory({
					reportName,
					reportType: "budget_utilization",
					format: parsed.data.format,
					filters: parsed.data,
					userId: userId,
				});
			}

			// Generate file based on format (Excel only for budget utilization)
			switch (parsed.data.format) {
				case "excel":
					await reportsDownloadService.generateExcelFile(
						reportData,
						res,
						filename,
					);
					break;
				case "pdf":
					await reportsDownloadService.generatePDFFile(
						reportData,
						res,
						filename,
					);
					break;
				case "word":
					await reportsDownloadService.generateWordFile(
						reportData,
						res,
						filename,
					);
					break;
				default:
					return res
						.status(400)
						.json(errorResponse("Invalid format specified"));
			}
		} catch (error) {
			console.error("Error downloading budget utilization report:", error);
			res
				.status(500)
				.json(errorResponse("Failed to download budget utilization report"));
		}
	},

	downloadQuarterlyProgressReport: async (req: Request, res: Response) => {
		try {
			const parsed = await downloadReportSchema.safeParseAsync({
				...req.body,
				reportType: "quarterly_progress",
			});

			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid report parameters", parsed.error));
			}

			// Generate report data
			const reportData = await reportsService.generateQuarterlyProgressReport(
				parsed.data,
			);

			// Generate filename
			const timestamp = new Date().toISOString().split("T")[0];
			const quarter = parsed.data.quarter || "Q1";
			const filename = `Quarterly_Progress_Report_Q${quarter}_${
				parsed.data.year || timestamp
			}`;

			// Save report history
			const userId = getUserIdFromRequest(req);
			if (userId !== null) {
				const reportName = generateReportName(
					"quarterly_progress",
					parsed.data,
				);
				await saveReportHistory({
					reportName,
					reportType: "quarterly_progress",
					format: parsed.data.format,
					filters: parsed.data,
					userId: userId,
				});
			}

			// Generate file based on format (Word/PDF for quarterly progress)
			switch (parsed.data.format) {
				case "excel":
					await reportsDownloadService.generateExcelFile(
						reportData,
						res,
						filename,
					);
					break;
				case "pdf":
					await reportsDownloadService.generatePDFFile(
						reportData,
						res,
						filename,
					);
					break;
				case "word":
					await reportsDownloadService.generateWordFile(
						reportData,
						res,
						filename,
					);
					break;
				default:
					return res
						.status(400)
						.json(errorResponse("Invalid format specified"));
			}
		} catch (error) {
			console.error("Error downloading quarterly progress report:", error);
			res
				.status(500)
				.json(errorResponse("Failed to download quarterly progress report"));
		}
	},

	downloadActivityImplementationReport: async (req: Request, res: Response) => {
		try {
			const parsed = await downloadReportSchema.safeParseAsync({
				...req.body,
				reportType: "activity_implementation",
			});

			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid report parameters", parsed.error));
			}

			// Generate report data
			const reportData =
				await reportsService.generateActivityImplementationReport(parsed.data);

			// Generate filename
			const timestamp = new Date().toISOString().split("T")[0];
			const filename = `Activity_Implementation_Report_${
				parsed.data.year || timestamp
			}`;

			// Save report history
			const userId = getUserIdFromRequest(req);
			if (userId !== null) {
				const reportName = generateReportName(
					"activity_implementation",
					parsed.data,
				);
				await saveReportHistory({
					reportName,
					reportType: "activity_implementation",
					format: parsed.data.format,
					filters: parsed.data,
					userId: userId,
				});
			}

			// Generate file based on format (Excel/PDF/Word)
			switch (parsed.data.format) {
				case "excel":
					await reportsDownloadService.generateExcelFile(
						reportData,
						res,
						filename,
					);
					break;
				case "pdf":
					await reportsDownloadService.generatePDFFile(
						reportData,
						res,
						filename,
					);
					break;
				case "word":
					await reportsDownloadService.generateWordFile(
						reportData,
						res,
						filename,
					);
					break;
				default:
					return res
						.status(400)
						.json(errorResponse("Invalid format specified"));
			}
		} catch (error) {
			console.error("Error downloading activity implementation report:", error);
			res
				.status(500)
				.json(
					errorResponse("Failed to download activity implementation report"),
				);
		}
	},
};

import {
	AlignmentType,
	Document,
	HeadingLevel,
	Packer,
	Paragraph,
	TextRun,
} from "docx";
import ExcelJS from "exceljs";
import type { Response } from "express";
import PDFDocument from "pdfkit";

// Type definitions
interface ReportData {
	reportType: string;
	generatedAt: Date;
	summary: Record<string, unknown>;
	activities?: ActivityData[];
	plans?: unknown[];
	accomplishments?: unknown[];
	budgetBreakdown?: unknown[];
	chartsData?: Record<string, unknown> | null;
	totalGAA?: number;
	totalGADFund?: number;
}

interface ActivityData {
	id?: number;
	title?: string;
	gadIssueOrMandates?: string | null;
	causeOfIssue?: string | null;
	gadResultStatement?: string | null;
	objective?: string | null;
	relevantAgencies?: Array<{ agency: { name: string } }>;
	relevantLguProgramOrProject?: string | null;
	activity?: string;
	description?: string;
	indicatorTarget?: string | null;
	actualResult?: string | null;
	budget?: number;
	actualCost?: number;
	budgetSource?: { name: string } | null;
	responsibleOfficeUnits?: Array<{ officeUnit: { name: string } }>;
	variance?: string | null;
	remarks?: string | null;
	status?: string;
	focusType?: string;
}

export const reportsDownloadService = {
	// Small helper to emit chart data (ExcelJS doesn't support charts programmatically)
	addPieChart: (
		worksheet: ExcelJS.Worksheet,
		data: Record<string, number>,
		title: string,
		startRow: number,
		startCol: number,
	) => {
		const labels = Object.keys(data);
		const values = Object.values(data);
		const dataRow = startRow;
		worksheet.getCell(dataRow, startCol).value = title;
		labels.forEach((label, idx) => {
			worksheet.getCell(dataRow + idx + 1, startCol).value = label;
			worksheet.getCell(dataRow + idx + 1, startCol + 1).value = values[idx];
		});
		return dataRow + labels.length + 1;
	},

	// Generate Excel file (single simplified sheet)
	generateExcelFile: async (
		reportData: ReportData,
		res: Response,
		filename: string,
	) => {
		const workbook = new ExcelJS.Workbook();
		const sheet = workbook.addWorksheet("GAD Plan and Budget");

		let row = 1;

		// Headers: Region / Province / City
		sheet.mergeCells(`A${row}:G${row}`);
		sheet.getCell(`A${row}`).value = "REGION VIII - EASTERN VISAYAS";
		sheet.getCell(`A${row}`).font = { bold: true, size: 12 };
		sheet.getCell(`A${row}`).alignment = { horizontal: "center" };
		row++;

		sheet.mergeCells(`A${row}:G${row}`);
		sheet.getCell(`A${row}`).value = "PROVINCE: LEYTE";
		sheet.getCell(`A${row}`).font = { bold: true, size: 11 };
		sheet.getCell(`A${row}`).alignment = { horizontal: "center" };
		row++;

		sheet.mergeCells(`A${row}:G${row}`);
		sheet.getCell(`A${row}`).value = "CITY/MUNICIPALITY: ALANGALANG";
		sheet.getCell(`A${row}`).font = { bold: true, size: 11 };
		sheet.getCell(`A${row}`).alignment = { horizontal: "center" };
		row += 2;

		// Budget summary (format numbers safely)
		const fmt = new Intl.NumberFormat("en-US", {
			minimumFractionDigits: 2,
			maximumFractionDigits: 2,
		});
		const gaa = Number(reportData.summary?.gaaFund ?? reportData.totalGAA ?? 0);
		const gad = Number(
			reportData.summary?.gadFund ?? reportData.totalGADFund ?? 0,
		);
		sheet.mergeCells(`A${row}:G${row}`);
		sheet.getCell(`A${row}`).value = `Total LGU Budget: Php ${fmt.format(
			gaa,
		)}     Total GAD Budget: Php ${fmt.format(gad)}`;
		sheet.getCell(`A${row}`).font = { bold: true, size: 10 };
		sheet.getCell(`A${row}`).alignment = { horizontal: "center" };
		row += 2;

		// Column headers
		const headers = [
			"Gender Issue and/or GAD Mandate",
			"GAD Result Statement/GAD Objective",
			"Relevant LGU Program/Project/Activity (P/P/A)",
			"GAD Activity",
			"Performance Indicators/Target",
			"GAD Budget",
			"Responsible Office/Unit",
		];

		const headerRow = sheet.getRow(row);
		headers.forEach((h, i) => {
			const cell = headerRow.getCell(i + 1);
			cell.value = h;
			cell.font = { bold: true, size: 10 };
			cell.fill = {
				type: "pattern",
				pattern: "solid",
				fgColor: { argb: "FFD9E1F2" },
			};
			cell.alignment = {
				horizontal: "center",
				vertical: "middle",
				wrapText: true,
			};
			cell.border = {
				top: { style: "thin" },
				left: { style: "thin" },
				bottom: { style: "thin" },
				right: { style: "thin" },
			};
		});
		headerRow.height = 36;
		row++;

		const clientActivities = (reportData.activities || []).filter((a) =>
			(a.focusType || "").toString().toLowerCase().includes("client"),
		);
		const orgActivities = (reportData.activities || []).filter((a) =>
			(a.focusType || "").toString().toLowerCase().includes("organ"),
		);

		const writeActivities = (label: string, list: ActivityData[]) => {
			if (list.length === 0) return;
			sheet.mergeCells(`A${row}:G${row}`);
			sheet.getCell(`A${row}`).value = label;
			sheet.getCell(`A${row}`).font = { bold: true };
			sheet.getCell(`A${row}`).fill = {
				type: "pattern",
				pattern: "solid",
				fgColor: { argb: "FFEFEFEF" },
			};
			row++;

			list.forEach((act) => {
				const r = sheet.getRow(row);
				r.getCell(1).value = act.gadIssueOrMandates ?? act.title ?? "N/A";
				r.getCell(2).value = act.gadResultStatement ?? act.objective ?? "N/A";
				r.getCell(3).value =
					act.relevantLguProgramOrProject ??
					act.relevantAgencies?.map((ra) => ra.agency.name).join(", ") ??
					"N/A";
				r.getCell(4).value =
					act.activity ?? act.description ?? act.title ?? "N/A";
				r.getCell(5).value = act.indicatorTarget ?? "N/A";
				r.getCell(6).value = Number(act.budget ?? 0);
				r.getCell(6).numFmt = "₱#,##0.00";
				r.getCell(7).value =
					act.responsibleOfficeUnits
						?.map((ru) => ru.officeUnit.name)
						.join(", ") ?? "N/A";
				for (let c = 1; c <= 7; c++) {
					const cell = r.getCell(c);
					cell.alignment = { vertical: "top", wrapText: true };
					cell.border = {
						top: { style: "thin" },
						left: { style: "thin" },
						bottom: { style: "thin" },
						right: { style: "thin" },
					};
				}
				r.height = 28;
				row++;
			});
		};

		writeActivities("CLIENT-FOCUSED", clientActivities);
		writeActivities("ORGANIZATION-FOCUSED", orgActivities);

		if ((reportData.activities || []).length === 0) {
			sheet.mergeCells(`A${row}:G${row}`);
			sheet.getCell(`A${row}`).value =
				"No activities found for the selected filters";
			sheet.getCell(`A${row}`).font = {
				italic: true,
				color: { argb: "FF666666" },
			};
			sheet.getCell(`A${row}`).alignment = { horizontal: "center" };
			row++;
		}

		// Column widths
		sheet.columns = [
			{ width: 30 },
			{ width: 30 },
			{ width: 30 },
			{ width: 40 },
			{ width: 30 },
			{ width: 18 },
			{ width: 25 },
		];

		// Response
		res.setHeader(
			"Content-Type",
			"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
		);
		res.setHeader(
			"Content-Disposition",
			`attachment; filename="${filename}.xlsx"`,
		);
		await workbook.xlsx.write(res);
		res.end();
	},

	// PDF generator (kept simple)
	generatePDFFile: async (
		reportData: ReportData,
		res: Response,
		filename: string,
	) => {
		const doc = new PDFDocument({ margin: 50 });
		res.setHeader("Content-Type", "application/pdf");
		res.setHeader(
			"Content-Disposition",
			`attachment; filename="${filename}.pdf"`,
		);
		doc.pipe(res);
		const titles: Record<string, string> = {
			annual_plan: "Annual GAD Plan Report",
			accomplishment: "GAD Accomplishment Report",
			budget_utilization: "Budget Utilization Report",
			quarterly_progress: "Quarterly Progress Report",
			activity_implementation: "Activity Implementation Report",
		};
		doc
			.fontSize(18)
			.text(titles[reportData.reportType] || "GAD Report", { align: "center" });
		doc.moveDown();
		doc
			.fontSize(10)
			.text(`Generated: ${new Date(reportData.generatedAt).toLocaleString()}`, {
				align: "center",
			});
		doc.moveDown(1);
		(reportData.activities || []).forEach((a, i) => {
			doc.fontSize(12).text(`${i + 1}. ${a.activity ?? a.title ?? "Untitled"}`);
			doc
				.fontSize(10)
				.text(`Budget: ₱${Number(a.budget ?? 0).toLocaleString()}`);
			doc.moveDown(0.5);
			if (doc.y > 700) doc.addPage();
		});
		doc.end();
	},

	// Word generator (docx)
	generateWordFile: async (
		reportData: ReportData,
		res: Response,
		filename: string,
	) => {
		const sections: Paragraph[] = [];
		sections.push(
			new Paragraph({
				children: [
					new TextRun({
						text:
							reportData.reportType === "annual_plan"
								? "Annual GAD Plan Report"
								: "GAD Report",
						bold: true,
						size: 32,
					}),
				],
				heading: HeadingLevel.HEADING_1,
				alignment: AlignmentType.CENTER,
			}),
		);
		sections.push(
			new Paragraph({
				children: [
					new TextRun({
						text: `Generated: ${new Date(
							reportData.generatedAt,
						).toLocaleString()}`,
						size: 20,
					}),
				],
				alignment: AlignmentType.CENTER,
			}),
		);
		(reportData.activities || []).forEach((a, i) => {
			sections.push(
				new Paragraph({
					children: [
						new TextRun({
							text: `${i + 1}. ${a.activity ?? a.title ?? "Untitled"}`,
							bold: true,
							size: 24,
						}),
					],
				}),
			);
			sections.push(
				new Paragraph({
					children: [
						new TextRun({
							text: `Budget: ₱${Number(a.budget ?? 0).toLocaleString()}`,
							size: 20,
						}),
					],
				}),
			);
		});
		const doc = new Document({
			sections: [{ properties: {}, children: sections }],
		});
		const buffer = await Packer.toBuffer(doc);
		res.setHeader(
			"Content-Type",
			"application/vnd.openxmlformats-officedocument.wordprocessingml.document",
		);
		res.setHeader(
			"Content-Disposition",
			`attachment; filename="${filename}.docx"`,
		);
		res.send(buffer);
	},
};

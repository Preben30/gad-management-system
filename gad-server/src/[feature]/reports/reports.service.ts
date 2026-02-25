import type { Prisma } from "@prisma/client";
import prisma from "../../config/prisma.js";
import type { GenerateReportInput } from "./reports.schema.js";

export const reportsService = {
	// Generate Annual GAD Plan Report
	generateAnnualPlanReport: async (filters: GenerateReportInput) => {
		const { startDate, endDate, year, gadPlanIds, status } = filters;

		// Build where clause
		const whereClause: Prisma.GadPlanWhereInput = {};

		if (year) {
			whereClause.year = year;
		}

		if (startDate && endDate) {
			whereClause.createdAt = {
				gte: new Date(startDate),
				lte: new Date(endDate),
			};
		}

		if (gadPlanIds && gadPlanIds.length > 0) {
			whereClause.id = { in: gadPlanIds };
		}

		// Use gadPlanStatus for GAD Plan status filtering
		if (filters.gadPlanStatus && filters.gadPlanStatus.length > 0) {
			// biome-ignore lint/suspicious/noExplicitAny: Prisma dynamic type for status enum array
			whereClause.status = { in: filters.gadPlanStatus as any };
		}

		// Fetch GAD plans with all related data
		const gadPlans = await prisma.gadPlan.findMany({
			where: whereClause,
			include: {
				creator: {
					select: {
						firstName: true,
						middleName: true,
						lastName: true,
						suffix: true,
					},
				},
				gadBudgetPlans: filters.includeBudgetDetails,
				gadActivities: filters.includeActivities
					? {
							include: {
								budgetSource: true,
								responsibleOfficeUnits: {
									include: {
										officeUnit: true,
									},
								},
								relevantAgencies: {
									include: {
										agency: true,
									},
								},
							},
						}
					: false,
			},
			orderBy: {
				createdAt: "desc",
			},
		});

		// Calculate summary statistics
		const totalPlans = gadPlans.length;
		const totalBudget = gadPlans.reduce((sum, plan) => {
			if (plan.gadActivities && Array.isArray(plan.gadActivities)) {
				return (
					sum +
					plan.gadActivities.reduce(
						(actSum: number, activity) => actSum + activity.budget,
						0,
					)
				);
			}
			return sum;
		}, 0);

		const totalActivities = gadPlans.reduce(
			(sum, plan) => sum + (plan.gadActivities ? plan.gadActivities.length : 0),
			0,
		);

		// Status breakdown
		const statusBreakdown = gadPlans.reduce(
			(acc: Record<string, number>, plan) => {
				acc[plan.status] = (acc[plan.status] || 0) + 1;
				return acc;
			},
			{} as Record<string, number>,
		);

		// Transform plans data
		const plansData = gadPlans.map((plan) => {
			const createdBy = [
				plan.creator.firstName,
				plan.creator.middleName,
				plan.creator.lastName,
				plan.creator.suffix,
			]
				.filter(Boolean)
				.join(" ");

			const totalPlanBudget = plan.gadActivities
				? plan.gadActivities.reduce(
						(sum: number, activity) => sum + activity.budget,
						0,
					)
				: 0;

			const activityCount = plan.gadActivities ? plan.gadActivities.length : 0;

			return {
				id: plan.id,
				title: plan.title,
				description: plan.description,
				year: plan.year,
				status: plan.status,
				createdBy,
				createdAt: plan.createdAt,
				totalBudget: totalPlanBudget,
				activityCount,
				gadBudgetPlan: Array.isArray(plan.gadBudgetPlans)
					? plan.gadBudgetPlans[0] || null
					: null,
				activities: plan.gadActivities || [],
			};
		}); // Chart data (if requested)
		let chartsData = null;
		if (filters.includeChartsData) {
			// Budget by status
			const budgetByStatus = gadPlans.reduce(
				(acc: Record<string, number>, plan) => {
					const planBudget = plan.gadActivities
						? plan.gadActivities.reduce(
								(sum: number, activity) => sum + activity.budget,
								0,
							)
						: 0;
					acc[plan.status] = (acc[plan.status] || 0) + planBudget;
					return acc;
				},
				{} as Record<string, number>,
			);

			// Activities by focus type
			const activitiesByFocusType: Record<string, number> = {};
			gadPlans.forEach((plan) => {
				if (plan.gadActivities) {
					plan.gadActivities.forEach((activity) => {
						activitiesByFocusType[activity.focusType] =
							(activitiesByFocusType[activity.focusType] || 0) + 1;
					});
				}
			});

			chartsData = {
				budgetByStatus: Object.entries(budgetByStatus).map(([key, value]) => ({
					status: key,
					budget: value,
				})),
				activitiesByFocusType: Object.entries(activitiesByFocusType).map(
					([key, value]) => ({
						focusType: key,
						count: value,
					}),
				),
				statusBreakdown: Object.entries(statusBreakdown).map(
					([key, value]) => ({
						status: key,
						count: value,
					}),
				),
			};
		}

		// Flatten all activities from plans for the Activities sheet
		const allActivities = gadPlans.flatMap(
			(plan) =>
				// biome-ignore lint/suspicious/noExplicitAny: Prisma dynamic type for activity with includes
				plan.gadActivities?.map((activity: any) => ({
					id: activity.id,
					title: activity.activity,
					description: activity.activity,
					gadPlanTitle: plan.title,
					gadIssueOrMandates: activity.gadIssueOrMandates,
					causeOfIssue: null,
					gadResultStatement: activity.objective,
					indicatorTarget: activity.indicatorTarget,
					objective: activity.objective,
					timeline: activity.timeline,
					status: activity.status,
					focusType: activity.focusType,
					budget: activity.budget,
					actualCost: activity.budget,
					budgetSource: activity.budgetSource,
					responsibleOfficeUnits: activity.responsibleOfficeUnits,
					relevantAgencies: activity.relevantAgencies,
					activity: activity.activity,
					actualResult:
						activity.status === "Completed" ? "Achieved" : "Pending",
					variance: null,
					remarks: null,
				})) || [],
		);

		return {
			reportType: "annual_plan",
			generatedAt: new Date(),
			filters: {
				startDate,
				endDate,
				year,
				status,
			},
			summary: {
				totalPlans,
				totalBudget,
				totalActivities,
				statusBreakdown,
			},
			plans: plansData,
			activities: filters.includeActivities ? allActivities : undefined,
			chartsData,
			totalGAA: 1000000000,
			totalGADFund: 50000000,
		};
	}, // Generate Accomplishment Report
	generateAccomplishmentReport: async (filters: GenerateReportInput) => {
		const { startDate, endDate, year, gadPlanIds } = filters;

		// Build where clause for approved/completed plans
		const whereClause: Prisma.GadPlanWhereInput = {
			status: "Approved",
		};

		if (year) {
			whereClause.year = year;
		}

		if (startDate && endDate) {
			whereClause.approvalDate = {
				gte: new Date(startDate),
				lte: new Date(endDate),
			};
		}

		if (gadPlanIds && gadPlanIds.length > 0) {
			whereClause.id = { in: gadPlanIds };
		}

		// Fetch approved GAD plans
		const gadPlans = await prisma.gadPlan.findMany({
			where: whereClause,
			include: {
				creator: {
					select: {
						firstName: true,
						middleName: true,
						lastName: true,
						suffix: true,
					},
				},
				approver: {
					select: {
						firstName: true,
						middleName: true,
						lastName: true,
						suffix: true,
					},
				},
				gadActivities: filters.includeActivities
					? {
							include: {
								budgetSource: true,
								responsibleOfficeUnits: {
									include: {
										officeUnit: true,
									},
								},
								relevantAgencies: {
									include: {
										agency: true,
									},
								},
							},
						}
					: false,
			},
			orderBy: {
				approvalDate: "desc",
			},
		});

		// Calculate accomplishment statistics
		const totalApprovedPlans = gadPlans.length;
		const totalBudgetAllocated = gadPlans.reduce((sum, plan) => {
			if (plan.gadActivities && Array.isArray(plan.gadActivities)) {
				return (
					sum +
					plan.gadActivities.reduce(
						(actSum: number, activity) => actSum + activity.budget,
						0,
					)
				);
			}
			return sum;
		}, 0);

		const totalActivitiesCompleted = gadPlans.reduce((sum, plan) => {
			if (plan.gadActivities && Array.isArray(plan.gadActivities)) {
				return (
					sum +
					plan.gadActivities.filter((a) => a.status === "Completed").length
				);
			}
			return sum;
		}, 0);

		const totalActivities = gadPlans.reduce(
			(sum, plan) => sum + (plan.gadActivities ? plan.gadActivities.length : 0),
			0,
		);

		// Activity status breakdown
		const activityStatusBreakdown: Record<string, number> = {};
		gadPlans.forEach((plan) => {
			if (plan.gadActivities) {
				plan.gadActivities.forEach((activity) => {
					activityStatusBreakdown[activity.status] =
						(activityStatusBreakdown[activity.status] || 0) + 1;
				});
			}
		});

		// Transform accomplishment data
		const accomplishments = gadPlans.map((plan) => {
			const createdBy = [
				plan.creator.firstName,
				plan.creator.middleName,
				plan.creator.lastName,
				plan.creator.suffix,
			]
				.filter(Boolean)
				.join(" ");

			const approvedBy = plan.approver
				? [
						plan.approver.firstName,
						plan.approver.middleName,
						plan.approver.lastName,
						plan.approver.suffix,
					]
						.filter(Boolean)
						.join(" ")
				: null;

			const totalPlanBudget = plan.gadActivities
				? plan.gadActivities.reduce(
						(sum: number, activity) => sum + activity.budget,
						0,
					)
				: 0;

			const completedActivities = plan.gadActivities
				? plan.gadActivities.filter((a) => a.status === "Completed").length
				: 0;

			const activityCount = plan.gadActivities ? plan.gadActivities.length : 0;

			const completionRate =
				activityCount > 0
					? ((completedActivities / activityCount) * 100).toFixed(2)
					: 0;

			return {
				id: plan.id,
				title: plan.title,
				description: plan.description,
				year: plan.year,
				createdBy,
				approvedBy,
				approvalDate: plan.approvalDate,
				totalBudget: totalPlanBudget,
				activityCount,
				completedActivities,
				completionRate: Number.parseFloat(completionRate as string),
				activities: plan.gadActivities || [],
			};
		});

		// Chart data
		let chartsData = null;
		if (filters.includeChartsData) {
			// Completion rate over time
			const completionByMonth: Record<string, number> = {};
			gadPlans.forEach((plan) => {
				if (plan.approvalDate) {
					const month = new Date(plan.approvalDate).toLocaleString("default", {
						month: "short",
					});
					completionByMonth[month] = (completionByMonth[month] || 0) + 1;
				}
			});

			chartsData = {
				activityStatusBreakdown: Object.entries(activityStatusBreakdown).map(
					([key, value]) => ({
						status: key,
						count: value,
					}),
				),
				completionByMonth: Object.entries(completionByMonth).map(
					([key, value]) => ({
						month: key,
						count: value,
					}),
				),
				overallCompletionRate:
					totalActivities > 0
						? ((totalActivitiesCompleted / totalActivities) * 100).toFixed(2)
						: 0,
			};
		}

		// Flatten all activities from plans for the Activities sheet
		const allActivities = gadPlans.flatMap(
			(plan) =>
				// biome-ignore lint/suspicious/noExplicitAny: Prisma dynamic type for activity with includes
				plan.gadActivities?.map((activity: any) => ({
					id: activity.id,
					title: activity.activity,
					description: activity.activity,
					gadPlanTitle: plan.title,
					gadIssueOrMandates: activity.gadIssueOrMandates,
					causeOfIssue: null,
					gadResultStatement: activity.objective,
					indicatorTarget: activity.indicatorTarget,
					objective: activity.objective,
					timeline: activity.timeline,
					status: activity.status,
					focusType: activity.focusType,
					budget: activity.budget,
					actualCost: activity.budget,
					budgetSource: activity.budgetSource,
					responsibleOfficeUnits: activity.responsibleOfficeUnits,
					relevantAgencies: activity.relevantAgencies,
					activity: activity.activity,
					actualResult:
						activity.status === "Completed" ? "Achieved" : "Pending",
					variance: null,
					remarks: null,
				})) || [],
		);

		return {
			reportType: "accomplishment",
			generatedAt: new Date(),
			filters: {
				startDate,
				endDate,
				year,
			},
			summary: {
				totalApprovedPlans,
				totalBudgetAllocated,
				totalActivities,
				totalActivitiesCompleted,
				overallCompletionRate:
					totalActivities > 0
						? ((totalActivitiesCompleted / totalActivities) * 100).toFixed(2)
						: 0,
				activityStatusBreakdown,
			},
			accomplishments,
			activities: filters.includeActivities ? allActivities : undefined,
			chartsData,
			totalGAA: 1000000000,
			totalGADFund: 50000000,
		};
	},

	// Generate Budget Utilization Report
	generateBudgetUtilizationReport: async (filters: GenerateReportInput) => {
		const { startDate, endDate, year, gadPlanIds, status } = filters;

		// Build where clause
		const whereClause: Prisma.GadPlanWhereInput = {};

		if (year) {
			whereClause.year = year;
		}

		if (startDate && endDate) {
			whereClause.createdAt = {
				gte: new Date(startDate),
				lte: new Date(endDate),
			};
		}

		if (gadPlanIds && gadPlanIds.length > 0) {
			whereClause.id = { in: gadPlanIds };
		}

		// Use gadPlanStatus for GAD Plan status filtering
		if (filters.gadPlanStatus && filters.gadPlanStatus.length > 0) {
			// biome-ignore lint/suspicious/noExplicitAny: Prisma dynamic type for status enum array
			whereClause.status = { in: filters.gadPlanStatus as any };
		}

		// Fetch GAD plans with budget data
		const gadPlans = await prisma.gadPlan.findMany({
			where: whereClause,
			include: {
				gadBudgetPlans: true,
				gadActivities: {
					include: {
						budgetSource: true,
					},
				},
			},
		});

		// Calculate summary
		const totalBudgetAllocated = gadPlans.reduce(
			(sum, plan) =>
				sum +
				(plan.gadActivities?.reduce(
					(actSum, activity) => actSum + activity.budget,
					0,
				) || 0),
			0,
		);

		// Assuming utilized = budget for completed activities (placeholder logic)
		const totalBudgetUtilized = gadPlans.reduce(
			(sum, plan) =>
				sum +
				(plan.gadActivities
					?.filter((a) => a.status === "Completed")
					.reduce((actSum, activity) => actSum + activity.budget, 0) || 0),
			0,
		);

		const utilizationRate =
			totalBudgetAllocated > 0
				? ((totalBudgetUtilized / totalBudgetAllocated) * 100).toFixed(2)
				: "0.00";

		// Budget by status
		const budgetByStatus = gadPlans.reduce(
			(acc: Record<string, number>, plan) => {
				const budget =
					plan.gadActivities?.reduce(
						(sum, activity) => sum + activity.budget,
						0,
					) || 0;
				acc[plan.status] = (acc[plan.status] || 0) + budget;
				return acc;
			},
			{},
		);

		return {
			reportType: "budget_utilization",
			generatedAt: new Date(),
			filters: { startDate, endDate, year, status },
			summary: {
				totalBudgetAllocated,
				totalBudgetUtilized,
				utilizationRate,
				totalPlans: gadPlans.length,
				totalActivities: gadPlans.reduce(
					(sum, plan) => sum + (plan.gadActivities?.length || 0),
					0,
				),
				budgetByStatus,
			},
			budgetBreakdown: gadPlans.map((plan) => ({
				id: plan.id,
				title: plan.title,
				year: plan.year,
				status: plan.status,
				totalBudget:
					plan.gadActivities?.reduce(
						(sum, activity) => sum + activity.budget,
						0,
					) || 0,
				budgetUtilized:
					plan.gadActivities
						?.filter((a) => a.status === "Completed")
						.reduce((sum, activity) => sum + activity.budget, 0) || 0,
				activityCount: plan.gadActivities?.length || 0,
			})),
			activities: filters.includeActivities
				? gadPlans.flatMap(
						(plan) =>
							// biome-ignore lint/suspicious/noExplicitAny: Prisma dynamic type for activity with includes
							plan.gadActivities?.map((activity: any) => ({
								id: activity.id,
								title: activity.activity,
								description: activity.activity,
								gadPlanTitle: plan.title,
								gadIssueOrMandates: activity.gadIssueOrMandates,
								causeOfIssue: null,
								gadResultStatement: activity.objective,
								indicatorTarget: activity.indicatorTarget,
								objective: activity.objective,
								timeline: activity.timeline,
								status: activity.status,
								focusType: activity.focusType,
								budget: activity.budget,
								actualCost: activity.budget,
								budgetSource: activity.budgetSource,
								responsibleOfficeUnits: activity.responsibleOfficeUnits,
								relevantAgencies: activity.relevantAgencies,
								activity: activity.activity,
								actualResult:
									activity.status === "Completed" ? "Achieved" : "Pending",
								variance: null,
								remarks: null,
							})) || [],
					)
				: undefined,
			totalGAA: 1000000000,
			totalGADFund: 50000000,
		};
	}, // Generate Quarterly Progress Report
	generateQuarterlyProgressReport: async (filters: GenerateReportInput) => {
		const { year, quarter, gadPlanIds, status } = filters;

		if (!quarter) {
			throw new Error("Quarter is required for quarterly progress report");
		}

		// Calculate quarter date range
		const quarterStartMonth = (quarter - 1) * 3 + 1;
		const quarterEndMonth = quarter * 3;
		const startDate = new Date(
			year || new Date().getFullYear(),
			quarterStartMonth - 1,
			1,
		);
		const endDate = new Date(
			year || new Date().getFullYear(),
			quarterEndMonth,
			0,
		);

		// Build where clause
		const whereClause: Prisma.GadPlanWhereInput = {
			year: year || new Date().getFullYear(),
		};

		if (gadPlanIds && gadPlanIds.length > 0) {
			whereClause.id = { in: gadPlanIds };
		}

		// Use gadPlanStatus for GAD Plan status filtering
		if (filters.gadPlanStatus && filters.gadPlanStatus.length > 0) {
			// biome-ignore lint/suspicious/noExplicitAny: Prisma dynamic type for status enum array
			whereClause.status = { in: filters.gadPlanStatus as any };
		}

		// Fetch GAD plans with activities
		const gadPlans = await prisma.gadPlan.findMany({
			where: whereClause,
			include: {
				gadActivities: true,
			},
		});

		// Calculate summary
		const totalActivities = gadPlans.reduce(
			(sum, plan) => sum + (plan.gadActivities?.length || 0),
			0,
		);
		const completedActivities = gadPlans.reduce(
			(sum, plan) =>
				sum +
				(plan.gadActivities?.filter((a) => a.status === "Completed").length ||
					0),
			0,
		);
		const quarterlyCompletionRate =
			totalActivities > 0
				? ((completedActivities / totalActivities) * 100).toFixed(2)
				: "0.00";

		return {
			reportType: "quarterly_progress",
			generatedAt: new Date(),
			filters: {
				year: year || new Date().getFullYear(),
				quarter,
				quarterName: `Q${quarter}`,
				startDate: startDate.toISOString(),
				endDate: endDate.toISOString(),
				status,
			},
			summary: {
				totalPlans: gadPlans.length,
				totalActivities,
				completedActivities,
				pendingActivities: gadPlans.reduce(
					(sum, plan) =>
						sum +
						(plan.gadActivities?.filter((a) => a.status === "Pending").length ||
							0),
					0,
				),
				quarterlyCompletionRate,
			},
			plans: gadPlans.map((plan) => ({
				id: plan.id,
				title: plan.title,
				status: plan.status,
				activitiesInQuarter: plan.gadActivities?.length || 0,
				completedInQuarter:
					plan.gadActivities?.filter((a) => a.status === "Completed").length ||
					0,
			})),
			activities: filters.includeActivities
				? gadPlans.flatMap(
						(plan) =>
							// biome-ignore lint/suspicious/noExplicitAny: Prisma dynamic type for activity with includes
							plan.gadActivities?.map((activity: any) => ({
								id: activity.id,
								title: activity.activity,
								description: activity.activity,
								gadPlanTitle: plan.title,
								gadIssueOrMandates: activity.gadIssueOrMandates,
								causeOfIssue: null,
								gadResultStatement: activity.objective,
								indicatorTarget: activity.indicatorTarget,
								objective: activity.objective,
								timeline: activity.timeline,
								status: activity.status,
								focusType: activity.focusType,
								budget: activity.budget,
								actualCost: activity.budget,
								budgetSource: activity.budgetSource,
								responsibleOfficeUnits: activity.responsibleOfficeUnits,
								relevantAgencies: activity.relevantAgencies,
								activity: activity.activity,
								actualResult:
									activity.status === "Completed" ? "Achieved" : "Pending",
								variance: null,
								remarks: null,
							})) || [],
					)
				: undefined,
			totalGAA: 1000000000,
			totalGADFund: 50000000,
		};
	},

	// Generate Activity Implementation Report
	generateActivityImplementationReport: async (
		filters: GenerateReportInput,
	) => {
		const {
			startDate,
			endDate,
			year,
			gadPlanIds,
			activityIds,
			focusType,
			status,
		} = filters;

		// Build activity where clause
		const whereClause: Prisma.GadActivityWhereInput = {};

		if (gadPlanIds && gadPlanIds.length > 0) {
			whereClause.gadPlanId = { in: gadPlanIds };
		}

		if (activityIds && activityIds.length > 0) {
			whereClause.id = { in: activityIds };
		}

		if (focusType && focusType.length > 0) {
			// Convert strings to proper FocusType enum values
			whereClause.OR = focusType.map((type) => ({
				focusType: (type === "Client_Focused"
					? "Client-Focused"
					: "Organization-Focused") as
					| "Client-Focused"
					| "Organization-Focused",
			}));
		}

		if (status && status.length > 0) {
			// Filter by activity status
			// biome-ignore lint/suspicious/noExplicitAny: Prisma dynamic type for status enum array
			whereClause.status = { in: status as any };
		}

		if (year) {
			whereClause.gadPlan = {
				year,
			};
		}

		// Fetch activities
		const activities = await prisma.gadActivity.findMany({
			where: whereClause,
			include: {
				gadPlan: {
					select: {
						title: true,
					},
				},
				budgetSource: true,
				responsibleOfficeUnits: {
					include: {
						officeUnit: true,
					},
				},
				relevantAgencies: {
					include: {
						agency: true,
					},
				},
			},
		});

		// Calculate summary
		const totalActivities = activities.length;
		const completedActivities = activities.filter(
			(a) => a.status === "Completed",
		).length;
		const totalBudget = activities.reduce(
			(sum, activity) => sum + activity.budget,
			0,
		);
		const budgetUtilized = activities
			.filter((a) => a.status === "Completed")
			.reduce((sum, activity) => sum + activity.budget, 0);

		const implementationRate =
			totalActivities > 0
				? ((completedActivities / totalActivities) * 100).toFixed(2)
				: "0.00";

		// Status breakdown
		const statusBreakdown = activities.reduce(
			(acc: Record<string, number>, activity) => {
				acc[activity.status] = (acc[activity.status] || 0) + 1;
				return acc;
			},
			{},
		);

		// Budget breakdown by focus type
		const budgetBreakdown = activities.reduce(
			(acc: Array<{ name: string; budget: number }>, activity) => {
				const existing = acc.find((item) => item.name === activity.focusType);
				if (existing) {
					existing.budget += activity.budget;
				} else {
					acc.push({ name: activity.focusType, budget: activity.budget });
				}
				return acc;
			},
			[],
		);

		// Calculate total budget (you can customize this based on your GAA calculation logic)
		const totalGAA = 1000000000; // Example: 1 Billion - adjust based on your actual GAA
		const totalGADFund = totalGAA * 0.05; // 5% of GAA

		return {
			reportType: "activity_implementation",
			generatedAt: new Date(),
			filters: { startDate, endDate, year, focusType, status },
			summary: {
				totalActivities,
				completedActivities,
				pendingActivities: activities.filter((a) => a.status === "Pending")
					.length,
				rejectedActivities: activities.filter((a) => a.status === "Rejected")
					.length,
				canceledActivities: activities.filter((a) => a.status === "Canceled")
					.length,
				totalBudget,
				budgetUtilized,
				implementationRate,
			},
			activities: activities.map((activity) => ({
				id: activity.id,
				title: activity.activity,
				description: activity.activity,
				gadPlanTitle: activity.gadPlan.title,
				gadIssueOrMandates: activity.gadIssueOrMandates,
				causeOfIssue: null, // Field doesn't exist in schema
				gadResultStatement: activity.objective, // Use objective as result statement
				indicatorTarget: activity.indicatorTarget,
				objective: activity.objective,
				timeline: activity.timeline,
				status: activity.status,
				focusType: activity.focusType,
				budget: activity.budget,
				actualCost: activity.budget, // You can track actual cost separately
				budgetSource: activity.budgetSource,
				responsibleOfficeUnits: activity.responsibleOfficeUnits,
				relevantAgencies: activity.relevantAgencies,
				activity: activity.activity,
				actualResult: activity.status === "Completed" ? "Achieved" : "Pending",
				variance: "",
				remarks: "",
			})),
			chartsData: {
				statusBreakdown,
				budgetBreakdown,
				implementationProgress: [
					{
						period: `Year ${year || new Date().getFullYear()}`,
						completed: completedActivities,
						total: totalActivities,
					},
				],
			},
			totalGAA,
			totalGADFund,
		};
	},

	// Generate report based on type
	generateReport: async (input: GenerateReportInput) => {
		switch (input.reportType) {
			case "annual_plan":
				return reportsService.generateAnnualPlanReport(input);
			case "accomplishment":
				return reportsService.generateAccomplishmentReport(input);
			case "budget_utilization":
				return reportsService.generateBudgetUtilizationReport(input);
			case "quarterly_progress":
				return reportsService.generateQuarterlyProgressReport(input);
			case "activity_implementation":
				return reportsService.generateActivityImplementationReport(input);
			default:
				throw new Error(`Report type ${input.reportType} not implemented yet`);
		}
	},
};

import prisma from "../../config/prisma.js";

export const dashboardService = {
	getKPIs: async () => {
		// Get total budget allocated
		const budget = await prisma.budget.findFirst({
			where: { id: 1 },
			select: { totalAmount: true },
		});
		const totalBudgetAllocated = budget?.totalAmount ?? 0;

		// Get total active GAD plans (Draft, ForApproval, Approved statuses)
		const totalActiveGadPlans = await prisma.gadPlan.count({
			where: {
				status: {
					in: ["Draft", "ForApproval", "Approved"],
				},
			},
		});

		// Get total number of agencies (stakeholders)
		const totalAgencies = await prisma.agency.count({
			where: {
				status: "Active",
			},
		});

		// Get total completed GAD plans (Approved status)
		const totalCompletedGadPlans = await prisma.gadPlan.count({
			where: {
				status: "Approved",
			},
		});

		return {
			totalBudgetAllocated,
			totalActiveGadPlans,
			totalAgencies,
			totalCompletedGadPlans,
		};
	},

	getRecentActivities: async (limit = 20) => {
		// Get recent GAD plans with their creators
		const recentGadPlans = await prisma.gadPlan.findMany({
			take: limit,
			orderBy: {
				createdAt: "desc",
			},
			select: {
				id: true,
				title: true,
				status: true,
				createdAt: true,
				updatedAt: true,
				creator: {
					select: {
						firstName: true,
						middleName: true,
						lastName: true,
						suffix: true,
					},
				},
			},
		});

		// Get recent budget updates
		const recentBudgetUpdates = await prisma.budget.findMany({
			take: 5,
			orderBy: {
				updatedAt: "desc",
			},
			select: {
				id: true,
				totalAmount: true,
				updatedAt: true,
			},
		});

		// Transform GAD plans into activity format
		const gadPlanActivities = recentGadPlans.map((plan) => {
			const fullName = [
				plan.creator.firstName,
				plan.creator.middleName,
				plan.creator.lastName,
				plan.creator.suffix,
			]
				.filter(Boolean)
				.join(" ");

			let action = "";
			const isNewlyCreated =
				new Date(plan.createdAt).getTime() ===
				new Date(plan.updatedAt).getTime();

			if (isNewlyCreated) {
				action = `Created new GAD plan "${plan.title}"`;
			} else if (plan.status === "ForApproval") {
				action = `Submitted GAD plan "${plan.title}" for approval`;
			} else if (plan.status === "Approved") {
				action = `GAD plan "${plan.title}" was approved`;
			} else {
				action = `Updated GAD plan "${plan.title}"`;
			}

			return {
				fullName,
				action,
				createdAt: plan.createdAt,
			};
		});

		// Transform budget updates into activity format
		const budgetActivities = recentBudgetUpdates.map((budget) => ({
			fullName: "System Admin",
			action: `Budget revised to ₱${budget.totalAmount.toLocaleString()}`,
			createdAt: budget.updatedAt,
		}));

		// Combine and sort all activities by createdAt
		const allActivities = [...gadPlanActivities, ...budgetActivities].sort(
			(a, b) =>
				new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
		);

		// Return only the requested limit
		return allActivities.slice(0, limit);
	},

	getBudgetOverview: async (
		year?: number,
		month?: number,
		quarter?: number,
	) => {
		// Use current year if not provided
		const targetYear = year ?? new Date().getFullYear();

		// Build date filter based on parameters
		let dateFilter: {
			gte: Date;
			lt: Date;
		};

		if (quarter !== undefined && quarter >= 1 && quarter <= 4) {
			// Filter by quarter
			const quarterStartMonth = (quarter - 1) * 3 + 1; // Q1=1, Q2=4, Q3=7, Q4=10
			const quarterEndMonth = quarterStartMonth + 3;
			const nextYear = quarterEndMonth > 12 ? targetYear + 1 : targetYear;
			const adjustedEndMonth = quarterEndMonth > 12 ? 1 : quarterEndMonth;

			dateFilter = {
				gte: new Date(
					`${targetYear}-${quarterStartMonth.toString().padStart(2, "0")}-01`,
				),
				lt: new Date(
					`${nextYear}-${adjustedEndMonth.toString().padStart(2, "0")}-01`,
				),
			};
		} else if (month !== undefined && month >= 1 && month <= 12) {
			// Filter for specific month
			const nextMonth = month === 12 ? 1 : month + 1;
			const nextYear = month === 12 ? targetYear + 1 : targetYear;

			dateFilter = {
				gte: new Date(`${targetYear}-${month.toString().padStart(2, "0")}-01`),
				lt: new Date(`${nextYear}-${nextMonth.toString().padStart(2, "0")}-01`),
			};
		} else {
			// Filter for entire year
			dateFilter = {
				gte: new Date(`${targetYear}-01-01`),
				lt: new Date(`${targetYear + 1}-01-01`),
			};
		}

		// Get all GAD activities for the specified date range
		const activities = await prisma.gadActivity.findMany({
			where: {
				createdAt: dateFilter,
			},
			select: {
				budget: true,
				createdAt: true,
			},
		});

		// Initialize months array with zero budgets
		const monthNames = [
			"Jan",
			"Feb",
			"Mar",
			"Apr",
			"May",
			"Jun",
			"Jul",
			"Aug",
			"Sep",
			"Oct",
			"Nov",
			"Dec",
		];

		const monthlyData = monthNames.map((name, index) => ({
			name,
			total: 0,
			month: index + 1,
			quarter: Math.floor(index / 3) + 1,
		}));

		// Sum up budgets by month
		for (const activity of activities) {
			const activityMonth = new Date(activity.createdAt).getMonth(); // 0-11
			monthlyData[activityMonth].total += activity.budget;
		}

		// If specific month is requested, return only that month's data
		if (month !== undefined && month >= 1 && month <= 12) {
			return [monthlyData[month - 1]];
		}

		// If quarter is requested, return only that quarter's months
		if (quarter !== undefined && quarter >= 1 && quarter <= 4) {
			const startIndex = (quarter - 1) * 3;
			return monthlyData.slice(startIndex, startIndex + 3);
		}

		// Return all months for the year
		return monthlyData;
	},
};

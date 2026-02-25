import prisma from "../../config/prisma.js";
import { generateAIResponse } from "../../util/ai.util.js";

export const analyticsService = {
	/**
	 * Get dashboard overview statistics
	 */
	getDashboardOverview: async () => {
		const [
			activeSurveys,
			pendingRecommendations,
			highPriorityActions,
			completedResponses,
		] = await Promise.all([
			// Active surveys collecting responses
			prisma.survey.count({
				where: { status: "Active" },
			}),

			// Count of AI-generated activities that need review (as recommendations)
			prisma.gadActivity.count({
				where: {
					aiGenerated: true,
					status: "Pending",
				},
			}),

			// High priority: Activities with low completion rate or budget issues
			prisma.gadActivity.count({
				where: {
					OR: [{ status: "Rejected" }, { status: "Canceled" }],
				},
			}),

			// Surveys with completed responses
			prisma.surveyResponse.count({
				where: { isComplete: true },
			}),
		]);

		// Calculate potential savings (placeholder - you can customize)
		const totalBudget = await prisma.gadActivity.aggregate({
			_sum: { budget: true },
		});

		const completedBudget = await prisma.gadActivity.aggregate({
			_sum: { budget: true },
			where: { status: "Completed" },
		});

		const potentialSavings = totalBudget._sum.budget
			? (totalBudget._sum.budget - (completedBudget._sum.budget || 0)) * 0.15
			: 0;

		return {
			newActions: pendingRecommendations,
			highPriority: highPriorityActions,
			costSavings: Math.round(potentialSavings),
			activeSurveys: activeSurveys,
			collectingResponses: completedResponses,
		};
	},

	/**
	 * Analyze Training Needs Assessment survey results
	 */
	analyzeTrainingNeeds: async () => {
		// Get all completed Training Needs Assessment surveys
		const surveys = await prisma.survey.findMany({
			where: {
				surveyType: "TrainingNeedsAssessment",
				status: { in: ["Active", "Closed"] },
			},
			include: {
				responses: {
					where: { isComplete: true },
					include: {
						answers: {
							include: {
								question: true,
							},
						},
					},
				},
			},
		});

		if (surveys.length === 0) {
			return {
				summary: "No training needs assessment data available",
				insights: [],
				recommendations: [],
			};
		}

		// Aggregate answers by question category
		const categoryData: Record<
			string,
			{ question: string; answers: string[] }[]
		> = {};

		for (const survey of surveys) {
			for (const response of survey.responses) {
				for (const answer of response.answers) {
					const category = answer.question.category;
					if (!categoryData[category]) {
						categoryData[category] = [];
					}

					const existing = categoryData[category].find(
						(q) => q.question === answer.question.questionText,
					);
					if (existing) {
						existing.answers.push(answer.answerText);
					} else {
						categoryData[category].push({
							question: answer.question.questionText,
							answers: [answer.answerText],
						});
					}
				}
			}
		}

		// Use AI to analyze the data
		const prompt = `
You are a Gender and Development (GAD) expert analyzing training needs assessment data.

Survey Data by Category:
${JSON.stringify(categoryData, null, 2)}

Total Responses: ${surveys.reduce((acc, s) => acc + s.responses.length, 0)}

Please provide:
1. Key insights about training gaps and needs
2. Priority training topics based on the data
3. Specific, actionable recommendations for GAD training programs
4. Identify which departments or groups need the most support

Format your response as JSON with this structure:
{
  "summary": "Brief overall summary",
  "insights": [
    {
      "category": "Training category",
      "finding": "What the data shows",
      "priority": "High/Medium/Low"
    }
  ],
  "recommendations": [
    {
      "title": "Recommendation title",
      "description": "Detailed recommendation",
      "expectedImpact": "Expected outcome",
      "priority": "High/Medium/Low",
      "estimatedCost": "Cost estimate or range"
    }
  ],
  "targetGroups": ["List of departments/groups needing training"]
}
`;

		try {
			const analysis = await generateAIResponse(prompt);

			return {
				dataSource: "Training Needs Assessment Surveys",
				responseCount: surveys.reduce((acc, s) => acc + s.responses.length, 0),
				surveyCount: surveys.length,
				...analysis,
			};
		} catch (error) {
			console.error("AI analysis error:", error);
			return {
				summary: "Analysis completed with basic statistics",
				insights: [
					{
						category: "Training",
						finding: `Analyzed ${surveys.length} surveys with ${surveys.reduce(
							(acc, s) => acc + s.responses.length,
							0,
						)} responses`,
						priority: "Medium",
					},
				],
				recommendations: [],
			};
		}
	},

	/**
	 * Analyze Program Evaluation survey results
	 */
	analyzeProgramEvaluation: async () => {
		const surveys = await prisma.survey.findMany({
			where: {
				surveyType: "ProgramEvaluation",
				status: { in: ["Active", "Closed"] },
			},
			include: {
				responses: {
					where: { isComplete: true },
					include: {
						answers: {
							include: {
								question: true,
							},
						},
					},
				},
			},
		});

		if (surveys.length === 0) {
			return {
				summary: "No program evaluation data available",
				insights: [],
				recommendations: [],
			};
		}

		// Aggregate rating and satisfaction data
		const ratings: number[] = [];
		const satisfactionAnswers: string[] = [];
		const impactAnswers: string[] = [];

		for (const survey of surveys) {
			for (const response of survey.responses) {
				for (const answer of response.answers) {
					if (answer.question.questionType === "Rating") {
						const rating = Number.parseInt(answer.answerText, 10);
						if (!Number.isNaN(rating)) {
							ratings.push(rating);
						}
					} else if (answer.question.category === "Satisfaction") {
						satisfactionAnswers.push(answer.answerText);
					} else if (answer.question.category === "Impact") {
						impactAnswers.push(answer.answerText);
					}
				}
			}
		}

		const avgRating =
			ratings.length > 0
				? ratings.reduce((a, b) => a + b, 0) / ratings.length
				: 0;

		const prompt = `
You are a GAD program evaluation expert analyzing program effectiveness data.

Program Evaluation Metrics:
- Total Responses: ${surveys.reduce((acc, s) => acc + s.responses.length, 0)}
- Average Rating: ${avgRating.toFixed(2)} out of 5
- Satisfaction Responses: ${satisfactionAnswers.length}
- Impact Responses: ${impactAnswers.length}

Sample Satisfaction Feedback:
${satisfactionAnswers.slice(0, 10).join("\n")}

Sample Impact Feedback:
${impactAnswers.slice(0, 10).join("\n")}

Provide analysis in JSON format:
{
  "summary": "Overall program effectiveness summary",
  "insights": [
    {
      "metric": "Metric name",
      "finding": "What the data shows",
      "trend": "Positive/Negative/Neutral"
    }
  ],
  "recommendations": [
    {
      "title": "Recommendation title",
      "description": "How to improve the program",
      "expectedImpact": "Expected outcome",
      "priority": "High/Medium/Low"
    }
  ],
  "strengths": ["List of program strengths"],
  "weaknesses": ["List of areas for improvement"]
}
`;

		try {
			const analysis = await generateAIResponse(prompt);

			return {
				dataSource: "Program Evaluation Surveys",
				responseCount: surveys.reduce((acc, s) => acc + s.responses.length, 0),
				averageRating: avgRating.toFixed(2),
				...analysis,
			};
		} catch (error) {
			console.error("AI analysis error:", error);
			return {
				summary: `Program evaluation based on ${surveys.length} surveys`,
				insights: [],
				recommendations: [],
			};
		}
	},

	/**
	 * Analyze Resource Allocation and Budget Optimization
	 */
	analyzeResourceAllocation: async () => {
		const [, activities, budgetSources, psAttributions] = await Promise.all([
			prisma.gadPlan.findMany({
				where: { status: "Approved" },
				include: {
					gadBudgetPlans: true,
					gadActivities: true,
				},
			}),

			prisma.gadActivity.findMany({
				include: {
					budgetSource: true,
					psAttributions: true,
				},
			}),

			prisma.budgetSource.findMany({
				include: {
					gadActivities: true,
				},
			}),

			prisma.psAttribution.findMany(),
		]);

		// Calculate budget utilization
		const totalBudget = activities.reduce((sum, act) => sum + act.budget, 0);
		const completedBudget = activities
			.filter((act) => act.status === "Completed")
			.reduce((sum, act) => sum + act.budget, 0);
		const pendingBudget = activities
			.filter((act) => act.status === "Pending")
			.reduce((sum, act) => sum + act.budget, 0);
		const unutilizedBudget = activities
			.filter((act) => act.status === "Canceled" || act.status === "Rejected")
			.reduce((sum, act) => sum + act.budget, 0);

		// PS Attribution costs
		const totalPsCost = psAttributions.reduce(
			(sum, ps) => sum + ps.monthlyCost,
			0,
		);

		// Budget by source
		const budgetBySource = budgetSources.map((source) => ({
			source: source.name,
			allocated: source.gadActivities.reduce((sum, act) => sum + act.budget, 0),
			utilized: source.gadActivities
				.filter((act) => act.status === "Completed")
				.reduce((sum, act) => sum + act.budget, 0),
		}));

		const prompt = `
You are a GAD budget and resource allocation expert. Analyze this data:

Budget Overview:
- Total Allocated Budget: ₱${totalBudget.toLocaleString()}
- Completed Activities Budget: ₱${completedBudget.toLocaleString()} (${(
			(completedBudget / totalBudget) * 100
		).toFixed(1)}%)
- Pending Activities Budget: ₱${pendingBudget.toLocaleString()} (${(
			(pendingBudget / totalBudget) * 100
		).toFixed(1)}%)
- Unutilized Budget: ₱${unutilizedBudget.toLocaleString()} (${(
			(unutilizedBudget / totalBudget) * 100
		).toFixed(1)}%)
- Personnel Services Cost: ₱${totalPsCost.toLocaleString()}/month

Budget by Source:
${budgetBySource
	.map(
		(bs) =>
			`- ${
				bs.source
			}: ₱${bs.allocated.toLocaleString()} allocated, ₱${bs.utilized.toLocaleString()} utilized (${(
				(bs.utilized / bs.allocated) * 100
			).toFixed(1)}%)`,
	)
	.join("\n")}

Activity Statistics:
- Total Activities: ${activities.length}
- Completed: ${activities.filter((a) => a.status === "Completed").length}
- Pending: ${activities.filter((a) => a.status === "Pending").length}
- Canceled/Rejected: ${
			activities.filter(
				(a) => a.status === "Canceled" || a.status === "Rejected",
			).length
		}

Provide optimization recommendations in JSON:
{
  "summary": "Overall budget health summary",
  "insights": [
    {
      "area": "Budget area",
      "finding": "Key finding",
      "impact": "High/Medium/Low"
    }
  ],
  "recommendations": [
    {
      "title": "Recommendation title",
      "description": "Optimization strategy",
      "potentialSavings": "Estimated savings",
      "priority": "High/Medium/Low",
      "implementation": "How to implement"
    }
  ],
  "optimizationOpportunities": [
    "List of specific optimization opportunities"
  ]
}
`;

		try {
			const analysis = await generateAIResponse(prompt);

			return {
				dataSource: "Budget and Resource Allocation Data",
				totalBudget,
				completedBudget,
				pendingBudget,
				unutilizedBudget,
				utilizationRate: ((completedBudget / totalBudget) * 100).toFixed(1),
				totalPsCost,
				budgetBySource,
				...analysis,
			};
		} catch (error) {
			console.error("AI analysis error:", error);
			return {
				summary: "Resource allocation analysis completed",
				insights: [],
				recommendations: [],
			};
		}
	},

	/**
	 * Get all recent AI-generated recommendations
	 */
	getRecentRecommendations: async () => {
		// Get AI-generated activities as recommendations
		const aiActivities = await prisma.gadActivity.findMany({
			where: { aiGenerated: true },
			include: {
				gadPlan: {
					select: {
						title: true,
						year: true,
					},
				},
				budgetSource: {
					select: {
						name: true,
					},
				},
			},
			orderBy: { createdAt: "desc" },
			take: 10,
		});

		return aiActivities.map((activity) => ({
			id: activity.id,
			title: activity.activity,
			description: activity.objective || "",
			type: "activity_recommendation",
			priority:
				activity.budget > 500000
					? "High"
					: activity.budget > 100000
						? "Medium"
						: "Low",
			status: activity.status,
			estimatedBudget: activity.budget,
			budgetSource: activity.budgetSource?.name || "Not specified",
			gadPlan: activity.gadPlan.title,
			year: activity.gadPlan.year,
			createdAt: activity.createdAt,
		}));
	},

	/**
	 * Generate comprehensive analytics report
	 */
	generateComprehensiveReport: async () => {
		const [overview, training, program, resource] = await Promise.all([
			analyticsService.getDashboardOverview(),
			analyticsService.analyzeTrainingNeeds(),
			analyticsService.analyzeProgramEvaluation(),
			analyticsService.analyzeResourceAllocation(),
		]);

		return {
			generatedAt: new Date().toISOString(),
			overview,
			analyses: {
				trainingNeeds: training,
				programEvaluation: program,
				resourceAllocation: resource,
			},
		};
	},
};

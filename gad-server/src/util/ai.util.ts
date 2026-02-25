import type { FocusType, GadPlanStatus } from "@prisma/client";
import OpenAI from "openai";
import prisma from "../config/prisma.js";

export const openai = new OpenAI({
	apiKey: process.env.OPENAI_API_KEY,
});

/**
 * Token estimation for OpenAI requests
 * Rough estimate: 1 token ≈ 4 characters
 */
function estimateTokens(text: string): number {
	return Math.ceil(text.length / 4);
}

/**
 * Fetch relevant historical GAD Plans for AI context
 * @param options - Filter options for historical data
 * @returns Array of relevant GAD plans with activities
 */
export async function fetchHistoricalGadPlans(options: {
	limit?: number;
	year?: number;
	status?: string;
	isAiGenerated?: boolean;
	searchTerm?: string;
}) {
	const {
		limit = 5, // Default: only 5 most relevant records
		year,
		status = "Approved", // Default: only approved plans (quality data)
		isAiGenerated,
		searchTerm,
	} = options;

	const plans = await prisma.gadPlan.findMany({
		where: {
			...(year && { year }),
			...(status && { status: status as GadPlanStatus }),
			...(isAiGenerated !== undefined && { isAiGenerated }),
			...(searchTerm && {
				OR: [
					{ title: { contains: searchTerm } },
					{ description: { contains: searchTerm } },
				],
			}),
		},
		select: {
			title: true,
			description: true,
			year: true,
			gadActivities: {
				select: {
					activity: true,
					gadIssueOrMandates: true,
					indicatorTarget: true,
					objective: true,
					budget: true,
					focusType: true,
					relevantLguProgramOrProject: true,
				},
				take: 3, // Max 3 activities per plan to save tokens
			},
		},
		take: limit,
		orderBy: {
			updatedAt: "desc", // Most recent first
		},
	});

	return plans;
}

/**
 * Fetch relevant historical GAD Activities for AI context
 * @param options - Filter options for historical activities
 * @returns Array of relevant GAD activities
 */
export async function fetchHistoricalGadActivities(options: {
	limit?: number;
	gadPlanId?: number;
	focusType?: string;
	searchTerm?: string;
	minBudget?: number;
	maxBudget?: number;
}) {
	const {
		limit = 10, // Default: 10 activities
		gadPlanId,
		focusType,
		searchTerm,
		minBudget,
		maxBudget,
	} = options;

	const activities = await prisma.gadActivity.findMany({
		where: {
			...(gadPlanId && { gadPlanId }),
			...(focusType && { focusType: focusType as FocusType }),
			...((minBudget || maxBudget) && {
				budget: {
					...(minBudget && { gte: minBudget }),
					...(maxBudget && { lte: maxBudget }),
				},
			}),
			...(searchTerm && {
				OR: [
					{ activity: { contains: searchTerm } },
					{ gadIssueOrMandates: { contains: searchTerm } },
					{ objective: { contains: searchTerm } },
				],
			}),
		},
		select: {
			activity: true,
			gadIssueOrMandates: true,
			indicatorTarget: true,
			objective: true,
			budget: true,
			focusType: true,
			relevantLguProgramOrProject: true,
		},
		take: limit,
		orderBy: {
			updatedAt: "desc",
		},
	});

	return activities;
}

/**
 * Format historical data for AI context with token budget
 * @param historicalData - Array of historical records
 * @param maxTokens - Maximum tokens to use for examples
 * @returns Formatted string for AI context
 */
export function formatHistoricalContext(
	historicalData: unknown[],
	maxTokens = 2000,
): string {
	if (!historicalData || historicalData.length === 0) {
		return "No historical data available.";
	}

	let context = "\n\nREFERENCE EXAMPLES FROM HISTORICAL DATA:\n";
	let currentTokens = estimateTokens(context);

	for (let i = 0; i < historicalData.length; i++) {
		const example = JSON.stringify(historicalData[i], null, 2);
		const exampleTokens = estimateTokens(example);

		// Stop adding if we exceed token budget
		if (currentTokens + exampleTokens > maxTokens) {
			context += `\n... (${
				historicalData.length - i
			} more examples omitted to save tokens)`;
			break;
		}

		context += `\nExample ${i + 1}:\n${example}\n`;
		currentTokens += exampleTokens;
	}

	return context;
}

/**
 * Generic AI JSON generator utility with historical context support
 * @param prompt - The user/system prompt text
 * @param model - The OpenAI model to use
 * @param includeHistoricalContext - Optional historical data to include as reference
 * @returns Parsed JSON result from ChatGPT
 */
export async function generateAIResponse(
	prompt: string,
	model = "gpt-4o-mini",
	includeHistoricalContext?: unknown[],
) {
	let finalPrompt = prompt;

	// Add historical context if provided
	if (includeHistoricalContext && includeHistoricalContext.length > 0) {
		const historicalContext = formatHistoricalContext(
			includeHistoricalContext,
			2000,
		); // Max 2000 tokens for examples
		finalPrompt = `${prompt}\n${historicalContext}\n\nIMPORTANT: Use the reference examples above as inspiration for format, structure, and quality. Generate similar realistic outputs.`;
	}

	// Estimate total tokens to warn if approaching limits
	const estimatedTokens = estimateTokens(finalPrompt);
	if (estimatedTokens > 8000) {
		console.warn(
			`Warning: Prompt is ~${estimatedTokens} tokens. Consider reducing historical data.`,
		);
	}

	const response = await openai.chat.completions.create({
		model,
		messages: [
			{
				role: "system",
				content:
					"You are a GAD activity planning assistant that outputs structured JSON only. When provided with reference examples, use them as inspiration for realistic, high-quality outputs that match the format and depth.",
			},
			{ role: "user", content: finalPrompt },
		],
		response_format: { type: "json_object" },
	});

	const message = response.choices[0].message?.content;
	if (!message) throw new Error("No AI response received");
	return JSON.parse(message);
}

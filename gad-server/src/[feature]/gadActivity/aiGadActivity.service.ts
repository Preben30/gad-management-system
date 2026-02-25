// src/modules/gadActivity/aiGadActivity.service.js
import {
	fetchHistoricalGadActivities,
	generateAIResponse,
} from "../../util/ai.util.js";
import { gadPlanService } from "../gadPlan/gadPlan.service.js";

interface Input {
	gadPlanId?: number;
	numberOfItems?: number;
	gadIssueOrMandates?: string;
	objective?: string;
}

/**
 * Helper function to extract activities array from AI response
 * Handles different response formats from OpenAI
 */
function extractActivitiesFromResponse(
	aiResult: unknown,
	expectedCount: number,
): unknown[] {
	console.log("AI Result:", JSON.stringify(aiResult, null, 2));

	let activities: unknown;

	// Type guard to check if result is an object
	const isObject = (val: unknown): val is Record<string, unknown> =>
		typeof val === "object" && val !== null && !Array.isArray(val);

	// Check if response is directly an array
	if (Array.isArray(aiResult)) {
		activities = aiResult;
	}
	// Check if response has 'activities' property
	else if (
		isObject(aiResult) &&
		"activities" in aiResult &&
		Array.isArray(aiResult.activities)
	) {
		activities = aiResult.activities;
	}
	// Check if response has 'data' property
	else if (
		isObject(aiResult) &&
		"data" in aiResult &&
		Array.isArray(aiResult.data)
	) {
		activities = aiResult.data;
	}
	// Check if response has 'items' property
	else if (
		isObject(aiResult) &&
		"items" in aiResult &&
		Array.isArray(aiResult.items)
	) {
		activities = aiResult.items;
	}
	// Check if response has 'gadActivities' property
	else if (
		isObject(aiResult) &&
		"gadActivities" in aiResult &&
		Array.isArray(aiResult.gadActivities)
	) {
		activities = aiResult.gadActivities;
	} else {
		console.error(
			"Unexpected AI response format:",
			JSON.stringify(aiResult, null, 2),
		);
		throw new Error(
			"AI did not return a valid JSON array. Response must be an array or contain 'activities', 'data', 'items', or 'gadActivities' property.",
		);
	}

	// Validate the activities array
	if (
		!Array.isArray(activities) ||
		activities.length !== expectedCount ||
		activities.some(
			(item: unknown) =>
				typeof item !== "object" || item === null || Array.isArray(item),
		)
	) {
		console.error(
			`Expected ${expectedCount} activities, got ${
				Array.isArray(activities) ? activities.length : "non-array"
			}:`,
			activities,
		);
		throw new Error(
			`AI did not return exactly ${expectedCount} valid activity objects. Got ${
				Array.isArray(activities) ? activities.length : 0
			} items.`,
		);
	}

	return activities as unknown[];
}

export const aiGadActivityService = {
	/**
	 * Generate one AI-based GAD activity based on partial user input
	 */
	async generateOne(data: Input) {
		const gadplanId = data.gadPlanId;
		if (!gadplanId) throw new Error("gadPlanId is required for AI generation");

		const gadPlan = await gadPlanService.getById(gadplanId);
		if (!gadPlan) throw new Error("GAD Plan not found");

		// extract required fields from gadPlan
		const gadPlanTitle = gadPlan.title ?? null;
		const gadPlanDescription = gadPlan.description ?? null;
		const gadPlanYear = gadPlan.year ?? null;

		const gadIssueOrMandates = data.gadIssueOrMandates;
		if (!gadIssueOrMandates)
			throw new Error("gadIssueOrMandates is required for AI generation");

		const objective = data.objective;
		if (!objective) throw new Error("objective is required for AI generation");

		// create an array containing the five items in the same array
		const contextArray = [
			gadPlanTitle,
			gadPlanDescription,
			gadPlanYear,
			gadIssueOrMandates,
			objective,
		];

		// Build prompt using labeled context so AI knows what each index means
		const prompt = `
		You are an expert Gender and Development (GAD) planning assistant.
		Given the provided context array, generate ONE complete, realistic, and implementable GAD activity as a JSON object.

		Context array (index mapping):
		0 -> gadPlanTitle (string or null)
		1 -> gadPlanDescription (string or null)
		2 -> gadPlanYear (number or null)
		3 -> gadIssueOrMandates (string)  -- use this as the primary issue or mandate informing the activity
		4 -> objective (string)           -- the specific objective the activity should support

		Context payload:
		${JSON.stringify(contextArray, null, 2)}

		Required output:
		Return ONLY a single JSON object (no surrounding text, no markdown) with the following keys and types:

		{
			"activity": string,                // concise activity title/description
			"gadIssueOrMandates": string,      // should reflect / reference the provided mandate/issue
			"indicator_target": string,        // measurable indicator and target (e.g., "Percentage of ...: 80%")
			"objective": string,               // should derive from or align with the provided objective
			"budget": number,                  // whole number (PHP). Do NOT include currency symbols or text. Round to nearest whole peso.
			"aiGenerated": true,
			"status": "Pending",
			"focusType": "Client_Focused" | "Organization_Focused", // choose the best one
			"relevantLguProgramOrProject": string // generate a plausible LGU program/project that is connected to the activity/topic
		}

		Constraints and guidance:
		- Base the budget on Philippine Peso and provide it as a numeric integer (no decimals, no string). Round to nearest whole PHP.
		- Make the activity, indicator_target, timeline, and budget realistic and appropriate for gender mainstreaming within the context of the provided GAD plan data.
		- Use gadPlanTitle, gadPlanDescription, and gadPlanYear to ground the activity (mention or align with them if helpful).
		- Ensure the indicator_target is specific and measurable.
		- Choose exactly one focusType value.
		- Return strictly valid JSON (no comments, no explanatory text). The JSON must be an object (not an array).

		Example of acceptable output (ONLY as reference; do not include this in your response):
		{
			"activity": "Conduct gender-sensitivity training for frontline staff",
			"gadIssueOrMandates": "Lack of gender mainstreaming in service delivery",
			"indicator_target": "Number of staff trained: 120; 90% demonstrate improved knowledge",
			"objective": "Improve staff capacity to integrate gender perspectives into services",
			"budget": 150000,
			"aiGenerated": true,
			"status": "Pending",
			"focusType": "Organization_Focused",
			"relevantLguProgramOrProject": "Municipal Gender Resource Center Training Initiative"
		}

		Now generate the JSON object based on the provided context.
		`;

		// Ask AI and return the raw JSON result
		const aiResult = await generateAIResponse(prompt);

		if (
			aiResult == null ||
			Array.isArray(aiResult) ||
			typeof aiResult !== "object"
		) {
			throw new Error("AI did not return a JSON object");
		}

		return aiResult;
	},

	async generateMultiple(data: Input) {
		const numberOfItems = data.numberOfItems;
		if (!numberOfItems)
			throw new Error("numberOfItems is required for AI generation");

		const gadplanId = data.gadPlanId;
		if (!gadplanId) throw new Error("gadPlanId is required for AI generation");

		const gadPlan = await gadPlanService.getById(gadplanId);
		if (!gadPlan) throw new Error("GAD Plan not found");

		// extract required fields from gadPlan
		const gadPlanTitle = gadPlan.title ?? null;
		const gadPlanDescription = gadPlan.description ?? null;
		const gadPlanYear = gadPlan.year ?? null;

		const gadIssueOrMandates = data.gadIssueOrMandates;
		if (!gadIssueOrMandates)
			throw new Error("gadIssueOrMandates is required for AI generation");

		const objective = data.objective;
		if (!objective) throw new Error("objective is required for AI generation");

		// Create an array containing the five items in the same array
		const contextArray = [
			gadPlanTitle,
			gadPlanDescription,
			gadPlanYear,
			gadIssueOrMandates,
			objective,
		];

		// Build prompt using labeled context so AI knows what each index means
		const prompt = `
        You are an expert Gender and Development (GAD) planning assistant.
        Given the following context, generate ${numberOfItems} complete, realistic, and implementable GAD activities as JSON objects.

        Context:
        - gadPlanTitle: ${gadPlanTitle || "null"}
        - gadPlanDescription: ${gadPlanDescription || "null"}
        - gadPlanYear: ${gadPlanYear || "null"}
        - gadIssueOrMandates: ${gadIssueOrMandates}
        - objective: ${objective}

    Context payload:
    ${JSON.stringify(contextArray, null, 2)}

        Output:
        Return an array of ${numberOfItems} JSON objects with the following fields:
        {
            "activity": string,
            "gadIssueOrMandates": string,
            "indicator_target": string,
            "objective": string,
            "budget": number,
            "aiGenerated": true,
            "status": "Pending",
            "focusType": "Client_Focused" | "Organization_Focused"
						"relevantLguProgramOrProject": string // generate a plausible LGU program/project that is connected to the activity/topic
        }

        Example output:
        [
            {
                "activity": "Conduct gender-sensitivity training for frontline staff",
                "gadIssueOrMandates": "Lack of gender mainstreaming in service delivery",
                "indicator_target": "Number of staff trained: 120; 90% demonstrate improved knowledge",
                "objective": "Improve staff capacity to integrate gender perspectives into services",
                "budget": 150000,
                "aiGenerated": true,
                "status": "Pending",
                "focusType": "Organization_Focused"
								"relevantLguProgramOrProject": "Municipal Gender Resource Center Training Initiative"
            }
        ]
    `;

		// Ask AI and return the raw JSON result
		const aiResult = await generateAIResponse(prompt);

		// Use helper function to extract and validate activities
		return extractActivitiesFromResponse(aiResult, numberOfItems);
	},

	async generateOneV2(data: Input) {
		const gadplanId = data.gadPlanId;
		if (!gadplanId) throw new Error("gadPlanId is required for AI generation");

		const gadPlan = await gadPlanService.getById(gadplanId);
		if (!gadPlan) throw new Error("GAD Plan not found");

		// Extract required fields from gadPlan
		const gadPlanTitle = gadPlan.title ?? null;
		const gadPlanDescription = gadPlan.description ?? null;
		const gadPlanYear = gadPlan.year ?? null;

		// Fetch relevant historical activities
		const searchTerm = gadPlanTitle
			? gadPlanTitle.split(" ").slice(0, 3).join(" ")
			: undefined;
		const historicalActivities = await fetchHistoricalGadActivities({
			limit: 3, // Only 3 examples for single generation
			searchTerm: searchTerm,
			minBudget: 50000,
			maxBudget: 500000,
		});

		// Build context array (No need for gadIssueOrMandates or objective)
		const contextArray = [gadPlanTitle, gadPlanDescription, gadPlanYear];

		// Build prompt for AI generation without gadIssueOrMandates or objective
		const prompt = `
	You are an expert Gender and Development (GAD) planning assistant.
	Given the provided context array, generate ONE complete, realistic, and implementable GAD activity as a JSON object.

	Context array (index mapping):
	0 -> gadPlanTitle
	1 -> gadPlanDescription
	2 -> gadPlanYear

	Context payload:
	${JSON.stringify(contextArray, null, 2)}

	Required output:
	Return ONLY a JSON object with the following keys:

	{
		"activity": string,
		"gadIssueOrMandates": string,
		"indicator_target": string,
		"objective": string,
		"budget": number,
		"aiGenerated": true,
		"status": "Pending",
		"focusType": "Client_Focused" | "Organization_Focused",
		"relevantLguProgramOrProject": string // generate a plausible LGU program/project that is connected to the activity/topic
	}

	Constraints:
	- Budget must be a whole PHP integer (typically PHP 50,000 - 500,000).
	- Ensure indicator_target is specific and measurable.
	- Use historical reference examples for quality and realism.
	- JSON only—no markdown, no extra text.
	`;

		const aiResult = await generateAIResponse(
			prompt,
			"gpt-4o-mini",
			historicalActivities,
		);
		if (
			aiResult == null ||
			Array.isArray(aiResult) ||
			typeof aiResult !== "object"
		) {
			throw new Error("AI did not return a valid JSON object");
		}

		return aiResult;
	},

	async generateMultipleV2(data: Input) {
		const numberOfItems = data.numberOfItems;
		if (!numberOfItems)
			throw new Error("numberOfItems is required for AI generation");

		const gadplanId = data.gadPlanId;
		if (!gadplanId) throw new Error("gadPlanId is required for AI generation");

		const gadPlan = await gadPlanService.getById(gadplanId);
		if (!gadPlan) throw new Error("GAD Plan not found");

		// Extract required fields from gadPlan
		const gadPlanTitle = gadPlan.title ?? null;
		const gadPlanDescription = gadPlan.description ?? null;
		const gadPlanYear = gadPlan.year ?? null;

		// Fetch relevant historical activities for reference
		// Smart filtering: only get activities with similar context
		const searchTerm = gadPlanTitle
			? gadPlanTitle.split(" ").slice(0, 3).join(" ")
			: undefined; // Use first 3 words of title
		const historicalActivities = await fetchHistoricalGadActivities({
			limit: 5, // Only 5 most relevant activities
			searchTerm: searchTerm,
			minBudget: 50000, // Filter activities with reasonable budgets
			maxBudget: 500000,
		});

		// Build context array with only the necessary fields (no gadIssueOrMandates, no objective)
		const contextArray = [gadPlanTitle, gadPlanDescription, gadPlanYear];

		// Build prompt for AI generation with the new context (no gadIssueOrMandates, no objective)
		const prompt = `
        You are an expert Gender and Development (GAD) planning assistant.
        Given the following context, generate ${numberOfItems} complete, realistic, and implementable GAD activities as JSON objects.

        Context:
        - gadPlanTitle: ${gadPlanTitle || "null"}
        - gadPlanDescription: ${gadPlanDescription || "null"}
        - gadPlanYear: ${gadPlanYear || "null"}

        Context payload:
        ${JSON.stringify(contextArray, null, 2)}

        Output:
        Return an array of ${numberOfItems} JSON objects, each with the following fields:
        {
            "activity": string,
            "gadIssueOrMandates": string,
            "indicator_target": string,
            "objective": string,
            "budget": number,
            "aiGenerated": true,
            "status": "Pending",
            "focusType": "Client_Focused" | "Organization_Focused",
						"relevantLguProgramOrProject": string // generate a plausible LGU program/project that is connected to the activity/topic
        }

        IMPORTANT:
        - Budget should be realistic for Philippine local government units (typically PHP 50,000 - 500,000)
        - Use the historical reference examples to understand typical budget ranges and activity formats
        - Ensure activities are diverse and complementary (not repetitive)
    `;

		// Ask AI and return the raw JSON result with historical context
		const aiResult = await generateAIResponse(
			prompt,
			"gpt-4o-mini",
			historicalActivities,
		);

		// Use helper function to extract and validate activities
		return extractActivitiesFromResponse(aiResult, numberOfItems);
	},

	async generateMultipleV2ForGADPlan(data: {
		title?: string;
		description?: string;
		year?: number;
	}) {
		const numberOfItems = 3;
		if (!numberOfItems)
			throw new Error("numberOfItems is required for AI generation");

		// Extract required fields from gadPlan
		const gadPlanTitle = data.title ?? null;
		const gadPlanDescription = data.description ?? null;
		const gadPlanYear = data.year ?? null;

		// Fetch relevant historical activities
		const searchTerm = gadPlanTitle
			? gadPlanTitle.split(" ").slice(0, 3).join(" ")
			: undefined;
		const historicalActivities = await fetchHistoricalGadActivities({
			limit: 5,
			searchTerm: searchTerm,
			minBudget: 50000,
			maxBudget: 500000,
		});

		// Build context array with only the necessary fields (no gadIssueOrMandates, no objective)
		const contextArray = [gadPlanTitle, gadPlanDescription, gadPlanYear];

		// Build prompt for AI generation with the new context (no gadIssueOrMandates, no objective)
		const prompt = `
        You are an expert Gender and Development (GAD) planning assistant.
        Given the following context, generate ${numberOfItems} complete, realistic, and implementable GAD activities as JSON objects.

        Context:
        - gadPlanTitle: ${gadPlanTitle || "null"}
        - gadPlanDescription: ${gadPlanDescription || "null"}
        - gadPlanYear: ${gadPlanYear || "null"}

        Context payload:
        ${JSON.stringify(contextArray, null, 2)}

        Output:
        Return an array of ${numberOfItems} JSON objects, each with the following fields:
        {
            "activity": string,
            "gadIssueOrMandates": string,
            "indicator_target": string,
            "objective": string,
            "budget": number,
            "aiGenerated": true,
            "status": "Pending",
            "focusType": "Client_Focused" | "Organization_Focused",
						"relevantLguProgramOrProject": string // generate a plausible LGU program/project that is connected to the activity/topic
        }

        IMPORTANT:
        - Budget should be realistic for Philippine LGUs (typically PHP 50,000 - 500,000)
        - Activities should be diverse and complementary
        - Use historical reference examples for quality guidance
    `;

		// Ask AI and return the raw JSON result with historical context
		const aiResult = await generateAIResponse(
			prompt,
			"gpt-4o-mini",
			historicalActivities,
		);

		// Use helper function to extract and validate activities
		return extractActivitiesFromResponse(aiResult, numberOfItems);
	},
};

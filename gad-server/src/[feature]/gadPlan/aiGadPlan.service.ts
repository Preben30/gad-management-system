// src/modules/gadActivity/aiGadActivity.service.js
import {
	fetchHistoricalGadPlans,
	generateAIResponse,
} from "../../util/ai.util.js";
import { aiGadActivityService } from "../gadActivity/aiGadActivity.service.js";

export const aiGadPlanService = {
	/**
	 * Generate one AI-based GAD activity based on partial user input
	 */

	async generateOne() {
		const currentYear = new Date().getFullYear();
		const contextArray: (string | number | null)[] = [null, null, currentYear];

		// Focus topics list (20+ topics)
		const focusTopics = [
			"Women’s economic empowerment",
			"Gender-sensitive education",
			"Anti-violence and protection programs",
			"Health and reproductive rights",
			"Workplace gender equality",
			"Leadership and decision-making roles for women",
			"Gender mainstreaming in local governance",
			"Support for women entrepreneurs",
			"Gender-sensitive disaster risk reduction",
			"Youth and gender awareness programs",
			"Inclusive policy development",
			"Access to sexual and reproductive health services",
			"Elimination of child marriage",
			"Support for persons with disabilities and gender equality",
			"LGBTQ+ rights and inclusion programs",
			"Promotion of shared domestic responsibilities",
			"Gender-sensitive budgeting and finance",
			"Safe spaces for women and girls",
			"Gender-responsive monitoring and evaluation",
			"Awareness campaigns on gender stereotypes",
			"Access to legal aid for women and marginalized groups",
		];

		// Pick a random focus topic
		const randomTopic =
			focusTopics[Math.floor(Math.random() * focusTopics.length)];

		const prompt = `
  You are an expert Gender and Development (GAD) planning assistant.
  Generate ONE complete, realistic, and implementable GAD Plan JSON object for the Philippines.

  Focus area: ${randomTopic}

  Important: 
  - The title must be descriptive and precise, capturing the focus and approach of the plan (e.g., "Inclusive Policy Development for Gender-Responsive Governance").
  - The description must be concise (3–5 sentences), aligned with the selected focus topic, and highlight objectives, key interventions, and target groups.

  Context array (index mapping):
  0 -> title (string) [AI will generate]
  1 -> description (string) [AI will generate]
  2 -> year (number) [AI will generate]

  Context payload:
  ${JSON.stringify(contextArray, null, 2)}

  Required output:
  Return ONLY a single JSON object (no markdown, no extra text) with EXACTLY the following structure:

  {
    "title": string,
    "description": string,
    "year": number,
    "status": "Draft",
    "isAiGenerated": true
  }

  Constraints:
  - Do not require user input.
  - Make the title descriptive and aligned with the selected focus topic.
  - Description must be short, precise, and actionable.
  - Year should be the current year.
  - status must be "Draft".
  - isAiGenerated must always be true.
  - Return strictly valid JSON.
  `;

		// Request AI response
		const aiResult = await generateAIResponse(prompt);

		// Validate AI result
		if (
			aiResult == null ||
			Array.isArray(aiResult) ||
			typeof aiResult !== "object"
		) {
			throw new Error("AI did not return a JSON object");
		}

		const gadActivities =
			await aiGadActivityService.generateMultipleV2ForGADPlan(aiResult);

		aiResult.gadActivities = gadActivities;

		return aiResult;
	},

	async generateOneV2(userPrompt: string) {
		if (!userPrompt || userPrompt.trim() === "") {
			throw new Error("User prompt is required to generate a GAD Plan");
		}

		const currentYear = new Date().getFullYear();
		const contextArray: (string | number | null)[] = [null, null, currentYear];

		// Fetch relevant historical data for reference
		const historicalPlans = await fetchHistoricalGadPlans({
			limit: 3, // Only 3 most relevant plans
			status: "Approved", // Only approved plans (quality data)
			searchTerm: userPrompt, // Filter by user's search term
		});

		const prompt = `
  You are an expert Gender and Development (GAD) planning assistant.
  Generate ONE complete, realistic, and implementable GAD Plan JSON object for the Philippines.

  User instruction: "${userPrompt}"

  Important:
  - The title must be descriptive and precise, capturing the focus and approach of the plan.
  - The description must be concise (3–5 sentences), aligned with the user instruction, and highlight objectives, key interventions, and target groups.
  - Return the JSON exactly as specified below.
  - Use the historical reference examples below as inspiration for quality and realism.

  Context array (index mapping):
  0 -> title (string) [AI will generate]
  1 -> description (string) [AI will generate]
  2 -> year (number) [AI will generate]

  Context payload:
  ${JSON.stringify(contextArray, null, 2)}

  Required output:
  Return ONLY a single JSON object (no markdown, no extra text) with EXACTLY the following structure:

  {
    "title": string,
    "description": string,
    "year": number,
    "status": "Draft",
    "isAiGenerated": true
  }

  Constraints:
  - Do not require user input beyond this prompt.
  - Make the title descriptive and aligned with the user instruction.
  - Description must be short, precise, and actionable.
  - Year should be the current year (${currentYear}).
  - status must be "Draft".
  - isAiGenerated must always be true.
  - Return strictly valid JSON.
  `;

		// Request AI response with historical context
		const gadPlan: {
			title: string;
			year: number;
			description?: string;
			status?: string;
			isAiGenerated?: boolean;
		} = await generateAIResponse(prompt, "gpt-4o-mini", historicalPlans);

		if (!gadPlan || typeof gadPlan !== "object") {
			throw new Error("AI did not return a valid GAD Plan object");
		}

		// Generate activities using existing service based on this plan
		const gadActivities =
			await aiGadActivityService.generateMultipleV2ForGADPlan(gadPlan);

		// Attach activities to the plan
		(gadPlan as { gadActivities?: unknown }).gadActivities = gadActivities;

		return gadPlan;
	},
};

import axios from "axios";

const API_URL = import.meta.env.VITE_PUBLIC_API_URL;

// Types
export interface GeneratePlanV2Request {
  prompt: string;
}

export interface AIGeneratedPlan {
  title: string;
  description: string;
  year: number;
  objectives?: string[];
  strategies?: string[];
  estimatedBudget?: number;
}

export interface AIGeneratedPlanWithActivities {
  title: string;
  description: string;
  year: number;
  status: string;
  isAiGenerated: boolean;
  gadActivities: AIGeneratedActivity[];
}

export interface AIGeneratedActivity {
  activity: string;
  gadIssueOrMandates: string;
  objective: string;
  indicator_target: string;
  budget: number;
  focusType: "Client_Focused" | "Organization_Focused";
  aiGenerated?: boolean;
  status?: string;
  relevantLguProgramOrProject?: string;
}

export interface CreateGadPlanRequest {
  title: string;
  description?: string;
  createdBy: number;
  status: string;
  year: number;
  isAiGenerated: boolean;
}

export interface GadPlan {
  id: number;
  title: string;
  description: string | null;
  year: number;
  status: string;
  isAiGenerated: boolean;
  createdBy: number;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

/**
 * Generate a GAD Plan (V2 - Prompt-based)
 */
export const generatePlanV2 = async (
  request: GeneratePlanV2Request
): Promise<AIGeneratedPlan> => {
  try {
    const response = await axios.post<ApiResponse<AIGeneratedPlan>>(
      `${API_URL}/api/gad-plans/ai/generate-one-v2`,
      request,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error generating AI plan (V2):", error);
    throw error;
  }
};

/**
 * Generate a complete GAD Plan with Activities (V2 - Prompt-based)
 * This is the recommended workflow for creating a plan from scratch
 */
export const generateCompletePlanV2 = async (
  request: GeneratePlanV2Request
): Promise<AIGeneratedPlanWithActivities> => {
  try {
    const response = await axios.post<
      ApiResponse<AIGeneratedPlanWithActivities>
    >(`${API_URL}/api/gad-plans/ai/generate-one-v2`, request, {
      withCredentials: true,
    });
    return response.data.data;
  } catch (error) {
    console.error("Error generating complete plan (V2):", error);
    throw error;
  }
};

/**
 * Create a GAD Plan
 */
export const createGadPlan = async (
  request: CreateGadPlanRequest
): Promise<GadPlan> => {
  try {
    const response = await axios.post<ApiResponse<GadPlan>>(
      `${API_URL}/api/gad-plans`,
      request,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error creating GAD plan:", error);
    throw error;
  }
};

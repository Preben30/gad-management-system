import axios from "axios";
import {
  ApiResponse,
  GadActivity,
  CreateGadActivityRequest,
  UpdateGadActivityRequest,
  GenerateOneAIActivityRequest,
  GenerateMultipleAIActivitiesRequest,
  GenerateActivityV2Request,
  GenerateMultipleActivitiesV2Request,
  AIGeneratedActivity,
} from "./types";

const API_URL = import.meta.env.VITE_PUBLIC_API_URL;

/**
 * Get all GAD activities
 */
export const getAllGadActivities = async (): Promise<GadActivity[]> => {
  try {
    const response = await axios.get<ApiResponse<GadActivity[]>>(
      `${API_URL}/api/gad-activities`,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error fetching GAD activities:", error);
    throw error;
  }
};

/**
 * Get GAD activities by GAD plan ID
 */
export const getGadActivitiesByPlanId = async (
  gadPlanId: number
): Promise<GadActivity[]> => {
  try {
    const response = await axios.get<ApiResponse<GadActivity[]>>(
      `${API_URL}/api/gad-activities/gad-plan/${gadPlanId}`,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error fetching GAD activities by plan ID:", error);
    throw error;
  }
};

/**
 * Get a single GAD activity by ID
 */
export const getGadActivityById = async (id: number): Promise<GadActivity> => {
  try {
    const response = await axios.get<ApiResponse<GadActivity>>(
      `${API_URL}/api/gad-activities/${id}`,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error fetching GAD activity:", error);
    throw error;
  }
};

/**
 * Create a new GAD activity
 */
export const createGadActivity = async (
  request: CreateGadActivityRequest
): Promise<GadActivity> => {
  try {
    const response = await axios.post<ApiResponse<GadActivity>>(
      `${API_URL}/api/gad-activities`,
      request,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error creating GAD activity:", error);
    throw error;
  }
};

/**
 * Update an existing GAD activity
 */
export const updateGadActivity = async (
  id: number,
  request: UpdateGadActivityRequest
): Promise<GadActivity> => {
  try {
    console.log("🔄 Calling PUT /api/gad-activities endpoint:", {
      id,
      request,
    });
    const response = await axios.put<ApiResponse<GadActivity>>(
      `${API_URL}/api/gad-activities/${id}`,
      request,
      { withCredentials: true }
    );
    console.log("✅ Activity update successful:", response.data);
    return response.data.data;
  } catch (error: any) {
    console.error("❌ Activity update failed:", {
      endpoint: `${API_URL}/api/gad-activities/${id}`,
      payload: request,
      error: error.response?.data || error.message,
    });
    throw error;
  }
};

/**
 * Update activity status only (dedicated endpoint)
 */
export const updateGadActivityStatus = async (
  id: number,
  status: string
): Promise<GadActivity> => {
  try {
    console.log("🔄 Calling PATCH /status endpoint:", { id, status });
    const response = await axios.patch<ApiResponse<GadActivity>>(
      `${API_URL}/api/gad-activities/${id}/status`,
      { status },
      { withCredentials: true }
    );
    console.log("✅ Status update successful:", response.data);
    return response.data.data;
  } catch (error: any) {
    console.error("❌ Status update failed:", {
      endpoint: `${API_URL}/api/gad-activities/${id}/status`,
      payload: { status },
      error: error.response?.data || error.message,
    });
    throw error;
  }
};

/**
 * Delete a GAD activity
 */
export const deleteGadActivity = async (id: number): Promise<void> => {
  try {
    await axios.delete<ApiResponse<void>>(
      `${API_URL}/api/gad-activities/${id}`,
      { withCredentials: true }
    );
  } catch (error) {
    console.error("Error deleting GAD activity:", error);
    throw error;
  }
};

/**
 * Generate one AI activity
 */
export const generateOneAIActivity = async (
  request: GenerateOneAIActivityRequest
): Promise<AIGeneratedActivity> => {
  try {
    const response = await axios.post<ApiResponse<AIGeneratedActivity>>(
      `${API_URL}/api/gad-activities/ai/generate-one`,
      request,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error generating AI activity:", error);
    throw error;
  }
};

/**
 * Generate multiple AI activities
 */
export const generateMultipleAIActivities = async (
  request: GenerateMultipleAIActivitiesRequest
): Promise<AIGeneratedActivity[]> => {
  try {
    const response = await axios.post<ApiResponse<AIGeneratedActivity[]>>(
      `${API_URL}/api/gad-activities/ai/generate-multiple`,
      request,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error generating multiple AI activities:", error);
    throw error;
  }
};

/**
 * Generate one AI activity (V2 - Prompt-based)
 */
export const generateActivityV2 = async (
  request: GenerateActivityV2Request
): Promise<AIGeneratedActivity> => {
  try {
    const response = await axios.post<ApiResponse<AIGeneratedActivity>>(
      `${API_URL}/api/gad-activities/ai/generate-one-v2`,
      request,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error generating AI activity (V2):", error);
    throw error;
  }
};

/**
 * Generate multiple AI activities (V2 - Prompt-based)
 */
export const generateMultipleActivitiesV2 = async (
  request: GenerateMultipleActivitiesV2Request
): Promise<AIGeneratedActivity[]> => {
  try {
    const response = await axios.post<ApiResponse<AIGeneratedActivity[]>>(
      `${API_URL}/api/gad-activities/ai/generate-multiple-v2`,
      request,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error generating multiple AI activities (V2):", error);
    throw error;
  }
};

import axios from "axios";
import {
  ApiResponse,
  PSAttribution,
  CreatePSAttributionRequest,
  UpdatePSAttributionRequest,
  PSAttributionFilters,
  PSAttributionStatistics,
} from "./types";

const API_URL = import.meta.env.VITE_PUBLIC_API_URL;

/**
 * Get all PS attributions with optional filters
 */
export const getAllPSAttributions = async (
  filters?: PSAttributionFilters
): Promise<PSAttribution[]> => {
  try {
    const response = await axios.get<ApiResponse<PSAttribution[]>>(
      `${API_URL}/api/ps-attributions`,
      {
        params: filters,
        withCredentials: true,
      }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error fetching PS attributions:", error);
    throw error;
  }
};

/**
 * Get a single PS attribution by ID
 */
export const getPSAttributionById = async (
  id: number
): Promise<PSAttribution> => {
  try {
    const response = await axios.get<ApiResponse<PSAttribution>>(
      `${API_URL}/api/ps-attributions/${id}`,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error fetching PS attribution:", error);
    throw error;
  }
};

/**
 * Get PS attributions by personnel ID
 */
export const getPSAttributionsByPersonnel = async (
  personnelId: number
): Promise<PSAttribution[]> => {
  try {
    const response = await axios.get<ApiResponse<PSAttribution[]>>(
      `${API_URL}/api/ps-attributions/personnel/${personnelId}`,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error fetching PS attributions by personnel:", error);
    throw error;
  }
};

/**
 * Get PS attributions by activity ID
 */
export const getPSAttributionsByActivity = async (
  activityId: number
): Promise<PSAttribution[]> => {
  try {
    const response = await axios.get<ApiResponse<PSAttribution[]>>(
      `${API_URL}/api/ps-attributions/activity/${activityId}`,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error fetching PS attributions by activity:", error);
    throw error;
  }
};

/**
 * Get PS attribution statistics
 */
export const getPSAttributionStatistics =
  async (): Promise<PSAttributionStatistics> => {
    try {
      const response = await axios.get<ApiResponse<PSAttributionStatistics>>(
        `${API_URL}/api/ps-attributions/statistics`,
        { withCredentials: true }
      );
      return response.data.data;
    } catch (error) {
      console.error("Error fetching PS attribution statistics:", error);
      throw error;
    }
  };

/**
 * Create a new PS attribution
 */
export const createPSAttribution = async (
  request: CreatePSAttributionRequest
): Promise<PSAttribution> => {
  try {
    const response = await axios.post<ApiResponse<PSAttribution>>(
      `${API_URL}/api/ps-attributions`,
      request,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error creating PS attribution:", error);
    throw error;
  }
};

/**
 * Update an existing PS attribution
 */
export const updatePSAttribution = async (
  id: number,
  request: UpdatePSAttributionRequest
): Promise<PSAttribution> => {
  try {
    const response = await axios.put<ApiResponse<PSAttribution>>(
      `${API_URL}/api/ps-attributions/${id}`,
      request,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error updating PS attribution:", error);
    throw error;
  }
};

/**
 * Update PS attribution status only
 */
export const updatePSAttributionStatus = async (
  id: number,
  status: "Active" | "Inactive" | "Completed"
): Promise<PSAttribution> => {
  try {
    console.log("🔄 Calling PATCH /status endpoint:", { id, status });
    const response = await axios.patch<ApiResponse<PSAttribution>>(
      `${API_URL}/api/ps-attributions/${id}/status`,
      { status },
      { withCredentials: true }
    );
    console.log("✅ Status update successful:", response.data);
    return response.data.data;
  } catch (error) {
    console.error("❌ Status update failed:", {
      endpoint: `${API_URL}/api/ps-attributions/${id}/status`,
      payload: { status },
      error,
    });
    throw error;
  }
};

/**
 * Delete a PS attribution
 */
export const deletePSAttribution = async (id: number): Promise<void> => {
  try {
    await axios.delete<ApiResponse<void>>(
      `${API_URL}/api/ps-attributions/${id}`,
      { withCredentials: true }
    );
  } catch (error) {
    console.error("Error deleting PS attribution:", error);
    throw error;
  }
};

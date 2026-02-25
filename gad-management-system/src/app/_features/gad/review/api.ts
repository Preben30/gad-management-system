import axios from "axios";
import {
  Plan,
  ApiResponse,
  ApproveRequest,
  ReturnRequest,
  UpdateStatusRequest,
} from "./types";

const API_URL = import.meta.env.VITE_PUBLIC_API_URL;

// GET endpoints
export const fetchPendingPlans = async (): Promise<Plan[]> => {
  try {
    const response = await axios.get<ApiResponse<Plan[]>>(
      `${API_URL}/api/gad-plan-review/pending`,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error fetching pending plans:", error);
    throw error;
  }
};

export const fetchApprovedPlans = async (): Promise<Plan[]> => {
  try {
    const response = await axios.get<ApiResponse<Plan[]>>(
      `${API_URL}/api/gad-plan-review/approved`,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error fetching approved plans:", error);
    throw error;
  }
};

export const fetchReturnedPlans = async (): Promise<Plan[]> => {
  try {
    const response = await axios.get<ApiResponse<Plan[]>>(
      `${API_URL}/api/gad-plan-review/returned`,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error fetching returned plans:", error);
    throw error;
  }
};

export const fetchAllPlans = async (): Promise<Plan[]> => {
  try {
    const response = await axios.get<ApiResponse<Plan[]>>(
      `${API_URL}/api/gad-plan-review/all`,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error fetching all plans:", error);
    throw error;
  }
};

// POST endpoints
export const approvePlan = async (
  planId: number,
  approvedBy: number
): Promise<Plan> => {
  try {
    const response = await axios.post<ApiResponse<Plan>>(
      `${API_URL}/api/gad-plan-review/${planId}/approve`,
      { approvedBy } as ApproveRequest,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error approving plan:", error);
    throw error;
  }
};

export const returnPlanForImprovement = async (
  planId: number,
  feedback: string
): Promise<Plan> => {
  try {
    const response = await axios.post<ApiResponse<Plan>>(
      `${API_URL}/api/gad-plan-review/${planId}/return`,
      { feedback } as ReturnRequest,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error returning plan:", error);
    throw error;
  }
};

// PATCH endpoint
export const updatePlanStatus = async (
  planId: number,
  status: UpdateStatusRequest["status"],
  feedback?: string
): Promise<Plan> => {
  try {
    const response = await axios.patch<ApiResponse<Plan>>(
      `${API_URL}/api/gad-plan-review/${planId}/status`,
      { status, feedback } as UpdateStatusRequest,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error updating plan status:", error);
    throw error;
  }
};

// Helper function to get pending count
export const fetchPendingCount = async (): Promise<number> => {
  try {
    const plans = await fetchPendingPlans();
    return plans.length;
  } catch (error) {
    console.error("Error fetching pending count:", error);
    return 0;
  }
};

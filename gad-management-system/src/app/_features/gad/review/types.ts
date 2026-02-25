// Review types and interfaces aligned with backend API
export interface Plan {
  id: number;
  planName: string;
  description: string;
  year: number;
  status: "Draft" | "ForApproval" | "Approved" | "ReturnForImprovement";
  createdBy: string;
  createdAt: string;
  totalBudget: number;
  activityCount: number;
  feedback: string | null;
}

// API request/response types
export interface ApproveRequest {
  approvedBy: number;
}

export interface ReturnRequest {
  feedback: string;
}

export interface UpdateStatusRequest {
  status: "Draft" | "ForApproval" | "Approved" | "ReturnForImprovement";
  feedback?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export type ReviewAction = "approve" | "return";
export type ReviewTab = "pending" | "approved" | "returned" | "all";

import axios from "axios";
import {
  ApiResponse,
  ReportData,
  GenerateReportRequest,
  GenerateAnnualPlanRequest,
  GenerateAccomplishmentRequest,
  GenerateBudgetUtilizationRequest,
  GenerateQuarterlyProgressRequest,
  GenerateActivityImplementationRequest,
  AnnualPlanReportData,
  AccomplishmentReportData,
  BudgetUtilizationReportData,
  QuarterlyProgressReportData,
  ActivityImplementationReportData,
  ReportType,
  ReportHistory,
  ReportHistoryFilters,
  ReportStatistics,
  UpdateReportHistoryRequest,
} from "./types";

const API_URL = import.meta.env.VITE_PUBLIC_API_URL;

/**
 * Generate any type of report based on the specified report type and filters
 */
export const generateReport = async (
  request: GenerateReportRequest
): Promise<ReportData> => {
  try {
    const response = await axios.post<ApiResponse<ReportData>>(
      `${API_URL}/api/reports/generate`,
      request,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error generating report:", error);
    throw error;
  }
};

/**
 * Generate comprehensive annual GAD plan report with budget allocation
 */
export const generateAnnualPlanReport = async (
  request: GenerateAnnualPlanRequest
): Promise<AnnualPlanReportData> => {
  try {
    const response = await axios.post<ApiResponse<AnnualPlanReportData>>(
      `${API_URL}/api/reports/annual-plan`,
      request,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error generating annual plan report:", error);
    throw error;
  }
};

/**
 * Generate accomplishment report showing completed GAD activities
 */
export const generateAccomplishmentReport = async (
  request: GenerateAccomplishmentRequest
): Promise<AccomplishmentReportData> => {
  try {
    const response = await axios.post<ApiResponse<AccomplishmentReportData>>(
      `${API_URL}/api/reports/accomplishment`,
      request,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error generating accomplishment report:", error);
    throw error;
  }
};

/**
 * Generate budget utilization report showing budget allocation and spending
 */
export const generateBudgetUtilizationReport = async (
  request: GenerateBudgetUtilizationRequest
): Promise<BudgetUtilizationReportData> => {
  try {
    const response = await axios.post<ApiResponse<BudgetUtilizationReportData>>(
      `${API_URL}/api/reports/budget-utilization`,
      request,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error generating budget utilization report:", error);
    throw error;
  }
};

/**
 * Generate quarterly progress report for a specific quarter
 */
export const generateQuarterlyProgressReport = async (
  request: GenerateQuarterlyProgressRequest
): Promise<QuarterlyProgressReportData> => {
  try {
    const response = await axios.post<ApiResponse<QuarterlyProgressReportData>>(
      `${API_URL}/api/reports/quarterly-progress`,
      request,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error generating quarterly progress report:", error);
    throw error;
  }
};

/**
 * Generate activity implementation report with detailed implementation status
 */
export const generateActivityImplementationReport = async (
  request: GenerateActivityImplementationRequest
): Promise<ActivityImplementationReportData> => {
  try {
    const response = await axios.post<
      ApiResponse<ActivityImplementationReportData>
    >(`${API_URL}/api/reports/activity-implementation`, request, {
      withCredentials: true,
    });
    return response.data.data;
  } catch (error) {
    console.error("Error generating activity implementation report:", error);
    throw error;
  }
};

/**
 * Helper function to download report as a file
 * This function triggers a file download from the backend
 * @param reportType - Type of report
 * @param request - Report request parameters
 * @param filename - Name of the file to download
 * @param format - File format (excel, pdf, word)
 */
export const downloadReportFile = async (
  reportType: ReportType,
  request:
    | GenerateAnnualPlanRequest
    | GenerateAccomplishmentRequest
    | GenerateBudgetUtilizationRequest
    | GenerateQuarterlyProgressRequest
    | GenerateActivityImplementationRequest,
  filename: string,
  format: "excel" | "pdf" | "word"
) => {
  try {
    // Map report type to endpoint
    const endpointMap: Record<ReportType, string> = {
      annual_plan: `${API_URL}/api/reports/annual-plan/download`,
      accomplishment: `${API_URL}/api/reports/accomplishment/download`,
      budget_utilization: `${API_URL}/api/reports/budget-utilization/download`,
      quarterly_progress: `${API_URL}/api/reports/quarterly-progress/download`,
      activity_implementation: `${API_URL}/api/reports/activity-implementation/download`,
    };

    const endpoint = endpointMap[reportType];

    console.log(`Downloading ${reportType} report from:`, endpoint);
    console.log(
      "Request payload:",
      JSON.stringify({ ...request, format }, null, 2)
    );

    // For activity_implementation, try JSON endpoint first to get better error messages
    if (reportType === "activity_implementation") {
      console.log(
        "Testing JSON endpoint first for better error diagnostics..."
      );
      try {
        const jsonEndpoint = `${API_URL}/api/reports/activity-implementation`;
        const jsonResponse = await axios.post(jsonEndpoint, request, {
          withCredentials: true,
        });
        console.log("JSON endpoint test successful:", jsonResponse.data);
      } catch (jsonError: any) {
        console.error("JSON endpoint test failed:", {
          status: jsonError.response?.status,
          data: jsonError.response?.data,
          message: jsonError.message,
        });
        // If JSON endpoint fails, throw the error with details
        if (jsonError.response?.data) {
          throw jsonError;
        }
      }
    }

    const response = await axios.post(
      endpoint,
      { ...request, format },
      {
        withCredentials: true,
        responseType: "blob", // Important for file downloads
      }
    );

    console.log("Response received:", {
      status: response.status,
      contentType: response.headers["content-type"],
      size: response.data.size,
    });

    // Create blob from response
    const blob = new Blob([response.data], {
      type: response.headers["content-type"] || getContentType(format),
    });

    // Create download link
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${filename}.${getFileExtension(format)}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    console.log(
      `Report downloaded successfully: ${filename}.${getFileExtension(format)}`
    );
  } catch (error: any) {
    console.error("Error downloading report file:", error);

    // Special handling for blob response errors
    if (error?.response?.data instanceof Blob) {
      // Convert blob error to JSON
      try {
        const text = await error.response.data.text();
        const errorData = JSON.parse(text);
        console.error("Blob error data:", errorData);

        // Create a new error with the parsed data
        const newError: any = new Error(
          errorData.message || "Failed to download report"
        );
        newError.response = {
          ...error.response,
          data: errorData,
        };
        throw newError;
      } catch (parseError) {
        console.error("Could not parse blob error:", parseError);
      }
    }

    if (error?.response) {
      console.error("Response status:", error.response.status);
      console.error("Response data:", error.response.data);
      console.error("Response headers:", error.response.headers);
    }
    throw error;
  }
};

/**
 * Legacy function - downloads report data as JSON
 * Use downloadReportFile for proper Excel/PDF/Word downloads
 */
export const downloadReport = (
  data: ReportData,
  filename: string,
  _format: "excel" | "pdf" | "word" // Prefixed with _ to indicate intentionally unused
) => {
  // For now, download as JSON for debugging
  const dataStr = JSON.stringify(data, null, 2);
  const blob = new Blob([dataStr], { type: "application/json" });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${filename}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

/**
 * Get content type based on format
 */
const getContentType = (format: "excel" | "pdf" | "word"): string => {
  switch (format) {
    case "excel":
      return "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    case "pdf":
      return "application/pdf";
    case "word":
      return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    default:
      return "application/octet-stream";
  }
};

/**
 * Get file extension based on format
 */
const getFileExtension = (format: "excel" | "pdf" | "word"): string => {
  switch (format) {
    case "excel":
      return "xlsx";
    case "pdf":
      return "pdf";
    case "word":
      return "docx";
    default:
      return "bin";
  }
};

// ==================== Report History API ====================

/**
 * Get all report histories with optional filters
 */
export const getAllReportHistories = async (
  filters?: ReportHistoryFilters
): Promise<ReportHistory[]> => {
  try {
    const response = await axios.get<ApiResponse<ReportHistory[]>>(
      `${API_URL}/api/report-history`,
      {
        params: filters,
        withCredentials: true,
      }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error fetching report histories:", error);
    throw error;
  }
};

/**
 * Get a single report history by ID
 */
export const getReportHistoryById = async (
  id: number
): Promise<ReportHistory> => {
  try {
    const response = await axios.get<ApiResponse<ReportHistory>>(
      `${API_URL}/api/report-history/${id}`,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error fetching report history:", error);
    throw error;
  }
};

/**
 * Get current user's report histories
 */
export const getMyReportHistories = async (): Promise<ReportHistory[]> => {
  try {
    const response = await axios.get<ApiResponse<ReportHistory[]>>(
      `${API_URL}/api/report-history/my-reports`,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error fetching user report histories:", error);
    throw error;
  }
};

/**
 * Get report generation statistics
 */
export const getReportStatistics = async (
  userId?: number
): Promise<ReportStatistics> => {
  try {
    const response = await axios.get<ApiResponse<ReportStatistics>>(
      `${API_URL}/api/report-history/statistics`,
      {
        params: userId ? { userId } : undefined,
        withCredentials: true,
      }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error fetching report statistics:", error);
    throw error;
  }
};

/**
 * Update a report history record
 */
export const updateReportHistory = async (
  id: number,
  request: UpdateReportHistoryRequest
): Promise<ReportHistory> => {
  try {
    const response = await axios.put<ApiResponse<ReportHistory>>(
      `${API_URL}/api/report-history/${id}`,
      request,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error updating report history:", error);
    throw error;
  }
};

/**
 * Mark a report as downloaded
 */
export const markReportAsDownloaded = async (
  id: number
): Promise<ReportHistory> => {
  try {
    const response = await axios.patch<ApiResponse<ReportHistory>>(
      `${API_URL}/api/report-history/${id}/download`,
      {},
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error marking report as downloaded:", error);
    throw error;
  }
};

/**
 * Delete a report history record
 */
export const deleteReportHistory = async (id: number): Promise<void> => {
  try {
    await axios.delete<ApiResponse<void>>(
      `${API_URL}/api/report-history/${id}`,
      { withCredentials: true }
    );
  } catch (error) {
    console.error("Error deleting report history:", error);
    throw error;
  }
};

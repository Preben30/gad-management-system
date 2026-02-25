import axios from "axios";
import {
  ApiResponse,
  EventAttendance,
  RegisterEventRequest,
  MarkAttendanceRequest,
  UpdateAttendanceRequest,
} from "./types";

const API_URL = import.meta.env.VITE_PUBLIC_API_URL;

/**
 * Register for an event
 */
export const registerForEvent = async (
  request: RegisterEventRequest
): Promise<EventAttendance> => {
  try {
    const response = await axios.post<ApiResponse<EventAttendance>>(
      `${API_URL}/api/event-attendance/register`,
      request,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error registering for event:", error);
    throw error;
  }
};

/**
 * Mark attendance at event (creates PS Attribution automatically)
 */
export const markAttendance = async (
  request: MarkAttendanceRequest
): Promise<EventAttendance> => {
  try {
    console.log("Sending mark attendance request:", request);
    console.log("API URL:", `${API_URL}/api/event-attendance/mark`);

    const response = await axios.post<ApiResponse<EventAttendance>>(
      `${API_URL}/api/event-attendance/mark`,
      request,
      { withCredentials: true }
    );

    console.log("Mark attendance response:", response.data);
    return response.data.data;
  } catch (error) {
    console.error("Error marking attendance:", error);
    throw error;
  }
};

/**
 * Get my attendances/registrations
 */
export const getMyAttendances = async (): Promise<EventAttendance[]> => {
  try {
    console.log(
      "Fetching my attendances from:",
      `${API_URL}/api/event-attendance/my-attendances`
    );
    const response = await axios.get<ApiResponse<EventAttendance[]>>(
      `${API_URL}/api/event-attendance/my-attendances`,
      { withCredentials: true }
    );
    console.log("My attendances API response:", response.data);
    return response.data.data;
  } catch (error) {
    console.error("Error fetching my attendances:", error);
    throw error;
  }
};

/**
 * Get attendees for a specific event
 */
export const getEventAttendees = async (
  eventId: number
): Promise<EventAttendance[]> => {
  try {
    const response = await axios.get<ApiResponse<EventAttendance[]>>(
      `${API_URL}/api/event-attendance/event/${eventId}`,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error fetching event attendees:", error);
    throw error;
  }
};

/**
 * Update attendance record
 */
export const updateAttendance = async (
  id: number,
  request: UpdateAttendanceRequest
): Promise<EventAttendance> => {
  try {
    const response = await axios.put<ApiResponse<EventAttendance>>(
      `${API_URL}/api/event-attendance/${id}`,
      request,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error updating attendance:", error);
    throw error;
  }
};

/**
 * Cancel registration/attendance
 */
export const cancelAttendance = async (id: number): Promise<void> => {
  try {
    await axios.delete<ApiResponse<void>>(
      `${API_URL}/api/event-attendance/${id}`,
      { withCredentials: true }
    );
  } catch (error) {
    console.error("Error cancelling attendance:", error);
    throw error;
  }
};

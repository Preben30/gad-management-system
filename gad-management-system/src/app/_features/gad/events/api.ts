import axios from "axios";
import {
  ApiResponse,
  Event,
  CreateEventRequest,
  UpdateEventRequest,
  EventFilters,
  EventStatistics,
  EventStatus,
} from "./types";

const API_URL = import.meta.env.VITE_PUBLIC_API_URL;

/**
 * Get all events with optional filters
 */
export const getAllEvents = async (
  filters?: EventFilters
): Promise<Event[]> => {
  try {
    console.log("Fetching events with filters:", filters);
    const response = await axios.get<ApiResponse<Event[]>>(
      `${API_URL}/api/events`,
      {
        params: filters,
        withCredentials: true,
      }
    );
    console.log("Events API response:", response.data.data);
    return response.data.data;
  } catch (error) {
    console.error("Error fetching events:", error);
    throw error;
  }
};

/**
 * Get a single event by ID
 */
export const getEventById = async (id: number): Promise<Event> => {
  try {
    const response = await axios.get<ApiResponse<Event>>(
      `${API_URL}/api/events/${id}`,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error fetching event:", error);
    throw error;
  }
};

/**
 * Get event statistics
 */
export const getEventStatistics = async (): Promise<EventStatistics> => {
  try {
    const response = await axios.get<ApiResponse<EventStatistics>>(
      `${API_URL}/api/events/statistics`,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error fetching event statistics:", error);
    throw error;
  }
};

/**
 * Create a new event
 */
export const createEvent = async (
  request: CreateEventRequest
): Promise<Event> => {
  try {
    const response = await axios.post<ApiResponse<Event>>(
      `${API_URL}/api/events`,
      request,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error creating event:", error);
    throw error;
  }
};

/**
 * Update an existing event
 */
export const updateEvent = async (
  id: number,
  request: UpdateEventRequest
): Promise<Event> => {
  try {
    const response = await axios.put<ApiResponse<Event>>(
      `${API_URL}/api/events/${id}`,
      request,
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error updating event:", error);
    throw error;
  }
};

/**
 * Update event status only
 */
export const updateEventStatus = async (
  id: number,
  status: EventStatus
): Promise<Event> => {
  try {
    const response = await axios.patch<ApiResponse<Event>>(
      `${API_URL}/api/events/${id}/status`,
      { status },
      { withCredentials: true }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error updating event status:", error);
    throw error;
  }
};

/**
 * Delete an event
 */
export const deleteEvent = async (id: number): Promise<void> => {
  try {
    await axios.delete<ApiResponse<void>>(`${API_URL}/api/events/${id}`, {
      withCredentials: true,
    });
  } catch (error) {
    console.error("Error deleting event:", error);
    throw error;
  }
};

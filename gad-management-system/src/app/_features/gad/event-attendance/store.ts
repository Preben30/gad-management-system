import { create } from "zustand";
import {
  EventAttendance,
  RegisterEventRequest,
  MarkAttendanceRequest,
  UpdateAttendanceRequest,
} from "./types";
import * as api from "./api";

interface EventAttendanceStore {
  // State
  myAttendances: EventAttendance[];
  eventAttendees: EventAttendance[];
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchMyAttendances: () => Promise<void>;
  fetchEventAttendees: (eventId: number) => Promise<void>;
  registerForEvent: (data: RegisterEventRequest) => Promise<EventAttendance>;
  markAttendance: (data: MarkAttendanceRequest) => Promise<EventAttendance>;
  updateAttendance: (
    id: number,
    data: UpdateAttendanceRequest
  ) => Promise<EventAttendance>;
  cancelAttendance: (id: number) => Promise<void>;
  clearError: () => void;
}

export const useEventAttendanceStore = create<EventAttendanceStore>((set) => ({
  // Initial State
  myAttendances: [],
  eventAttendees: [],
  isLoading: false,
  error: null,

  // Fetch my attendances
  fetchMyAttendances: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.getMyAttendances();
      set({ myAttendances: data, isLoading: false });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || "Failed to fetch attendances",
        isLoading: false,
      });
      throw error;
    }
  },

  // Fetch event attendees
  fetchEventAttendees: async (eventId: number) => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.getEventAttendees(eventId);
      set({ eventAttendees: data, isLoading: false });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || "Failed to fetch attendees",
        isLoading: false,
      });
      throw error;
    }
  },

  // Register for event
  registerForEvent: async (data: RegisterEventRequest) => {
    set({ isLoading: true, error: null });
    try {
      const newAttendance = await api.registerForEvent(data);
      set((state) => ({
        myAttendances: [...state.myAttendances, newAttendance],
        isLoading: false,
      }));
      return newAttendance;
    } catch (error: any) {
      set({
        error: error.response?.data?.message || "Failed to register for event",
        isLoading: false,
      });
      throw error;
    }
  },

  // Mark attendance
  markAttendance: async (data: MarkAttendanceRequest) => {
    set({ isLoading: true, error: null });
    try {
      const updatedAttendance = await api.markAttendance(data);
      set((state) => ({
        myAttendances: state.myAttendances.map((att) =>
          att.id === updatedAttendance.id ? updatedAttendance : att
        ),
        isLoading: false,
      }));
      return updatedAttendance;
    } catch (error: any) {
      set({
        error: error.response?.data?.message || "Failed to mark attendance",
        isLoading: false,
      });
      throw error;
    }
  },

  // Update attendance
  updateAttendance: async (id: number, data: UpdateAttendanceRequest) => {
    set({ isLoading: true, error: null });
    try {
      const updatedAttendance = await api.updateAttendance(id, data);
      set((state) => ({
        myAttendances: state.myAttendances.map((att) =>
          att.id === id ? updatedAttendance : att
        ),
        eventAttendees: state.eventAttendees.map((att) =>
          att.id === id ? updatedAttendance : att
        ),
        isLoading: false,
      }));
      return updatedAttendance;
    } catch (error: any) {
      set({
        error: error.response?.data?.message || "Failed to update attendance",
        isLoading: false,
      });
      throw error;
    }
  },

  // Cancel attendance
  cancelAttendance: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      await api.cancelAttendance(id);
      set((state) => ({
        myAttendances: state.myAttendances.filter((att) => att.id !== id),
        eventAttendees: state.eventAttendees.filter((att) => att.id !== id),
        isLoading: false,
      }));
    } catch (error: any) {
      set({
        error: error.response?.data?.message || "Failed to cancel attendance",
        isLoading: false,
      });
      throw error;
    }
  },

  // Clear error
  clearError: () => {
    set({ error: null });
  },
}));

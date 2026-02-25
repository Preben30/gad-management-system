import { create } from "zustand";
import {
  Event,
  EventStatistics,
  EventFilters,
  CreateEventRequest,
  UpdateEventRequest,
} from "./types";
import * as api from "./api";

interface EventStore {
  // State
  events: Event[];
  statistics: EventStatistics | null;
  selectedEvent: Event | null;
  filters: EventFilters;
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchEvents: (filters?: EventFilters) => Promise<void>;
  fetchStatistics: () => Promise<void>;
  fetchById: (id: number) => Promise<void>;
  createEvent: (data: CreateEventRequest) => Promise<Event>;
  updateEvent: (id: number, data: UpdateEventRequest) => Promise<Event>;
  updateStatus: (id: number, status: string) => Promise<void>;
  deleteEvent: (id: number) => Promise<void>;
  setFilters: (filters: EventFilters) => void;
  setSelectedEvent: (event: Event | null) => void;
  clearError: () => void;
}

export const useEventStore = create<EventStore>((set, get) => ({
  // Initial State
  events: [],
  statistics: null,
  selectedEvent: null,
  filters: {},
  isLoading: false,
  error: null,

  // Fetch all events
  fetchEvents: async (filters?: EventFilters) => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.getAllEvents(filters);
      set({ events: data, isLoading: false });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || "Failed to fetch events",
        isLoading: false,
      });
      throw error;
    }
  },

  // Fetch statistics
  fetchStatistics: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.getEventStatistics();
      set({ statistics: data, isLoading: false });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || "Failed to fetch statistics",
        isLoading: false,
      });
      throw error;
    }
  },

  // Fetch by ID
  fetchById: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.getEventById(id);
      set({ selectedEvent: data, isLoading: false });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || "Failed to fetch event",
        isLoading: false,
      });
      throw error;
    }
  },

  // Create event
  createEvent: async (data: CreateEventRequest) => {
    set({ isLoading: true, error: null });
    try {
      const newEvent = await api.createEvent(data);
      set((state) => ({
        events: [...state.events, newEvent],
        isLoading: false,
      }));
      // Refresh statistics
      get().fetchStatistics();
      return newEvent;
    } catch (error: any) {
      set({
        error: error.response?.data?.message || "Failed to create event",
        isLoading: false,
      });
      throw error;
    }
  },

  // Update event
  updateEvent: async (id: number, data: UpdateEventRequest) => {
    set({ isLoading: true, error: null });
    try {
      const updatedEvent = await api.updateEvent(id, data);
      set((state) => ({
        events: state.events.map((event) =>
          event.id === id ? updatedEvent : event
        ),
        selectedEvent:
          state.selectedEvent?.id === id ? updatedEvent : state.selectedEvent,
        isLoading: false,
      }));
      // Refresh statistics
      get().fetchStatistics();
      return updatedEvent;
    } catch (error: any) {
      set({
        error: error.response?.data?.message || "Failed to update event",
        isLoading: false,
      });
      throw error;
    }
  },

  // Update status
  updateStatus: async (id: number, status: string) => {
    set({ isLoading: true, error: null });
    try {
      const updatedEvent = await api.updateEventStatus(id, status as any);
      set((state) => ({
        events: state.events.map((event) =>
          event.id === id ? updatedEvent : event
        ),
        selectedEvent:
          state.selectedEvent?.id === id ? updatedEvent : state.selectedEvent,
        isLoading: false,
      }));
      get().fetchStatistics();
    } catch (error: any) {
      set({
        error: error.response?.data?.message || "Failed to update status",
        isLoading: false,
      });
      throw error;
    }
  },

  // Delete event
  deleteEvent: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      await api.deleteEvent(id);
      set((state) => ({
        events: state.events.filter((event) => event.id !== id),
        selectedEvent:
          state.selectedEvent?.id === id ? null : state.selectedEvent,
        isLoading: false,
      }));
      // Refresh statistics
      get().fetchStatistics();
    } catch (error: any) {
      set({
        error: error.response?.data?.message || "Failed to delete event",
        isLoading: false,
      });
      throw error;
    }
  },

  // Set filters
  setFilters: (filters: EventFilters) => {
    set({ filters });
    get().fetchEvents(filters);
  },

  // Set selected event
  setSelectedEvent: (event: Event | null) => {
    set({ selectedEvent: event });
  },

  // Clear error
  clearError: () => {
    set({ error: null });
  },
}));

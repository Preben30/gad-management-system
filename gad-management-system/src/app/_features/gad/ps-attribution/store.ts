import { create } from "zustand";
import {
  PSAttribution,
  PSAttributionStatistics,
  PSAttributionFilters,
  CreatePSAttributionRequest,
  UpdatePSAttributionRequest,
} from "./types";
import * as api from "./api";

interface PSAttributionStore {
  // State
  attributions: PSAttribution[];
  statistics: PSAttributionStatistics | null;
  selectedAttribution: PSAttribution | null;
  filters: PSAttributionFilters;
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchAttributions: (filters?: PSAttributionFilters) => Promise<void>;
  fetchStatistics: () => Promise<void>;
  fetchById: (id: number) => Promise<void>;
  fetchByPersonnel: (personnelId: number) => Promise<void>;
  fetchByActivity: (activityId: number) => Promise<void>;
  createAttribution: (
    data: CreatePSAttributionRequest
  ) => Promise<PSAttribution>;
  updateAttribution: (
    id: number,
    data: UpdatePSAttributionRequest
  ) => Promise<PSAttribution>;
  deleteAttribution: (id: number) => Promise<void>;
  setFilters: (filters: PSAttributionFilters) => void;
  setSelectedAttribution: (attribution: PSAttribution | null) => void;
  clearError: () => void;
}

export const usePSAttributionStore = create<PSAttributionStore>((set, get) => ({
  // Initial State
  attributions: [],
  statistics: null,
  selectedAttribution: null,
  filters: {},
  isLoading: false,
  error: null,

  // Fetch all attributions
  fetchAttributions: async (filters?: PSAttributionFilters) => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.getAllPSAttributions(filters);
      set({ attributions: data, isLoading: false });
    } catch (error: any) {
      set({
        error:
          error.response?.data?.message || "Failed to fetch PS attributions",
        isLoading: false,
      });
      throw error;
    }
  },

  // Fetch statistics
  fetchStatistics: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.getPSAttributionStatistics();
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
      const data = await api.getPSAttributionById(id);
      set({ selectedAttribution: data, isLoading: false });
    } catch (error: any) {
      set({
        error:
          error.response?.data?.message || "Failed to fetch PS attribution",
        isLoading: false,
      });
      throw error;
    }
  },

  // Fetch by personnel
  fetchByPersonnel: async (personnelId: number) => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.getPSAttributionsByPersonnel(personnelId);
      set({ attributions: data, isLoading: false });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || "Failed to fetch attributions",
        isLoading: false,
      });
      throw error;
    }
  },

  // Fetch by activity
  fetchByActivity: async (activityId: number) => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.getPSAttributionsByActivity(activityId);
      set({ attributions: data, isLoading: false });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || "Failed to fetch attributions",
        isLoading: false,
      });
      throw error;
    }
  },

  // Create attribution
  createAttribution: async (data: CreatePSAttributionRequest) => {
    set({ isLoading: true, error: null });
    try {
      const newAttribution = await api.createPSAttribution(data);
      set((state) => ({
        attributions: [...state.attributions, newAttribution],
        isLoading: false,
      }));
      // Refresh statistics
      get().fetchStatistics();
      return newAttribution;
    } catch (error: any) {
      set({
        error:
          error.response?.data?.message || "Failed to create PS attribution",
        isLoading: false,
      });
      throw error;
    }
  },

  // Update attribution
  updateAttribution: async (id: number, data: UpdatePSAttributionRequest) => {
    set({ isLoading: true, error: null });
    try {
      const updatedAttribution = await api.updatePSAttribution(id, data);
      set((state) => ({
        attributions: state.attributions.map((attr) =>
          attr.id === id ? updatedAttribution : attr
        ),
        selectedAttribution:
          state.selectedAttribution?.id === id
            ? updatedAttribution
            : state.selectedAttribution,
        isLoading: false,
      }));
      // Refresh statistics
      get().fetchStatistics();
      return updatedAttribution;
    } catch (error: any) {
      set({
        error:
          error.response?.data?.message || "Failed to update PS attribution",
        isLoading: false,
      });
      throw error;
    }
  },

  // Delete attribution
  deleteAttribution: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      await api.deletePSAttribution(id);
      set((state) => ({
        attributions: state.attributions.filter((attr) => attr.id !== id),
        selectedAttribution:
          state.selectedAttribution?.id === id
            ? null
            : state.selectedAttribution,
        isLoading: false,
      }));
      // Refresh statistics
      get().fetchStatistics();
    } catch (error: any) {
      set({
        error:
          error.response?.data?.message || "Failed to delete PS attribution",
        isLoading: false,
      });
      throw error;
    }
  },

  // Set filters
  setFilters: (filters: PSAttributionFilters) => {
    set({ filters });
    get().fetchAttributions(filters);
  },

  // Set selected attribution
  setSelectedAttribution: (attribution: PSAttribution | null) => {
    set({ selectedAttribution: attribution });
  },

  // Clear error
  clearError: () => {
    set({ error: null });
  },
}));

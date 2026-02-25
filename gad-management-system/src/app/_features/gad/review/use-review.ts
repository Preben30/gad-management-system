import { useState, useEffect } from "react";
import axios from "axios";
import { Plan, ReviewAction } from "./types";
import {
  fetchPendingPlans,
  fetchApprovedPlans,
  fetchReturnedPlans,
  fetchAllPlans,
  approvePlan,
  returnPlanForImprovement,
} from "./api";

interface AuthInfo {
  user_id: number;
  full_name: string;
  role_name: string;
}

export const useReview = () => {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [reviewAction, setReviewAction] = useState<ReviewAction | null>(null);
  const [comments, setComments] = useState("");
  const [activeTab, setActiveTab] = useState<
    "pending" | "approved" | "returned" | "all"
  >("pending");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);

  // Fetch user info from auth cookie
  useEffect(() => {
    const fetchAuthInfo = async () => {
      try {
        const response = await axios.get<{
          success: boolean;
          message: string;
          data: AuthInfo;
        }>(`${import.meta.env.VITE_PUBLIC_API_URL}/api/auth/info`, {
          withCredentials: true,
        });
        if (response.data.success) {
          setUserId(response.data.data.user_id);
        }
      } catch (error) {
        console.error("Error fetching auth info:", error);
      }
    };

    fetchAuthInfo();
  }, []);

  // Fetch plans based on active tab
  const fetchPlans = async () => {
    setIsLoading(true);
    setError(null);

    try {
      let data: Plan[] = [];

      switch (activeTab) {
        case "pending":
          data = await fetchPendingPlans();
          break;
        case "approved":
          data = await fetchApprovedPlans();
          break;
        case "returned":
          data = await fetchReturnedPlans();
          break;
        case "all":
          data = await fetchAllPlans();
          break;
      }

      setPlans(data);
    } catch (err) {
      setError("Failed to fetch plans. Please try again.");
      console.error("Error fetching plans:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch plans when tab changes
  useEffect(() => {
    fetchPlans();
  }, [activeTab]);

  const handleReview = (plan: Plan, action: ReviewAction) => {
    setSelectedPlan(plan);
    setReviewAction(action);
    setComments("");
    setReviewDialogOpen(true);
  };

  const handleSubmitReview = async () => {
    if (!selectedPlan || !reviewAction) return false;

    setIsSubmitting(true);

    try {
      if (reviewAction === "approve") {
        await approvePlan(selectedPlan.id, userId!);
      } else {
        if (!comments.trim()) {
          alert("Please provide feedback for returning the plan.");
          setIsSubmitting(false);
          return false;
        }
        await returnPlanForImprovement(selectedPlan.id, comments);
      }

      // Reset state
      setReviewDialogOpen(false);
      setSelectedPlan(null);
      setReviewAction(null);
      setComments("");

      // Refresh the plans list
      await fetchPlans();

      return true;
    } catch (error) {
      console.error("Failed to submit review:", error);
      alert("Failed to submit review. Please try again.");
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const closeReviewDialog = () => {
    setReviewDialogOpen(false);
    setSelectedPlan(null);
    setReviewAction(null);
    setComments("");
  };

  return {
    plans,
    isLoading,
    error,
    selectedPlan,
    reviewDialogOpen,
    reviewAction,
    comments,
    activeTab,
    isSubmitting,
    setComments,
    setActiveTab,
    handleReview,
    handleSubmitReview,
    closeReviewDialog,
    refetchPlans: fetchPlans,
  };
};

import { Plan } from "./types";

// Get counts by status
export const getStatusCounts = (plans: Plan[]) => {
  return {
    pending: plans.filter((p) => p.status === "ForApproval").length,
    approved: plans.filter((p) => p.status === "Approved").length,
    returned: plans.filter((p) => p.status === "ReturnForImprovement").length,
  };
};

// Filter plans by tab
export const filterPlansByTab = (
  plans: Plan[],
  tab: "pending" | "approved" | "returned" | "all"
): Plan[] => {
  if (tab === "pending") return plans.filter((p) => p.status === "ForApproval");
  if (tab === "approved") return plans.filter((p) => p.status === "Approved");
  if (tab === "returned")
    return plans.filter((p) => p.status === "ReturnForImprovement");
  return plans;
};

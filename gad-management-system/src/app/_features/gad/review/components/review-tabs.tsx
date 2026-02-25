import { Clock, CheckCircle, XCircle } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plan, ReviewAction } from "../types";
import { PlanCard } from "./plan-card";
import { EmptyPlanState } from "./empty-plan-state";

interface ReviewTabsProps {
  activeTab: "pending" | "approved" | "returned" | "all";
  onTabChange: (tab: "pending" | "approved" | "returned" | "all") => void;
  filteredPlans: Plan[];
  pendingCount: number;
  approvedCount: number;
  returnedCount: number;
  onViewPlan: (planId: number) => void;
  onReview: (plan: Plan, action: ReviewAction) => void;
}

export const ReviewTabs = ({
  activeTab,
  onTabChange,
  filteredPlans,
  pendingCount,
  approvedCount,
  returnedCount,
  onViewPlan,
  onReview,
}: ReviewTabsProps) => {
  const handleTabChange = (value: string) => {
    onTabChange(value as "pending" | "approved" | "returned" | "all");
  };

  return (
    <Tabs value={activeTab} onValueChange={handleTabChange}>
      <TabsList className="mb-4">
        <TabsTrigger value="pending" className="gap-2">
          <Clock className="h-4 w-4" />
          Pending ({pendingCount})
        </TabsTrigger>
        <TabsTrigger value="approved" className="gap-2">
          <CheckCircle className="h-4 w-4" />
          Approved ({approvedCount})
        </TabsTrigger>
        <TabsTrigger value="returned" className="gap-2">
          <XCircle className="h-4 w-4" />
          Returned ({returnedCount})
        </TabsTrigger>
        <TabsTrigger value="all">All Plans</TabsTrigger>
      </TabsList>

      <TabsContent value={activeTab} className="space-y-4">
        {filteredPlans.length === 0 ? (
          <EmptyPlanState />
        ) : (
          filteredPlans.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              onViewPlan={onViewPlan}
              onReview={onReview}
            />
          ))
        )}
      </TabsContent>
    </Tabs>
  );
};

import {
  TrendingUp,
  TrendingDown,
  AlertCircle,
  CheckCircle,
  Banknote,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";
import axios from "axios";

interface BudgetSummaryProps {
  planId: number | string;
  // optional override for total budget (if caller already has it)
  totalBudget?: number;
}

export function BudgetSummary({
  planId,
  totalBudget: totalBudgetProp,
}: BudgetSummaryProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [totalBudget, setTotalBudget] = useState<number | undefined>(
    totalBudgetProp
  );
  const [allocatedBudget, setAllocatedBudget] = useState<number>(0);
  const [activitiesCount, setActivitiesCount] = useState<number>(0);

  useEffect(() => {
    let mounted = true;
    const fetchData = async () => {
      setIsLoading(true);
      try {
        // fetch activities for this plan
        const activitiesRes = await axios.get(
          `${
            import.meta.env.VITE_PUBLIC_API_URL
          }/api/gad-activities/gad-plan/${planId}`,
          { withCredentials: true }
        );

        const activities = (activitiesRes?.data?.data as any[]) || [];
        if (!mounted) return;

        const budgets = activities.map((a) => Number(a?.budget ?? 0));
        const allocated = budgets.reduce((s, v) => s + (isNaN(v) ? 0 : v), 0);
        setAllocatedBudget(allocated);
        setActivitiesCount(activities.length);

        // If caller didn't provide totalBudget, try fetching plan detail
        if (totalBudgetProp == null) {
          try {
            const planRes = await axios.get(
              `${import.meta.env.VITE_PUBLIC_API_URL}/api/gad-plans/${planId}`,
              { withCredentials: true }
            );
            const planData = planRes?.data?.data;

            // Get total amount from gadBudgetPlans array
            if (
              planData?.gadBudgetPlans &&
              Array.isArray(planData.gadBudgetPlans) &&
              planData.gadBudgetPlans.length > 0
            ) {
              const budgetPlan = planData.gadBudgetPlans[0];
              if (typeof budgetPlan.totalAmount === "number") {
                setTotalBudget(budgetPlan.totalAmount);
              } else {
                // fallback to allocatedBudget
                setTotalBudget(allocated);
              }
            } else {
              // fallback to allocatedBudget
              setTotalBudget(allocated);
            }
          } catch (e) {
            // fallback to allocatedBudget if plan fetch fails
            setTotalBudget(allocated);
          }
        }
      } catch (error) {
        console.error("Failed to fetch activities for budget summary:", error);
      } finally {
        if (mounted) setIsLoading(false);
      }
    };

    fetchData();
    return () => {
      mounted = false;
    };
  }, [planId]);

  // If totalBudget still undefined, treat it as allocatedBudget to avoid NaN
  const effectiveTotal = totalBudget ?? allocatedBudget;
  const remainingBudget = effectiveTotal - allocatedBudget;
  const utilizationPercent =
    effectiveTotal > 0 ? (allocatedBudget / effectiveTotal) * 100 : 0;
  const averageBudgetPerActivity =
    activitiesCount > 0 ? allocatedBudget / activitiesCount : 0;

  const getUtilizationStatus = () => {
    if (utilizationPercent >= 100)
      return {
        label: "Over Budget",
        variant: "destructive" as const,
        icon: AlertCircle,
      };
    if (utilizationPercent >= 90)
      return {
        label: "Near Limit",
        variant: "default" as const,
        icon: TrendingUp,
      };
    if (utilizationPercent >= 70)
      return {
        label: "On Track",
        variant: "default" as const,
        icon: CheckCircle,
      };
    return {
      label: "Under Utilized",
      variant: "secondary" as const,
      icon: TrendingDown,
    };
  };

  const status = getUtilizationStatus();
  const StatusIcon = status.icon;

  if (isLoading) {
    return (
      <Card className="mb-6">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Banknote className="h-5 w-5" />
            Budget Summary
          </CardTitle>
          <CardDescription>Loading budget summary...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="mb-6">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              <Banknote className="h-5 w-5" />
              Budget Summary
            </CardTitle>
            <CardDescription>
              Plan ID: {planId} • {activitiesCount} Activities
            </CardDescription>
          </div>
          <Badge variant={status.variant} className="gap-1">
            <StatusIcon className="h-3 w-3" />
            {status.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">Total Budget</div>
            <div className="text-2xl font-bold">
              ₱{effectiveTotal.toLocaleString()}
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">Allocated</div>
            <div className="text-2xl font-bold text-blue-600">
              ₱{allocatedBudget.toLocaleString()}
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">Remaining</div>
            <div
              className={`text-2xl font-bold ${
                remainingBudget < 0 ? "text-red-600" : "text-green-600"
              }`}
            >
              ₱{Math.abs(remainingBudget).toLocaleString()}
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">
              Avg per Activity
            </div>
            <div className="text-2xl font-bold text-purple-600">
              PHP{" "}
              {averageBudgetPerActivity.toLocaleString(undefined, {
                maximumFractionDigits: 0,
              })}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Budget Utilization</span>
            <span className="font-medium">
              {utilizationPercent.toFixed(1)}%
            </span>
          </div>
          <Progress
            value={Math.min(utilizationPercent, 100)}
            className={`h-2 ${utilizationPercent >= 100 ? "bg-red-100" : ""}`}
          />
          {utilizationPercent >= 100 && (
            <div className="flex items-center gap-2 text-xs text-red-600 mt-2">
              <AlertCircle className="h-3 w-3" />
              Budget exceeded by PHP{" "}
              {Math.abs(remainingBudget).toLocaleString()}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

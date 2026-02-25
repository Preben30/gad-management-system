import { formatDistanceToNow } from "date-fns";
import {
  User,
  Calendar,
  Banknote,
  FileText,
  Eye,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Plan, ReviewAction } from "../types";
import { PlanStatusBadge } from "./plan-status-badge";

interface PlanCardProps {
  plan: Plan;
  onViewPlan: (planId: number) => void;
  onReview: (plan: Plan, action: ReviewAction) => void;
}

export const PlanCard = ({ plan, onViewPlan, onReview }: PlanCardProps) => {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <CardTitle className="text-lg">{plan.planName}</CardTitle>
              <PlanStatusBadge status={plan.status} />
            </div>
            <CardDescription>{plan.description}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          <div className="flex items-center gap-2 text-sm">
            <User className="h-4 w-4 text-muted-foreground" />
            <div>
              <div className="font-medium">Created by</div>
              <div className="text-muted-foreground">{plan.createdBy}</div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <div>
              <div className="font-medium">Created</div>
              <div className="text-muted-foreground">
                {formatDistanceToNow(new Date(plan.createdAt), {
                  addSuffix: true,
                })}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <Banknote className="h-4 w-4 text-muted-foreground" />
            <div>
              <div className="font-medium">Total Budget</div>
              <div className="text-muted-foreground">
                ₱{plan.totalBudget.toLocaleString()}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <FileText className="h-4 w-4 text-muted-foreground" />
            <div>
              <div className="font-medium">Activities</div>
              <div className="text-muted-foreground">
                {plan.activityCount} activities
              </div>
            </div>
          </div>
        </div>

        {plan.feedback && (
          <div className="mb-4 p-3 bg-muted rounded-lg">
            <div className="text-sm font-medium mb-1">Feedback:</div>
            <div className="text-sm text-muted-foreground">{plan.feedback}</div>
          </div>
        )}

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onViewPlan(plan.id)}
          >
            <Eye className="mr-2 h-4 w-4" />
            View Details
          </Button>

          {plan.status === "ForApproval" && (
            <>
              <Button
                variant="default"
                size="sm"
                onClick={() => onReview(plan, "approve")}
              >
                <CheckCircle className="mr-2 h-4 w-4" />
                Approve
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => onReview(plan, "return")}
              >
                <XCircle className="mr-2 h-4 w-4" />
                Return for Improvement
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

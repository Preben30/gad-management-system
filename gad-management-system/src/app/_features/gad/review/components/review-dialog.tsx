import { CheckCircle, MessageSquare, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Plan, ReviewAction } from "../types";

interface ReviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedPlan: Plan | null;
  reviewAction: ReviewAction | null;
  comments: string;
  onCommentsChange: (value: string) => void;
  onSubmit: () => Promise<boolean>;
  isSubmitting?: boolean;
}

export const ReviewDialog = ({
  open,
  onOpenChange,
  selectedPlan,
  reviewAction,
  comments,
  onCommentsChange,
  onSubmit,
  isSubmitting = false,
}: ReviewDialogProps) => {
  const handleSubmit = async () => {
    const success = await onSubmit();
    if (success) {
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {reviewAction === "approve"
              ? "Approve Plan"
              : "Return for Improvement"}
          </DialogTitle>
          <DialogDescription>
            {reviewAction === "approve"
              ? "Approving this plan will allow it to proceed to implementation."
              : "Returning this plan will require the creator to make improvements before resubmission."}
          </DialogDescription>
        </DialogHeader>

        {selectedPlan && (
          <div className="space-y-4">
            <div className="rounded-lg border p-3 bg-muted/50">
              <div className="font-medium mb-1">{selectedPlan.planName}</div>
              <div className="text-sm text-muted-foreground">
                Created by: {selectedPlan.createdBy}
              </div>
              <div className="text-sm text-muted-foreground">
                Budget: PHP {selectedPlan.totalBudget.toLocaleString()}
              </div>
            </div>

            <div className="space-y-2">
              <Label>
                Comments / Feedback
                {reviewAction === "return" && (
                  <span className="text-red-600"> *</span>
                )}
              </Label>
              <Textarea
                placeholder={
                  reviewAction === "approve"
                    ? "Add any comments or recommendations (optional)"
                    : "Please provide specific feedback on what needs improvement (required)"
                }
                value={comments}
                onChange={(e) => onCommentsChange(e.target.value)}
                className="min-h-[100px]"
                disabled={isSubmitting}
              />
              {reviewAction === "return" && (
                <p className="text-xs text-muted-foreground">
                  Be specific about what needs to be improved so the creator can
                  address your concerns.
                </p>
              )}
            </div>
          </div>
        )}

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={
              isSubmitting || (reviewAction === "return" && !comments.trim())
            }
            variant={reviewAction === "approve" ? "default" : "destructive"}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : reviewAction === "approve" ? (
              <>
                <CheckCircle className="mr-2 h-4 w-4" />
                Approve Plan
              </>
            ) : (
              <>
                <MessageSquare className="mr-2 h-4 w-4" />
                Submit Feedback
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

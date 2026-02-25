import { useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  ReviewSummaryCards,
  ReviewTabs,
  ReviewDialog,
  useReview,
} from "@/app/_features/gad/review";

const Review = () => {
  const navigate = useNavigate();

  const {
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
    refetchPlans,
  } = useReview();

  // Calculate counts based on status
  const pendingCount = plans.filter((p) => p.status === "ForApproval").length;
  const approvedCount = plans.filter((p) => p.status === "Approved").length;
  const returnedCount = plans.filter(
    (p) => p.status === "ReturnForImprovement"
  ).length;

  const handleViewPlan = (planId: number) => {
    navigate(`/gad/plans/${planId}/activities`);
  };

  return (
    <div className="container mx-auto">
      <div className="my-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate("/gad/plans")}
          className="gap-2"
        >
          <ArrowLeft size={16} />
          Back to Plans
        </Button>
      </div>

      <div className="my-4">
        <div className="flex flex-col gap-2 mb-6">
          <h1 className="text-2xl font-bold text-primary">
            Plan Review & Approval
          </h1>
          <p className="text-muted-foreground">
            Review and approve GAD plans submitted for approval
          </p>
        </div>

        {error && (
          <Card className="mb-4 border-destructive">
            <CardContent className="flex items-center justify-between p-4">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-destructive" />
                <span className="text-sm text-destructive">{error}</span>
              </div>
              <Button variant="outline" size="sm" onClick={refetchPlans}>
                Retry
              </Button>
            </CardContent>
          </Card>
        )}

        <ReviewSummaryCards
          pendingCount={activeTab === "pending" ? plans.length : pendingCount}
          approvedCount={
            activeTab === "approved" ? plans.length : approvedCount
          }
          returnedCount={
            activeTab === "returned" ? plans.length : returnedCount
          }
        />

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <ReviewTabs
            activeTab={activeTab}
            onTabChange={setActiveTab}
            filteredPlans={plans}
            pendingCount={pendingCount}
            approvedCount={approvedCount}
            returnedCount={returnedCount}
            onViewPlan={handleViewPlan}
            onReview={handleReview}
          />
        )}
      </div>

      <ReviewDialog
        open={reviewDialogOpen}
        onOpenChange={closeReviewDialog}
        selectedPlan={selectedPlan}
        reviewAction={reviewAction}
        comments={comments}
        onCommentsChange={setComments}
        onSubmit={handleSubmitReview}
        isSubmitting={isSubmitting}
      />
    </div>
  );
};

export default Review;

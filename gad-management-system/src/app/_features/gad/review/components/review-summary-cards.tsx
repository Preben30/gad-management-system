import { Clock, CheckCircle, XCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ReviewSummaryCardsProps {
  pendingCount: number;
  approvedCount: number;
  returnedCount: number;
}

export const ReviewSummaryCards = ({
  pendingCount,
  approvedCount,
  returnedCount,
}: ReviewSummaryCardsProps) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Clock className="h-4 w-4 text-orange-600" />
            Pending Review
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">{pendingCount}</div>
          <p className="text-xs text-muted-foreground mt-1">
            Plans awaiting approval
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-green-600" />
            Approved
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">{approvedCount}</div>
          <p className="text-xs text-muted-foreground mt-1">
            Plans approved this month
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <XCircle className="h-4 w-4 text-red-600" />
            Returned
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">{returnedCount}</div>
          <p className="text-xs text-muted-foreground mt-1">
            Plans returned for improvement
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

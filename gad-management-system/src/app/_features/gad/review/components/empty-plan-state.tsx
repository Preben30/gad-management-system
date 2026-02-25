import { FileText } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export const EmptyPlanState = () => {
  return (
    <Card>
      <CardContent className="flex flex-col items-center justify-center py-12">
        <FileText className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-medium mb-2">No Plans Found</h3>
        <p className="text-sm text-muted-foreground text-center">
          There are no plans in this category at the moment.
        </p>
      </CardContent>
    </Card>
  );
};

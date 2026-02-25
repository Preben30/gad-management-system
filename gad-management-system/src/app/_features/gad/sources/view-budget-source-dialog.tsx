import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BudgetSource } from "@/app/schema";
import { format } from "date-fns";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FileText, Calendar, Banknote } from "lucide-react";

interface ViewBudgetSourceDialogProps {
  budgetSource: BudgetSource;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ViewBudgetSourceDialog({
  budgetSource,
  open,
  onOpenChange,
}: ViewBudgetSourceDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Budget Source Details</DialogTitle>
          <DialogDescription>
            View complete information about this budget source
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[500px] pr-4">
          <div className="space-y-6">
            {/* Name */}
            <div className="flex items-start gap-3">
              <Banknote className="h-5 w-5 text-muted-foreground mt-1" />
              <div className="flex-1">
                <label className="text-sm font-medium text-muted-foreground">
                  Source Name
                </label>
                <p className="mt-1 text-lg font-semibold">
                  {budgetSource.name}
                </p>
              </div>
            </div>

            {/* Description */}
            {budgetSource.description && (
              <div className="flex items-start gap-3">
                <FileText className="h-5 w-5 text-muted-foreground mt-1" />
                <div className="flex-1">
                  <label className="text-sm font-medium text-muted-foreground">
                    Description
                  </label>
                  <p className="mt-1 text-sm text-muted-foreground whitespace-pre-wrap">
                    {budgetSource.description}
                  </p>
                </div>
              </div>
            )}

            {/* Timestamps */}
            <div className="grid grid-cols-2 gap-4 pt-4 border-t">
              <div className="flex items-start gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground mt-1" />
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Created At
                  </label>
                  <p className="mt-1 text-xs">
                    {format(
                      new Date(budgetSource.createdAt),
                      "MMM dd, yyyy HH:mm"
                    )}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground mt-1" />
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Last Updated
                  </label>
                  <p className="mt-1 text-xs">
                    {format(
                      new Date(budgetSource.updatedAt),
                      "MMM dd, yyyy HH:mm"
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* ID */}
            <div className="pt-2 border-t">
              <label className="text-xs font-medium text-muted-foreground">
                Budget Source ID
              </label>
              <p className="mt-1 text-xs font-mono text-muted-foreground">
                {budgetSource.id}
              </p>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

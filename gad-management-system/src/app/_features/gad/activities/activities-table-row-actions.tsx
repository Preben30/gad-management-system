import { useState } from "react";
import { Row } from "@tanstack/react-table";
import { Clipboard, Edit, Eye, MoreHorizontal, Banknote } from "lucide-react";

import { Button } from "../../../../components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../../../components/ui/dropdown-menu";
import { gadActivitySchema, GadPlan } from "@/app/schema";
import { UpdateBudgetDialog } from "./update-budget-dialog";
import { ViewActivityDialog } from "./view-activity-dialog";
import { EditActivityDialog } from "./edit-activity-dialog";
import { QuickStatusChange } from "./quick-status-change";
import { useRefresh } from "./activities-table";

interface GadActivityDataTableRowActionsProps<TData> {
  row: Row<TData>;
  plan: GadPlan | null;
}

export function GadActivityDataTableRowActions<TData>({
  row,
  plan,
}: GadActivityDataTableRowActionsProps<TData>) {
  const [showUpdateBudget, setShowUpdateBudget] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const refresh = useRefresh(); // Get refresh function from context

  const result = gadActivitySchema.safeParse(row.original);

  if (!result.success) {
    console.error("Failed to parse GAD activity data:", result.error);
    return null;
  }

  const activity = result.data;
  const isPlanForImprovement = plan?.status === "ReturnForImprovement";

  const handleRefresh = () => {
    // Use refresh from context if available
    if (refresh) {
      refresh();
    } else {
      console.log("Data refresh not available");
    }
  };

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4 " />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuItem
            onClick={() =>
              navigator.clipboard.writeText(activity.id.toString())
            }
          >
            <Clipboard className="mr-2 h-4 w-4" />
            Copy Activity ID
          </DropdownMenuItem>
          <DropdownMenuSeparator />

          <DropdownMenuItem onClick={() => setShowViewDialog(true)}>
            <Eye className="mr-2 h-4 w-4" />
            View Details
          </DropdownMenuItem>

          <DropdownMenuItem onClick={() => setShowEditDialog(true)}>
            <Edit className="mr-2 h-4 w-4" />
            Edit Details
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          {/* Quick Status Change */}
          <QuickStatusChange activity={activity} onSuccess={handleRefresh} />

          {/* Show these actions only if plan is "return_for_improvement" */}
          {isPlanForImprovement && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setShowUpdateBudget(true)}>
                <Banknote className="mr-2 h-4 w-4" />
                Update Budget
              </DropdownMenuItem>
            </>
          )}

          {/* <DropdownMenuItem
            onSelect={() => setShowDeleteDialog(true)}
            className="text-red-600"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete Activity
          </DropdownMenuItem> */}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* View Dialog */}
      <ViewActivityDialog
        activity={activity}
        open={showViewDialog}
        onOpenChange={setShowViewDialog}
      />

      {/* Edit Dialog */}
      <EditActivityDialog
        activity={activity}
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        onSuccess={handleRefresh}
      />

      {/* Update Budget Dialog */}
      <UpdateBudgetDialog
        activity={activity}
        open={showUpdateBudget}
        onOpenChange={setShowUpdateBudget}
        onSuccess={handleRefresh}
      />
    </>
  );
}

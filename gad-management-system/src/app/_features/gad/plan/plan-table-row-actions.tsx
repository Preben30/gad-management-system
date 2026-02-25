import { useState } from "react";
import { Row } from "@tanstack/react-table";
import {
  Clipboard,
  Edit,
  Eye,
  MoreHorizontal,
  List,
  Send,
  Trash2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { Button } from "../../../../components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../../../components/ui/dropdown-menu";
import { gadPlanSchema, GadPlan } from "@/app/schema";
import { ViewPlanDialog } from "./view-plan-dialog";
import { EditPlanDialog } from "./edit-plan-dialog";
import { DeletePlanDialog } from "./delete-plan-dialog";

interface GadPlanDataTableRowActionsProps<TData> {
  row: Row<TData>;
}

export function GadPlanDataTableRowActions<TData>({
  row,
}: GadPlanDataTableRowActionsProps<TData>) {
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const navigate = useNavigate();

  const result = gadPlanSchema.safeParse(row.original);

  // Use parsed data if successful, otherwise use raw data with proper typing
  const gadPlan = result.success ? result.data : (row.original as GadPlan);

  if (!result.success) {
    console.warn("GAD plan data doesn't match expected schema:", result.error);
  }

  const handleRefresh = () => {
    // Optionally refresh data here
    console.log("Plan data refreshed");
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
            onClick={() => navigator.clipboard.writeText(gadPlan.id.toString())}
          >
            <Clipboard className="mr-2 h-4 w-4" />
            Copy reference ID
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => navigate(`/gad/plans/${gadPlan.id}/activities`)}
          >
            <List className="mr-2 h-4 w-4" />
            View Activities
          </DropdownMenuItem>

          <DropdownMenuItem onClick={() => setShowViewDialog(true)}>
            <Eye className="mr-2 h-4 w-4" />
            View Details
          </DropdownMenuItem>

          <DropdownMenuItem onClick={() => setShowEditDialog(true)}>
            <Edit className="mr-2 h-4 w-4" />
            Edit Details
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          {(gadPlan.status === "Draft" ||
            gadPlan.status === "ReturnForImprovement") && (
            <DropdownMenuItem
              onClick={() => {
                // TODO: Implement submit for approval
                if (confirm("Submit this plan for approval?")) {
                  console.log("Submitting plan for approval:", gadPlan.id);
                  alert("Plan submitted for approval!");
                }
              }}
            >
              <Send className="mr-2 h-4 w-4" />
              Submit for Approval
            </DropdownMenuItem>
          )}

          <DropdownMenuItem
            onClick={() => setShowDeleteDialog(true)}
            className="text-red-600"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete Plan
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* View Dialog */}
      <ViewPlanDialog
        plan={gadPlan}
        open={showViewDialog}
        onOpenChange={setShowViewDialog}
      />

      {/* Edit Dialog */}
      <EditPlanDialog
        plan={gadPlan}
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        onSuccess={handleRefresh}
      />

      {/* Delete Dialog */}
      <DeletePlanDialog
        plan={gadPlan}
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onSuccess={handleRefresh}
      />
    </>
  );
}

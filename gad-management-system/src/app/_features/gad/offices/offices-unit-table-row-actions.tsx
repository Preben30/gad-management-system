import { useState } from "react";
import { Row } from "@tanstack/react-table";
import { Clipboard, Edit, Eye, MoreHorizontal, Trash2 } from "lucide-react";

import { Button } from "../../../../components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../../../components/ui/dropdown-menu";
import { officeUnitSchema } from "@/app/schema";
import { ViewOfficeUnitDialog } from "./view-office-unit-dialog";
import { EditOfficeUnitDialog } from "./edit-office-unit-dialog";
import { DeleteOfficeUnitDialog } from "./delete-office-unit-dialog";

interface OfficeUnitDataTableRowActionsProps<TData> {
  row: Row<TData>;
}

export function OfficeUnitDataTableRowActions<TData>({
  row,
}: OfficeUnitDataTableRowActionsProps<TData>) {
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const result = officeUnitSchema.safeParse(row.original);

  if (!result.success) {
    console.error("Failed to parse office unit data:", result.error);
    return null;
  }

  const officeUnit = result.data;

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
              navigator.clipboard.writeText(officeUnit.id.toString())
            }
          >
            <Clipboard className="mr-2 h-4 w-4" />
            Copy Office ID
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
          <DropdownMenuItem
            onClick={() => setShowDeleteDialog(true)}
            className="text-red-600"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ViewOfficeUnitDialog
        officeUnit={officeUnit}
        open={showViewDialog}
        onOpenChange={setShowViewDialog}
      />

      <EditOfficeUnitDialog
        officeUnit={officeUnit}
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
      />

      <DeleteOfficeUnitDialog
        officeUnit={officeUnit}
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
      />
    </>
  );
}

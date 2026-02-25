import { type Table } from "@tanstack/react-table";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { AgenciesDataTableViewOptions } from "./agencies-table-view-options";
import { AddAgencyDialog } from "./add-agency-dialog";

interface DataTableToolbarProps<TData> {
  table: Table<TData>;
}

export function AgenciesTableToolbar<TData>({
  table,
}: DataTableToolbarProps<TData>) {
  const [showAddDialog, setShowAddDialog] = useState(false);

  return (
    <>
      <div className="flex flex-col lg:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2 px-1 pt-2">
          <Input
            placeholder="Search agencies..."
            value={(table.getColumn("name")?.getFilterValue() as string) || ""}
            onChange={(e) => {
              table.getColumn("name")?.setFilterValue(e.target.value);
            }}
            className="h-8 w-[150px] lg:w-[250px]"
          />
          <Select
            value={
              (table.getColumn("status")?.getFilterValue() as string) || "all"
            }
            onValueChange={(value) =>
              table
                .getColumn("status")
                ?.setFilterValue(value === "all" ? "" : value)
            }
          >
            <SelectTrigger className="h-8 w-[130px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="Active">Active</SelectItem>
              <SelectItem value="Inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="default"
            onClick={() => setShowAddDialog(true)}
            className="h-8"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Agency
          </Button>
          <AgenciesDataTableViewOptions table={table} />
        </div>
      </div>

      <AddAgencyDialog open={showAddDialog} onOpenChange={setShowAddDialog} />
    </>
  );
}

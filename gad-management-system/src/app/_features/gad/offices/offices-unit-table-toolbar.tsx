import { type Table } from "@tanstack/react-table";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { X, Plus } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DataTableViewOptionsOffices } from "./offices-unit-table-view-options";
import { AddOfficeUnitDialog } from "./add-office-unit-dialog";

interface DataTableToolbarProps<TData> {
  table: Table<TData>;
}

export function OfficeUnitTableToolbar<TData>({
  table,
}: DataTableToolbarProps<TData>) {
  const isFiltered = table.getState().columnFilters.length > 0;
  const [showAddDialog, setShowAddDialog] = useState(false);

  return (
    <>
      <div className="flex flex-col lg:flex-row items-center justify-between gap-2">
        <div className="flex flex-1 flex-col sm:flex-row items-center gap-2 w-full">
          <Input
            placeholder="Search offices/units..."
            value={(table.getColumn("name")?.getFilterValue() as string) || ""}
            onChange={(e) => {
              table.getColumn("name")?.setFilterValue(e.target.value);
            }}
            className="h-8 w-full sm:w-[200px] lg:w-[250px]"
          />

          {table.getColumn("type") && (
            <Select
              value={
                (table.getColumn("type")?.getFilterValue() as string) || "all"
              }
              onValueChange={(value) => {
                table
                  .getColumn("type")
                  ?.setFilterValue(value === "all" ? "" : value);
              }}
            >
              <SelectTrigger className="h-8 w-[130px]">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="Office">Office</SelectItem>
                <SelectItem value="Unit">Unit</SelectItem>
              </SelectContent>
            </Select>
          )}

          {table.getColumn("status") && (
            <Select
              value={
                (table.getColumn("status")?.getFilterValue() as string) || "all"
              }
              onValueChange={(value) => {
                table
                  .getColumn("status")
                  ?.setFilterValue(value === "all" ? "" : value);
              }}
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
          )}

          {isFiltered && (
            <Button
              variant="ghost"
              onClick={() => table.resetColumnFilters()}
              className="h-8 px-2 lg:px-3"
            >
              Reset
              <X className="ml-2 h-4 w-4" />
            </Button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="default"
            onClick={() => setShowAddDialog(true)}
            className="h-8"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Office/Unit
          </Button>
          <DataTableViewOptionsOffices table={table} />
        </div>
      </div>

      <AddOfficeUnitDialog
        open={showAddDialog}
        onOpenChange={setShowAddDialog}
      />
    </>
  );
}

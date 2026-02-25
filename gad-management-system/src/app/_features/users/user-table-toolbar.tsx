import { type Table } from "@tanstack/react-table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DataTableUserViewOptions } from "./user-table-view-options";

interface DataTableToolbarProps<TData> {
  table: Table<TData>;
}

export function UserTableToolbar<TData>({
  table,
}: DataTableToolbarProps<TData>) {
  const isFiltered = table.getState().columnFilters.length > 0;

  return (
    <div className="flex flex-col lg:flex-row items-center justify-between gap-2">
      <div className="flex flex-1 flex-col sm:flex-row items-center gap-2 w-full px-1 pt-2">
        <Input
          placeholder="Search users by name..."
          value={
            (table.getColumn("fullName")?.getFilterValue() as string) || ""
          }
          onChange={(e) => {
            table.getColumn("fullName")?.setFilterValue(e.target.value);
          }}
          className="h-8 w-full sm:w-[200px] lg:w-[250px]"
        />

        {table.getColumn("roleName") && (
          <Select
            value={
              (table.getColumn("roleName")?.getFilterValue() as string) || "all"
            }
            onValueChange={(value) => {
              table
                .getColumn("roleName")
                ?.setFilterValue(value === "all" ? "" : value);
            }}
          >
            <SelectTrigger className="h-8 w-[180px]">
              <SelectValue placeholder="Role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
              <SelectItem value="GAD Head">GAD Head</SelectItem>
              <SelectItem value="Secretariat">Secretariat</SelectItem>
              <SelectItem value="Tech Work Group">Tech Work Group</SelectItem>
              <SelectItem value="Executive Committee">
                Executive Committee
              </SelectItem>
              <SelectItem value="Chairperson">Chairperson</SelectItem>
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
            <SelectTrigger className="h-8 w-[150px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="Active">Active</SelectItem>
              <SelectItem value="Inactive">Inactive</SelectItem>
              <SelectItem value="Invited">Invited</SelectItem>
              <SelectItem value="Suspended">Suspended</SelectItem>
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

      <div className="flex items-center">
        <DataTableUserViewOptions table={table} />
      </div>
    </div>
  );
}

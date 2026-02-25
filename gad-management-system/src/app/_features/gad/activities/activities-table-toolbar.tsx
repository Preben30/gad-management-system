import { type Table } from "@tanstack/react-table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { useState, useEffect } from "react";
import { DateRangeFilter } from "@/components/date-range-filter";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DataTableViewOptionsActivities } from "./activities-table-view-options";

interface DataTableToolbarProps<TData> {
  table: Table<TData>;
}

export function GadActivitiesTableToolbar<TData>({
  table,
}: DataTableToolbarProps<TData>) {
  const isFiltered = table.getState().columnFilters.length > 0;
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Apply date filter when dates change
  useEffect(() => {
    if (startDate || endDate) {
      table.getColumn("createdAt")?.setFilterValue({ startDate, endDate });
    } else {
      table.getColumn("createdAt")?.setFilterValue(undefined);
    }
  }, [startDate, endDate, table]);

  const handleClearDateFilter = () => {
    setStartDate("");
    setEndDate("");
  };

  return (
    <div className="flex flex-col lg:flex-row items-center justify-between gap-2">
      <div className="flex flex-1 flex-col sm:flex-row items-center gap-2 w-full">
        <Input
          placeholder="Search activities..."
          value={
            (table.getColumn("activity")?.getFilterValue() as string) || ""
          }
          onChange={(e) => {
            table.getColumn("activity")?.setFilterValue(e.target.value);
          }}
          className="h-8 w-full sm:w-[200px] lg:w-[300px]"
        />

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
              <SelectItem value="Pending">Pending</SelectItem>
              <SelectItem value="InProgress">In Progress</SelectItem>
              <SelectItem value="Completed">Completed</SelectItem>
              <SelectItem value="Cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        )}

        <DateRangeFilter
          startDate={startDate}
          endDate={endDate}
          onStartDateChange={setStartDate}
          onEndDateChange={setEndDate}
          onClear={handleClearDateFilter}
          label="Created Date"
        />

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
        <DataTableViewOptionsActivities table={table} />
      </div>
    </div>
  );
}

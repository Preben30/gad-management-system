import { type ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { Checkbox } from "@/components/ui/checkbox";
import { GadActivity, GadPlan } from "@/app/schema";

import { Badge } from "@/components/ui/badge";
import { GadActivityDataTableRowActions } from "./activities-table-row-actions";

export const columns = (plan: GadPlan | null): ColumnDef<GadActivity>[] => [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllPageRowsSelected()}
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "gadIssueOrMandates",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="GAD Issue/Mandates" />
    ),
    cell: ({ row }) => {
      const value = row.getValue("gadIssueOrMandates") as string | null;
      return value ? (
        <div className="max-w-[300px] truncate">{value}</div>
      ) : (
        "—"
      );
    },
  },
  {
    accessorKey: "activity",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Activity" />
    ),
    cell: ({ row }) => {
      const name = row.getValue("activity") as string;
      return <div className="font-medium">{name}</div>;
    },
  },

  {
    accessorKey: "objective",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="GAD Objective" />
    ),
    cell: ({ row }) => {
      const value = row.getValue("objective") as string | null;
      return value ? (
        <div className="max-w-[300px] truncate">{value}</div>
      ) : (
        "—"
      );
    },
  },
  {
    accessorKey: "indicator_target",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Indicator/Target" />
    ),
    cell: ({ row }) => {
      const value = row.getValue("indicator_target") as string | null;
      return value ? (
        <div className="max-w-[300px] truncate">{value}</div>
      ) : (
        "—"
      );
    },
  },
  {
    accessorKey: "relevantLguProgramOrProject",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="LGU Program/Project" />
    ),
    cell: ({ row }) => {
      const value = row.getValue("relevantLguProgramOrProject") as
        | string
        | null;
      return value ? (
        <div className="max-w-[350px] truncate text-sm" title={value}>
          {value}
        </div>
      ) : (
        "—"
      );
    },
  },
  {
    accessorKey: "focusType",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Focus Type" />
    ),
    cell: ({ row }) => {
      const focusType = row.getValue("focusType") as string;
      const focusLabels: Record<string, string> = {
        Client_Focused: "Client Focused",
        Organization_Focused: "Organization Focused",
      };
      return focusLabels[focusType] || focusType || "—";
    },
  },
  {
    accessorKey: "aiGenerated",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="AI Generated" />
    ),
    cell: ({ row }) => {
      const isAiGenerated = row.getValue("aiGenerated") as boolean;
      return (
        <Badge variant={isAiGenerated ? "default" : "outline"}>
          {isAiGenerated ? "Yes" : "No"}
        </Badge>
      );
    },
  },

  {
    accessorKey: "budget",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Budget" />
    ),
    cell: ({ row }) => {
      const budget = row.getValue("budget") as number | null;
      return budget != null ? (
        <div className="font-mono">
          ₱{budget.toLocaleString("en-PH", { minimumFractionDigits: 2 })}
        </div>
      ) : (
        "—"
      );
    },
  },
  {
    accessorKey: "status",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Status" />
    ),
    cell: ({ row }) => {
      const status = row.getValue("status") as string;
      const statusConfig = {
        Pending: {
          label: "Pending",
          className:
            "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-950 dark:text-yellow-300",
        },
        InProgress: {
          label: "In Progress",
          className:
            "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950 dark:text-blue-300",
        },
        Completed: {
          label: "Completed",
          className:
            "bg-green-100 text-green-800 border-green-200 dark:bg-green-950 dark:text-green-300",
        },
        Cancelled: {
          label: "Cancelled",
          className:
            "bg-red-100 text-red-800 border-red-200 dark:bg-red-950 dark:text-red-300",
        },
      };

      const config = statusConfig[status as keyof typeof statusConfig] || {
        label: status,
        className: "bg-gray-100 text-gray-800",
      };

      return (
        <Badge variant="outline" className={config.className}>
          {config.label}
        </Badge>
      );
    },
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id));
    },
  },
  {
    accessorFn: (row) => row.createdAt,
    id: "createdAt",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Created" />
    ),
    cell: ({ row }) => {
      const v = row.getValue("createdAt") as unknown;
      const d = v instanceof Date ? v : new Date(String(v));
      return isNaN(d.getTime()) ? "—" : d.toLocaleDateString();
    },
    filterFn: (
      row,
      id,
      filterValue: { startDate: string; endDate: string }
    ) => {
      if (!filterValue || (!filterValue.startDate && !filterValue.endDate)) {
        return true;
      }
      const rowDate = new Date(row.getValue(id) as Date);
      if (filterValue.startDate && rowDate < new Date(filterValue.startDate)) {
        return false;
      }
      if (filterValue.endDate) {
        const endDateTime = new Date(filterValue.endDate);
        endDateTime.setHours(23, 59, 59, 999);
        if (rowDate > endDateTime) return false;
      }
      return true;
    },
  },
  {
    accessorKey: "updatedAt",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Updated" />
    ),
    cell: ({ row }) => {
      const v = row.getValue("updatedAt") as unknown;
      const d = v instanceof Date ? v : new Date(String(v));
      return isNaN(d.getTime()) ? "—" : d.toLocaleDateString();
    },
  },
  {
    id: "actions",
    header: () => <div>Actions</div>,
    cell: ({ row }) => <GadActivityDataTableRowActions row={row} plan={plan} />,
  },
];

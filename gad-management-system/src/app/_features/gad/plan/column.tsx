import { type ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { GadPlan, GadPlanStatus } from "@/app/schema";
import { GadPlanDataTableRowActions } from "./plan-table-row-actions";

export const columns: ColumnDef<GadPlan>[] = [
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
    accessorKey: "id",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="ID" />
    ),
    cell: ({ row }) => row.getValue("id"),
  },
  {
    accessorKey: "title",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Title" />
    ),
    cell: ({ row }) => row.getValue("title"),
  },
  {
    accessorKey: "description",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Description" />
    ),
    cell: ({ row }) => row.getValue("description") ?? "—",
  },
  {
    accessorFn: (row) => {
      if (row.creator) {
        const parts = [row.creator.firstName];
        if (row.creator.middleName) parts.push(row.creator.middleName);
        parts.push(row.creator.lastName);
        if (row.creator.suffix) parts.push(row.creator.suffix);
        return parts.join(" ");
      }
      return row.createdBy?.toString() ?? "—";
    },
    id: "createdBy",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Created By" />
    ),
    cell: ({ row }) => row.getValue("createdBy") ?? "—",
  },
  {
    accessorKey: "year",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Year" />
    ),
    cell: ({ row }) => row.getValue("year") ?? "—",
  },
  {
    accessorKey: "status",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Status" />
    ),
    cell: ({ row }) => {
      const status = row.getValue("status") as GadPlanStatus;
      const statusConfig: Record<
        GadPlanStatus,
        { label: string; className: string }
      > = {
        Draft: {
          label: "Draft",
          className:
            "bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-950 dark:text-gray-300",
        },
        ForApproval: {
          label: "For Approval",
          className:
            "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950 dark:text-blue-300",
        },
        Approved: {
          label: "Approved",
          className:
            "bg-green-100 text-green-800 border-green-200 dark:bg-green-950 dark:text-green-300",
        },
        ReturnForImprovement: {
          label: "Return for Improvement",
          className:
            "bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-950 dark:text-orange-300",
        },
      };

      const config = statusConfig[status] || {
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
  // {
  //   accessorFn: (row) => {
  //     if (row.assignee) {
  //       const parts = [row.assignee.firstName];
  //       if (row.assignee.middleName) parts.push(row.assignee.middleName);
  //       parts.push(row.assignee.lastName);
  //       if (row.assignee.suffix) parts.push(row.assignee.suffix);
  //       return parts.join(" ");
  //     }
  //     return row.assignedTo?.toString() ?? "—";
  //   },
  //   id: "assignedTo",
  //   header: ({ column }) => (
  //     <DataTableColumnHeader column={column} title="Assigned To" />
  //   ),
  //   cell: ({ row }) => row.getValue("assignedTo") ?? "—",
  // },
  {
    accessorKey: "isAiGenerated",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="AI Generated" />
    ),
    cell: ({ row }) => {
      const isAi = row.getValue("isAiGenerated") as boolean;
      return isAi ? "Yes" : "No";
    },
  },
  {
    accessorFn: (row) => {
      if (row.approver) {
        const parts = [row.approver.firstName];
        if (row.approver.middleName) parts.push(row.approver.middleName);
        parts.push(row.approver.lastName);
        if (row.approver.suffix) parts.push(row.approver.suffix);
        return parts.join(" ");
      }
      return row.approvedBy?.toString() ?? "—";
    },
    id: "approvedBy",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Approved By" />
    ),
    cell: ({ row }) => row.getValue("approvedBy") ?? "—",
  },
  {
    accessorFn: (row) => row.approvalDate,
    id: "approvalDate",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Approval Date" />
    ),
    cell: ({ row }) => {
      const v = row.getValue("approvalDate") as unknown;
      const d = v instanceof Date ? v : v ? new Date(String(v)) : null;
      return !d || isNaN(d.getTime()) ? "—" : d.toLocaleString();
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
      return isNaN(d.getTime()) ? "—" : d.toLocaleString();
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
      return isNaN(d.getTime()) ? "—" : d.toLocaleString();
    },
  },
  {
    id: "actions",
    header: () => <div>Actions</div>,
    cell: ({ row }) => <GadPlanDataTableRowActions row={row} />,
    enableHiding: false,
    enableSorting: false,
  },
];

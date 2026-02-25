import { ColumnDef } from "@tanstack/react-table";
import { Document } from "@/app/schema";
import { Badge } from "@/components/ui/badge";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { format } from "date-fns";
import { FileText, FileSpreadsheet, File } from "lucide-react";
import { DocumentTableRowActions } from "./document-table-row-actions";

const getFileIcon = (mimeType: string) => {
  if (mimeType.includes("pdf")) return FileText;
  if (mimeType.includes("spreadsheet") || mimeType.includes("excel"))
    return FileSpreadsheet;
  return File;
};

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
};

export const columns: ColumnDef<Document>[] = [
  {
    accessorKey: "fileName",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="File Name" />
    ),
    cell: ({ row }) => {
      const Icon = getFileIcon(row.original.mimeType);
      return (
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-muted-foreground" />
          <div className="flex flex-col">
            <span className="font-medium">{row.original.fileName}</span>
            <span className="text-xs text-muted-foreground">
              {formatFileSize(row.original.fileSize)}
            </span>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "title",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Title" />
    ),
    cell: ({ row }) => {
      return (
        <div className="flex flex-col">
          <span className="font-medium">{row.original.title}</span>
          {row.original.description && (
            <span className="text-xs text-muted-foreground line-clamp-1">
              {row.original.description}
            </span>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "type",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Type" />
    ),
    cell: ({ row }) => {
      const typeConfig = {
        report: {
          label: "Report",
          className:
            "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
        },
        plan: {
          label: "Plan",
          className:
            "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300",
        },
        assessment: {
          label: "Assessment",
          className:
            "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300",
        },
        policy: {
          label: "Policy",
          className:
            "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
        },
        other: {
          label: "Other",
          className:
            "bg-gray-100 text-gray-800 dark:bg-gray-950 dark:text-gray-300",
        },
      };

      const config = typeConfig[row.original.type as keyof typeof typeConfig];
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
    accessorKey: "status",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Status" />
    ),
    cell: ({ row }) => {
      const status = row.original.status;
      return (
        <Badge
          variant="outline"
          className={
            status === "active"
              ? "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300"
              : "bg-gray-100 text-gray-800 dark:bg-gray-950 dark:text-gray-300"
          }
        >
          {status === "active" ? "Active" : "Archived"}
        </Badge>
      );
    },
  },
  {
    accessorKey: "uploader",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Uploaded By" />
    ),
    cell: ({ row }) => {
      const uploader = row.original.uploader;
      if (uploader) {
        return (
          <span className="text-sm">
            {uploader.firstName} {uploader.lastName}
          </span>
        );
      }
      return <span className="text-sm text-muted-foreground">Unknown</span>;
    },
  },
  {
    accessorKey: "createdAt",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Upload Date" />
    ),
    cell: ({ row }) => {
      return (
        <span className="text-sm">
          {format(new Date(row.original.createdAt), "MMM dd, yyyy")}
        </span>
      );
    },
  },
  {
    id: "actions",
    cell: ({ row }) => <DocumentTableRowActions row={row} />,
  },
];

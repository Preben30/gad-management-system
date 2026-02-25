import { useState } from "react";
import { Row } from "@tanstack/react-table";
import {
  Download,
  Eye,
  Edit,
  Archive,
  MoreHorizontal,
  Trash2,
  ArchiveRestore,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { documentSchema } from "@/app/schema";
import { toast } from "sonner";
import { ViewDocumentDialog, EditDocumentDialog } from ".";

interface DocumentTableRowActionsProps<TData> {
  row: Row<TData>;
}

export function DocumentTableRowActions<TData>({
  row,
}: DocumentTableRowActionsProps<TData>) {
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);

  const result = documentSchema.safeParse(row.original);

  if (!result.success) {
    console.error("Failed to parse document data:", result.error);
    return null;
  }

  const document = result.data;

  const handleDownload = () => {
    // TODO: Implement actual download
    toast.success("Downloading document...");
    window.open(document.fileUrl, "_blank");
  };

  const handleArchive = () => {
    // TODO: Implement actual archive
    toast.success(
      document.status === "archived"
        ? "Document restored successfully"
        : "Document archived successfully"
    );
  };

  const handleDelete = () => {
    // TODO: Implement actual delete with confirmation
    toast.success("Document deleted successfully");
  };

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => setShowViewDialog(true)}>
            <Eye className="mr-2 h-4 w-4" />
            View Details
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleDownload}>
            <Download className="mr-2 h-4 w-4" />
            Download
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setShowEditDialog(true)}>
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleArchive}>
            {document.status === "archived" ? (
              <>
                <ArchiveRestore className="mr-2 h-4 w-4" />
                Restore
              </>
            ) : (
              <>
                <Archive className="mr-2 h-4 w-4" />
                Archive
              </>
            )}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={handleDelete}
            className="text-red-600 focus:text-red-600"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ViewDocumentDialog
        document={document}
        open={showViewDialog}
        onOpenChange={setShowViewDialog}
      />

      <EditDocumentDialog
        document={document}
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
      />
    </>
  );
}

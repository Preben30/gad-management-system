import { useState } from "react";
import { Row } from "@tanstack/react-table";
import { Clipboard, Edit, Eye, MoreHorizontal, Trash2 } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

import { Button } from "../../../components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../../components/ui/dropdown-menu";

import { userSchema } from "@/app/schema";
import { ViewUserDialog } from "./dialogs/view-user-dialog";
import { EditUserDialog } from "./dialogs/edit-user-dialog";

interface UserDataTableRowActionsProps<TData> {
  row: Row<TData>;
}

export function UserDataTableRowActions<TData>({
  row,
}: UserDataTableRowActionsProps<TData>) {
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Parse user data defensively: backend may return null for some fields
  // (notably `roleName`). Use safeParse to avoid throwing an exception and
  // fall back to a minimal object with safe defaults so the UI can still
  // render and let the edit dialog enforce required fields.
  const parsed = userSchema.safeParse(row.original as unknown);
  const user = parsed.success
    ? parsed.data
    : {
        // Build a minimal fallback user object using values we expect to exist
        id: Number((row.original as any)?.id ?? 0),
        email: (row.original as any)?.email ?? "",
        password: undefined,
        firstName: (row.original as any)?.firstName ?? "",
        middleName:
          (row.original as any)?.middleName === undefined
            ? null
            : (row.original as any)?.middleName,
        lastName: (row.original as any)?.lastName ?? "",
        suffix:
          (row.original as any)?.suffix === undefined
            ? null
            : (row.original as any)?.suffix,
        status: (row.original as any)?.status ?? "Active",
        createdAt: (row.original as any)?.createdAt
          ? new Date((row.original as any).createdAt)
          : new Date(),
        updatedAt: (row.original as any)?.updatedAt
          ? new Date((row.original as any).updatedAt)
          : new Date(),
        // Handle new role.name structure and fallback to roleName or default
        roleId: (row.original as any)?.roleId,
        roleName:
          (row.original as any)?.role?.name ||
          (row.original as any)?.roleName ||
          "Chairperson",
        role: (row.original as any)?.role,
      };

  const handleRefresh = () => {
    // Optionally refresh data here
    console.log("User data refreshed");
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this user? This action cannot be undone.")) return;
    setIsDeleting(true);
    try {
      const res = await axios.delete(
        `${import.meta.env.VITE_PUBLIC_API_URL}/api/users/${id}`,
        { withCredentials: true }
      );

      if (res.status === 200 || res.status === 204) {
        // notify and refresh
        toast.success("User deleted");
        // trigger global refresh
        window.dispatchEvent(new CustomEvent("users:refresh"));
      } else {
        throw new Error("Failed to delete user");
      }
    } catch (error) {
      console.error("Delete user error:", error);
      toast.error("Failed to delete user");
    } finally {
      setIsDeleting(false);
    }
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
            onClick={() => navigator.clipboard.writeText(user.id.toString())}
          >
            <Clipboard className="mr-2 h-4 w-4" />
            Copy User ID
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

          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => handleDelete(Number(user.id))}
            className="text-red-600"
            disabled={isDeleting}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            {isDeleting ? "Deleting..." : "Delete User"}
          </DropdownMenuItem>

          {/* <DropdownMenuItem
            onSelect={() => setShowDeleteDialog(true)}
            className="text-red-600"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete User
          </DropdownMenuItem> */}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* View Dialog */}
      <ViewUserDialog
        user={user}
        open={showViewDialog}
        onOpenChange={setShowViewDialog}
      />

      {/* Edit Dialog */}
      <EditUserDialog
        user={user}
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        onSuccess={handleRefresh}
      />
    </>
  );
}

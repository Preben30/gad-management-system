import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Agency } from "@/app/schema";
import { AlertTriangle } from "lucide-react";
import axios from "axios";

interface DeleteAgencyDialogProps {
  agency: Agency;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function DeleteAgencyDialog({
  agency,
  open,
  onOpenChange,
  onSuccess,
}: DeleteAgencyDialogProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleDelete = async () => {
    setIsLoading(true);

    try {
      await axios.delete(
        `${import.meta.env.VITE_PUBLIC_API_URL}/api/agencies/${agency.id}`,
        { withCredentials: true }
      );

      toast.success("Agency deleted successfully");
      onOpenChange(false);
      onSuccess?.();
      window.location.reload();
    } catch (error: unknown) {
      let errorMessage = "Failed to delete agency";
      if (axios.isAxiosError(error)) {
        errorMessage = error.response?.data?.message || errorMessage;
      }
      toast.error(errorMessage);
      console.error("Error deleting agency:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/20">
              <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-500" />
            </div>
            <DialogTitle>Delete Agency</DialogTitle>
          </div>
          <DialogDescription className="space-y-2 pt-2">
            <p>
              Are you sure you want to delete the agency{" "}
              <span className="font-semibold text-foreground">
                "{agency.name}"
              </span>
              ?
            </p>
            <p className="text-red-600 dark:text-red-400 font-medium">
              This action cannot be undone. All associated data will be
              permanently deleted.
            </p>
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={isLoading}
          >
            {isLoading ? "Deleting..." : "Delete Agency"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

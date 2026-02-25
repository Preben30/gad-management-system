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
import { GadPlan } from "@/app/schema";
import { AlertTriangle } from "lucide-react";
import axios from "axios";

interface DeletePlanDialogProps {
  plan: GadPlan;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function DeletePlanDialog({
  plan,
  open,
  onOpenChange,
  onSuccess,
}: DeletePlanDialogProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleDelete = async () => {
    setIsLoading(true);

    try {
      await axios.delete(
        `${import.meta.env.VITE_PUBLIC_API_URL}/api/gad-plans/${plan.id}`,
        { withCredentials: true }
      );

      toast.success("Plan deleted successfully");
      onOpenChange(false);
      onSuccess?.();
      window.location.reload();
    } catch (error: unknown) {
      let errorMessage = "Failed to delete plan";
      if (axios.isAxiosError(error)) {
        errorMessage = error.response?.data?.message || errorMessage;
      }
      toast.error(errorMessage);
      console.error("Error deleting plan:", error);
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
            <DialogTitle>Delete GAD Plan</DialogTitle>
          </div>
          <DialogDescription className="space-y-2 pt-2">
            <p>
              Are you sure you want to delete the plan{" "}
              <span className="font-semibold text-foreground">
                "{plan.title}"
              </span>
              ?
            </p>
            <p className="text-red-600 dark:text-red-400 font-medium">
              This action cannot be undone. All activities and associated data
              will be permanently deleted.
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
            {isLoading ? "Deleting..." : "Delete Plan"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

import { useState } from "react";
import {
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { Check } from "lucide-react";
import { GadActivity, GadActivityStatus } from "@/app/schema";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { updateGadActivityStatus } from "./api";
import { ActivityStatus } from "./types";

interface QuickStatusChangeProps {
  activity: GadActivity;
  onSuccess?: () => void;
}

export function QuickStatusChange({
  activity,
  onSuccess,
}: QuickStatusChangeProps) {
  const [isLoading, setIsLoading] = useState(false);

  const statusOptions: {
    value: GadActivityStatus;
    label: string;
    apiValue: ActivityStatus;
  }[] = [
    { value: "Pending", label: "Pending", apiValue: "Pending" },
    { value: "InProgress", label: "In Progress", apiValue: "Completed" }, // Map to Completed since API doesn't have InProgress
    { value: "Completed", label: "Completed", apiValue: "Completed" },
    { value: "Cancelled", label: "Cancelled", apiValue: "Canceled" }, // Note: API uses "Canceled" not "Cancelled"
  ];

  const handleStatusChange = async (
    newStatus: GadActivityStatus,
    apiStatus: ActivityStatus
  ) => {
    if (newStatus === activity.status) return;

    setIsLoading(true);

    try {
      // Use dedicated status update endpoint
      await updateGadActivityStatus(activity.id, apiStatus);

      const statusLabels: Record<GadActivityStatus, string> = {
        Pending: "Pending",
        InProgress: "In Progress",
        Completed: "Completed",
        Cancelled: "Cancelled",
      };
      toast.success(`Status changed to ${statusLabels[newStatus]}`);
      onSuccess?.();
    } catch (error: any) {
      console.error("Error changing status:", error);

      // Better error handling
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else if (error.message) {
        toast.error(error.message);
      } else {
        toast.error("Failed to change status");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger disabled={isLoading}>
        Change Status
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent>
        {statusOptions.map((option) => (
          <DropdownMenuItem
            key={option.value}
            onClick={() => handleStatusChange(option.value, option.apiValue)}
            className={cn(
              "cursor-pointer",
              activity.status === option.value && "bg-accent"
            )}
          >
            <Check
              className={cn(
                "mr-2 h-4 w-4",
                activity.status === option.value ? "opacity-100" : "opacity-0"
              )}
            />
            {option.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
}

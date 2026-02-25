import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  CheckCircle,
  Clock,
  XCircle,
  ChevronDown,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { PSAttributionStatus } from "./types";
import { updatePSAttributionStatus } from "./api";

interface QuickStatusChangeProps {
  attributionId: number;
  currentStatus: PSAttributionStatus;
  onSuccess?: () => void;
}

export function QuickStatusChange({
  attributionId,
  currentStatus,
  onSuccess,
}: QuickStatusChangeProps) {
  const [isChanging, setIsChanging] = useState(false);

  const statusConfig: Record<
    PSAttributionStatus,
    { label: string; icon: any; color: string }
  > = {
    Active: {
      label: "Active",
      icon: CheckCircle,
      color: "text-green-600",
    },
    Inactive: {
      label: "Inactive",
      icon: Clock,
      color: "text-yellow-600",
    },
    Completed: {
      label: "Completed",
      icon: XCircle,
      color: "text-gray-600",
    },
  };

  const handleStatusChange = async (newStatus: PSAttributionStatus) => {
    if (newStatus === currentStatus) return;

    setIsChanging(true);
    try {
      await updatePSAttributionStatus(attributionId, newStatus);
      toast.success(`Status changed to ${newStatus}`);
      onSuccess?.();
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to update status";
      toast.error(errorMessage);
      console.error("Status change error:", error);
    } finally {
      setIsChanging(false);
    }
  };

  const CurrentIcon = statusConfig[currentStatus].icon;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          disabled={isChanging}
          className="gap-2"
        >
          {isChanging ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <CurrentIcon
              className={`h-4 w-4 ${statusConfig[currentStatus].color}`}
            />
          )}
          <span>{currentStatus}</span>
          <ChevronDown className="h-3 w-3 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Change Status</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {(Object.keys(statusConfig) as PSAttributionStatus[]).map((status) => {
          const { label, icon: Icon, color } = statusConfig[status];
          const isCurrent = status === currentStatus;

          return (
            <DropdownMenuItem
              key={status}
              onClick={() => handleStatusChange(status)}
              disabled={isCurrent || isChanging}
              className={isCurrent ? "bg-muted" : ""}
            >
              <Icon className={`mr-2 h-4 w-4 ${color}`} />
              <span>{label}</span>
              {isCurrent && (
                <span className="ml-auto text-xs text-muted-foreground">
                  Current
                </span>
              )}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

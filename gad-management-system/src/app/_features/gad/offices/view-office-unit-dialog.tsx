import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { OfficeUnit } from "@/app/schema";
import { format } from "date-fns";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Building2, FileText, Calendar, Tag } from "lucide-react";

interface ViewOfficeUnitDialogProps {
  officeUnit: OfficeUnit;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ViewOfficeUnitDialog({
  officeUnit,
  open,
  onOpenChange,
}: ViewOfficeUnitDialogProps) {
  const statusConfig = {
    Active: {
      label: "Active",
      className:
        "bg-green-100 text-green-800 border-green-200 dark:bg-green-950 dark:text-green-300",
    },
    Inactive: {
      label: "Inactive",
      className:
        "bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-950 dark:text-gray-300",
    },
  };

  const typeLabels = {
    Office: "Office",
    Unit: "Unit",
  };

  const statusBadge = statusConfig[officeUnit.status] || {
    label: officeUnit.status,
    className: "bg-gray-100 text-gray-800",
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Office/Unit Details</DialogTitle>
          <DialogDescription>
            View complete information about this office or unit
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[500px] pr-4">
          <div className="space-y-6">
            {/* Name */}
            <div className="flex items-start gap-3">
              <Building2 className="h-5 w-5 text-muted-foreground mt-1" />
              <div className="flex-1">
                <label className="text-sm font-medium text-muted-foreground">
                  Name
                </label>
                <p className="mt-1 text-lg font-semibold">{officeUnit.name}</p>
              </div>
            </div>

            {/* Type */}
            <div className="flex items-start gap-3">
              <Tag className="h-5 w-5 text-muted-foreground mt-1" />
              <div className="flex-1">
                <label className="text-sm font-medium text-muted-foreground">
                  Type
                </label>
                <p className="mt-1 text-base capitalize">
                  {typeLabels[officeUnit.type]}
                </p>
              </div>
            </div>

            {/* Status */}
            <div>
              <label className="text-sm font-medium text-muted-foreground">
                Status
              </label>
              <div className="mt-1">
                <Badge variant="outline" className={statusBadge.className}>
                  {statusBadge.label}
                </Badge>
              </div>
            </div>

            {/* Description */}
            {officeUnit.description && (
              <div className="flex items-start gap-3">
                <FileText className="h-5 w-5 text-muted-foreground mt-1" />
                <div className="flex-1">
                  <label className="text-sm font-medium text-muted-foreground">
                    Description
                  </label>
                  <p className="mt-1 text-sm text-muted-foreground whitespace-pre-wrap">
                    {officeUnit.description}
                  </p>
                </div>
              </div>
            )}

            {/* Timestamps */}
            <div className="grid grid-cols-2 gap-4 pt-4 border-t">
              <div className="flex items-start gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground mt-1" />
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Created At
                  </label>
                  <p className="mt-1 text-xs">
                    {format(
                      new Date(officeUnit.createdAt),
                      "MMM dd, yyyy HH:mm"
                    )}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground mt-1" />
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Last Updated
                  </label>
                  <p className="mt-1 text-xs">
                    {format(
                      new Date(officeUnit.updatedAt),
                      "MMM dd, yyyy HH:mm"
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* ID */}
            <div className="pt-2 border-t">
              <label className="text-xs font-medium text-muted-foreground">
                Office/Unit ID
              </label>
              <p className="mt-1 text-xs font-mono text-muted-foreground">
                {officeUnit.id}
              </p>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

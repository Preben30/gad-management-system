import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { GadPlan } from "@/app/schema";
import GadActivitiesTable from "../activities/activities-table";

interface ViewActivitiesDialogProps {
  plan: GadPlan;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ViewActivitiesDialog({
  plan,
  open,
  onOpenChange,
}: ViewActivitiesDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[95vw] h-[90vh]">
        <DialogHeader>
          <DialogTitle>GAD Activities - {plan.title}</DialogTitle>
          <DialogDescription>
            Manage activities for this GAD plan (Year: {plan.year})
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-auto">
          <GadActivitiesTable planId={plan.id} />
        </div>
      </DialogContent>
    </Dialog>
  );
}

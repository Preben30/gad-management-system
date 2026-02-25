import { CheckCircle, XCircle, Clock, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Plan } from "../types";

interface PlanStatusBadgeProps {
  status: Plan["status"];
}

export const PlanStatusBadge = ({ status }: PlanStatusBadgeProps) => {
  const variants = {
    Draft: { label: "Draft", variant: "secondary" as const, icon: FileText },
    ForApproval: {
      label: "For Approval",
      variant: "default" as const,
      icon: Clock,
    },
    Approved: {
      label: "Approved",
      variant: "default" as const,
      icon: CheckCircle,
    },
    ReturnForImprovement: {
      label: "Returned",
      variant: "destructive" as const,
      icon: XCircle,
    },
  };

  const config = variants[status];
  const Icon = config.icon;

  return (
    <Badge variant={config.variant} className="gap-1">
      <Icon className="h-3 w-3" />
      {config.label}
    </Badge>
  );
};

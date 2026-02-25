import { useEffect, useState, createContext, useContext } from "react";
import { DataTable } from "@/components/data-table/data-table";
import { columns } from "./column";
import { GadActivity } from "@/app/schema";
import { GadActivitiesTableToolbar } from "./activities-table-toolbar";
import { toast } from "sonner";
import { getGadActivitiesByPlanId } from "./api";

// Context for refresh function
const RefreshContext = createContext<(() => void) | undefined>(undefined);

export const useRefresh = () => {
  const refresh = useContext(RefreshContext);
  return refresh;
};

interface GadActivitiesTableProps {
  planId: number;
  onRefresh?: () => void;
}

export default function GadActivitiesTable({
  planId,
  onRefresh,
}: GadActivitiesTableProps) {
  const [activitiesData, setActivitiesData] = useState<GadActivity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const activities = await getGadActivitiesByPlanId(planId);

      // Transform API data to match schema if needed
      const transformedActivities = activities.map((activity) => ({
        ...activity,
        // Map API field names to schema field names if they differ
        indicator_target: activity.indicatorTarget,
        relevantLguProgramOrProject: activity.relevantLguProgramOrProject,
        // Convert ISO string dates to Date objects for the schema
        createdAt: new Date(activity.createdAt),
        updatedAt: new Date(activity.updatedAt),
      }));

      setActivitiesData(transformedActivities as GadActivity[]);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load activities");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!planId) {
      console.error("Plan ID is required");
      setIsLoading(false);
      return;
    }

    fetchData();
  }, [planId]);

  // Call external onRefresh when provided
  useEffect(() => {
    if (onRefresh) {
      onRefresh();
    }
  }, [onRefresh]);

  if (!planId) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">No plan selected</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Loading activities...</p>
      </div>
    );
  }

  return (
    <RefreshContext.Provider value={fetchData}>
      <DataTable
        columns={columns(null)}
        data={activitiesData}
        ToolbarComponent={GadActivitiesTableToolbar}
      />
    </RefreshContext.Provider>
  );
}

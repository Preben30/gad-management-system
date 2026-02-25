import { useEffect, useState } from "react";
import { DataTable } from "@/components/data-table/data-table";
import { columns } from "./column";
import { GadPlan } from "@/app/schema";
import { GadPlansTableToolbar } from "./plan-table-toolbar";
import axios from "axios";

export default function GADPlanTable() {
  const [gadPlansData, setGadPlansData] = useState<GadPlan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchGadPlans() {
      try {
        setLoading(true);
        const res = await axios.get(
          `${import.meta.env.VITE_PUBLIC_API_URL}/api/gad-plans`,
          { withCredentials: true }
        );

        if (res.status !== 200) {
          throw new Error("Failed to fetch GAD plans");
        }

        // Extract data from nested response
        const plans = res.data.data || [];
        setGadPlansData(plans);
      } catch (error) {
        console.error("Error fetching GAD plans:", error);
        setGadPlansData([]);
      } finally {
        setLoading(false);
      }
    }

    fetchGadPlans();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        Loading GAD Plans...
      </div>
    );
  }

  return (
    <DataTable
      columns={columns}
      data={gadPlansData}
      ToolbarComponent={GadPlansTableToolbar}
    />
  );
}

import { useEffect, useState } from "react";
import { DataTable } from "@/components/data-table/data-table";
import axios from "axios";
import { columns } from "./column";
import { BudgetSource } from "@/app/schema";
import { BudgetSourcesTableToolbar } from "./sources-table-toolbar";
import { toast } from "sonner";

export default function BudgetSourcesTable() {
  const [budgetSourcesData, setBudgetSourcesData] = useState<BudgetSource[]>(
    []
  );
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchBudgetSources() {
      setIsLoading(true);
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_PUBLIC_API_URL}/api/budget-sources`,
          { withCredentials: true }
        );

        if (res.status === 200 && res.data.success) {
          setBudgetSourcesData(res.data.data);
        }
      } catch (error) {
        console.error("Error fetching budget sources:", error);
        toast.error("Failed to load budget sources");
      } finally {
        setIsLoading(false);
      }
    }

    fetchBudgetSources();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Loading budget sources...</p>
      </div>
    );
  }

  return (
    <DataTable
      columns={columns}
      data={budgetSourcesData}
      ToolbarComponent={BudgetSourcesTableToolbar}
    />
  );
}

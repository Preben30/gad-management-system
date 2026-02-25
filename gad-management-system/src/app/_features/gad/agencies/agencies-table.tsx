import { useEffect, useState } from "react";
import { DataTable } from "@/components/data-table/data-table";
import { Agency } from "@/app/schema";

import axios from "axios";
import { toast } from "sonner";
import { columns } from "./column";
import { AgenciesTableToolbar } from "./agencies-table-toolbar";

export default function AgenciesTable() {
  const [agenciesData, setAgenciesData] = useState<Agency[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchAgencies() {
      setIsLoading(true);
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_PUBLIC_API_URL}/api/agencies`,
          { withCredentials: true }
        );

        if (res.status === 200 && res.data.success) {
          setAgenciesData(res.data.data);
        }
      } catch (error) {
        console.error("Error fetching agencies:", error);
        toast.error("Failed to load agencies");
      } finally {
        setIsLoading(false);
      }
    }

    fetchAgencies();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Loading agencies...</p>
      </div>
    );
  }

  return (
    <DataTable
      columns={columns}
      data={agenciesData}
      ToolbarComponent={AgenciesTableToolbar}
    />
  );
}

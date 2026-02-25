import { useEffect, useState } from "react";
import { DataTable } from "@/components/data-table/data-table";
import { columns } from "./column";
import { OfficeUnit } from "@/app/schema";
import { OfficeUnitTableToolbar } from "./offices-unit-table-toolbar";
import axios from "axios";
import { toast } from "sonner";

export default function OfficeUnitTable() {
  const [officeUnitsData, setOfficeUnitsData] = useState<OfficeUnit[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchOfficeUnits() {
      setIsLoading(true);
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_PUBLIC_API_URL}/api/office-units`,
          { withCredentials: true }
        );

        if (res.status === 200 && res.data.success) {
          setOfficeUnitsData(res.data.data);
        }
      } catch (error) {
        console.error("Error fetching office units:", error);
        toast.error("Failed to load office units");
      } finally {
        setIsLoading(false);
      }
    }

    fetchOfficeUnits();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Loading office units...</p>
      </div>
    );
  }

  return (
    <DataTable
      columns={columns}
      data={officeUnitsData}
      ToolbarComponent={OfficeUnitTableToolbar}
    />
  );
}

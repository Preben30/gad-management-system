import { useEffect, useState } from "react";
import axios from "axios";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface BudgetSource {
  id: number;
  name: string;
  status: string;
}

interface BudgetSourceSelectProps {
  value?: number;
  onValueChange: (value: number) => void;
  disabled?: boolean;
}

export function BudgetSourceSelect({
  value,
  onValueChange,
  disabled,
}: BudgetSourceSelectProps) {
  const [budgetSources, setBudgetSources] = useState<BudgetSource[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchBudgetSources() {
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_PUBLIC_API_URL}/api/budget-sources`,
          { withCredentials: true }
        );

        if (res.data.success) {
          // Filter only active budget sources
          const activeSources = res.data.data.filter(
            (source: BudgetSource) => source.status === "Active"
          );
          setBudgetSources(activeSources);
        }
      } catch (error) {
        console.error("Error fetching budget sources:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchBudgetSources();
  }, []);

  return (
    <Select
      value={value?.toString()}
      onValueChange={(val) => onValueChange(parseInt(val))}
      disabled={disabled || isLoading}
    >
      <SelectTrigger>
        <SelectValue
          placeholder={isLoading ? "Loading..." : "Select budget source"}
        />
      </SelectTrigger>
      <SelectContent>
        {budgetSources.map((source) => (
          <SelectItem key={source.id} value={source.id.toString()}>
            {source.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

import { useEffect, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import axios from "axios";

const API_URL = import.meta.env.VITE_PUBLIC_API_URL;

interface GADPlan {
  id: number;
  title: string;
  year: number;
}

interface PlanSelectProps {
  value?: string;
  onValueChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  required?: boolean;
}

export function PlanSelect({
  value,
  onValueChange,
  label = "GAD Plan",
  placeholder = "Select plan...",
  required = false,
}: PlanSelectProps) {
  const [plans, setPlans] = useState<GADPlan[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchPlans = async () => {
      setIsLoading(true);
      try {
        const response = await axios.get(`${API_URL}/api/gad-plans`, {
          withCredentials: true,
        });
        setPlans(response.data.data || []);
      } catch (error) {
        console.error("Failed to fetch plans:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPlans();
  }, []);

  return (
    <div className="space-y-2">
      <Label>
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </Label>
      <Select value={value} onValueChange={onValueChange} disabled={isLoading}>
        <SelectTrigger>
          <SelectValue placeholder={isLoading ? "Loading..." : placeholder} />
        </SelectTrigger>
        <SelectContent>
          {plans.map((plan) => (
            <SelectItem key={plan.id} value={plan.id.toString()}>
              {plan.title} ({plan.year})
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

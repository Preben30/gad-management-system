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

interface GADActivity {
  id: number;
  activity: string;
  gadPlanId: number;
}

interface ActivitySelectProps {
  value?: string;
  onValueChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  required?: boolean;
  planId?: number; // Filter by plan
}

export function ActivitySelect({
  value,
  onValueChange,
  label = "GAD Activity",
  placeholder = "Select activity...",
  required = false,
  planId,
}: ActivitySelectProps) {
  const [activities, setActivities] = useState<GADActivity[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchActivities = async () => {
      setIsLoading(true);
      try {
        const params: any = {};
        if (planId) {
          params.gadPlanId = planId;
        }
        const response = await axios.get(`${API_URL}/api/gad-activities`, {
          params,
          withCredentials: true,
        });
        setActivities(response.data.data || []);
      } catch (error) {
        console.error("Failed to fetch activities:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchActivities();
  }, [planId]);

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
          {activities.length === 0 ? (
            <div className="p-2 text-sm text-muted-foreground text-center">
              {planId
                ? "No activities in this plan"
                : "No activities available"}
            </div>
          ) : (
            activities.map((activity) => (
              <SelectItem key={activity.id} value={activity.id.toString()}>
                {activity.activity}
              </SelectItem>
            ))
          )}
        </SelectContent>
      </Select>
    </div>
  );
}

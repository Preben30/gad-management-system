import { useEffect, useState } from "react";
import axios from "axios";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { Loader2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface BudgetOverviewData {
  name: string;
  total: number;
  month: number;
  quarter: number;
}

export function Overview() {
  const currentYear = new Date().getFullYear();
  const [data, setData] = useState<BudgetOverviewData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState<string>(
    currentYear.toString()
  );
  const [selectedQuarter, setSelectedQuarter] = useState<string>("all");

  useEffect(() => {
    fetchBudgetOverview();
  }, [selectedYear, selectedQuarter]);

  const fetchBudgetOverview = async () => {
    setIsLoading(true);
    try {
      let url = `${
        import.meta.env.VITE_PUBLIC_API_URL
      }/api/dashboard/budget-overview?year=${selectedYear}`;

      if (selectedQuarter !== "all") {
        url += `&quarter=${selectedQuarter}`;
      }

      const res = await axios.get(url, { withCredentials: true });

      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (error) {
      console.error("Error fetching budget overview:", error);
      setData([]);
    } finally {
      setIsLoading(false);
    }
  };

  const years = Array.from({ length: 5 }, (_, i) => currentYear - 2 + i);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[350px]">
        <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Select value={selectedYear} onValueChange={setSelectedYear}>
          <SelectTrigger className="w-[120px]">
            <SelectValue placeholder="Year" />
          </SelectTrigger>
          <SelectContent>
            {years.map((year) => (
              <SelectItem key={year} value={year.toString()}>
                {year}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={selectedQuarter} onValueChange={setSelectedQuarter}>
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Quarter" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Year</SelectItem>
            <SelectItem value="1">Q1 (Jan-Mar)</SelectItem>
            <SelectItem value="2">Q2 (Apr-Jun)</SelectItem>
            <SelectItem value="3">Q3 (Jul-Sep)</SelectItem>
            <SelectItem value="4">Q4 (Oct-Dec)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {data.length === 0 ? (
        <div className="flex items-center justify-center h-[350px] text-muted-foreground">
          No budget data available for the selected period
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={data}>
            <XAxis
              dataKey="name"
              stroke="#8b5cf6"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="#8b5cf6"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `₱${value.toLocaleString()}`}
            />
            <Bar dataKey="total" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

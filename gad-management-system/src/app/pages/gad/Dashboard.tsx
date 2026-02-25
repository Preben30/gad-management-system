import { useEffect, useState } from "react";
import axios from "axios";
import {
  Activity,
  Bot,
  CircleCheckBig,
  PhilippinePeso,
  Users,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { RecentActivity } from "@/app/_features/dashboard/recent-activity";
import { Overview } from "@/app/_features/dashboard/overview";

interface DashboardKPIs {
  totalBudgetAllocated: number;
  totalActiveGadPlans: number;
  totalAgencies: number;
  totalCompletedGadPlans: number;
}

export function Dashboard() {
  const [kpis, setKpis] = useState<DashboardKPIs | null>(null);
  const [isLoadingKPIs, setIsLoadingKPIs] = useState(true);

  useEffect(() => {
    fetchKPIs();
  }, []);

  const fetchKPIs = async () => {
    setIsLoadingKPIs(true);
    try {
      const res = await axios.get(
        `${import.meta.env.VITE_PUBLIC_API_URL}/api/dashboard/kpis`,
        { withCredentials: true }
      );

      if (res.data.success) {
        setKpis(res.data.data);
      }
    } catch (error) {
      console.error("Error fetching dashboard KPIs:", error);
    } finally {
      setIsLoadingKPIs(false);
    }
  };

  const formatCurrency = (value: number) => {
    if (value >= 1000000) {
      return `₱${(value / 1000000).toFixed(1)}M`;
    } else if (value >= 1000) {
      return `₱${(value / 1000).toFixed(1)}K`;
    }
    return `₱${value.toLocaleString()}`;
  };

  return (
    <>
      {/* ===== Top Heading ===== */}

      <div className="mb-2 flex items-center justify-between space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <div className="flex items-center space-x-2">
          <Button>
            <Bot className="mr-2 h-4 w-4" />
            GAD Plan and Budget
          </Button>
        </div>
      </div>
      <Tabs
        orientation="vertical"
        defaultValue="overview"
        className="space-y-4"
      >
        <div className="w-full overflow-x-auto pb-2"></div>
        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="border-purple-200 bg-purple-50">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-purple-700">
                  Budget Allocated
                </CardTitle>
                <PhilippinePeso className="text-purple-600" />
              </CardHeader>
              <CardContent>
                {isLoadingKPIs ? (
                  <div className="text-2xl font-bold text-purple-700">
                    <Loader2 className="h-6 w-6 animate-spin" />
                  </div>
                ) : (
                  <>
                    <div className="text-2xl font-bold text-purple-700">
                      {formatCurrency(kpis?.totalBudgetAllocated || 0)}
                    </div>
                    <p className="text-muted-foreground text-xs">
                      Total LGU GAD Budget
                    </p>
                  </>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Agencies</CardTitle>
                <Users />
              </CardHeader>
              <CardContent>
                {isLoadingKPIs ? (
                  <div className="text-2xl font-bold">
                    <Loader2 className="h-6 w-6 animate-spin" />
                  </div>
                ) : (
                  <>
                    <div className="text-2xl font-bold">
                      {kpis?.totalAgencies || 0}
                    </div>
                    <p className="text-muted-foreground text-xs">
                      Active stakeholder agencies
                    </p>
                  </>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Completed Plans
                </CardTitle>
                <CircleCheckBig />
              </CardHeader>
              <CardContent>
                {isLoadingKPIs ? (
                  <div className="text-2xl font-bold">
                    <Loader2 className="h-6 w-6 animate-spin" />
                  </div>
                ) : (
                  <>
                    <div className="text-2xl font-bold">
                      {kpis?.totalCompletedGadPlans || 0}
                    </div>
                    <p className="text-muted-foreground text-xs">
                      Approved GAD plans
                    </p>
                  </>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Active Plans
                </CardTitle>
                <Activity />
              </CardHeader>
              <CardContent>
                {isLoadingKPIs ? (
                  <div className="text-2xl font-bold">
                    <Loader2 className="h-6 w-6 animate-spin" />
                  </div>
                ) : (
                  <>
                    <div className="text-2xl font-bold">
                      {kpis?.totalActiveGadPlans || 0}
                    </div>
                    <p className="text-muted-foreground text-xs">
                      Draft, pending, or approved
                    </p>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-7">
            <Card className="col-span-1 lg:col-span-4">
              <CardHeader>
                <CardTitle>Overview</CardTitle>
              </CardHeader>
              <CardContent className="ps-2">
                <Overview />
              </CardContent>
            </Card>
            <Card className="col-span-1 lg:col-span-3">
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>
                  Here’s a summary of your recent activities and updates.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RecentActivity />
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </>
  );
}

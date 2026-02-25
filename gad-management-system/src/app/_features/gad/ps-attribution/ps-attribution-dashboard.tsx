import { useState } from "react";
import { Calculator, TrendingUp, Users, Banknote } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PSAttributionFormDialog } from "./ps-attribution-form-dialog";
import { PSAttributionList } from "./ps-attribution-list";
import { PSCalculator } from "./ps-calculator";

export function PSAttributionDashboard() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedTab, setSelectedTab] = useState("attributions");

  // Mock statistics
  const stats = {
    totalPSCost: 2450000,
    totalPersonnel: 15,
    totalActivities: 12,
    avgAllocation: 18.5,
    monthlyTrend: "+12%",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">
            Personnel Services (PS) Attribution
          </h2>
          <p className="text-muted-foreground">
            Track and compute personnel costs for GAD activities
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => setSelectedTab("calculator")}
          >
            <Calculator className="h-4 w-4" />
            PS Calculator
          </Button>
          {/* <Button onClick={() => setIsFormOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Attribution
          </Button> */}
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total PS Cost</CardTitle>
            <Banknote className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₱{stats.totalPSCost.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              {stats.monthlyTrend} from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Personnel</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalPersonnel}</div>
            <p className="text-xs text-muted-foreground">Active contributors</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Activities</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalActivities}</div>
            <p className="text-xs text-muted-foreground">With PS attribution</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Avg. Allocation
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.avgAllocation}%</div>
            <p className="text-xs text-muted-foreground">Per personnel</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₱
              {(stats.totalPSCost / 12).toLocaleString(undefined, {
                maximumFractionDigits: 0,
              })}
            </div>
            <p className="text-xs text-muted-foreground">Monthly PS cost</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList>
          <TabsTrigger value="attributions">PS Attributions</TabsTrigger>
          <TabsTrigger value="byActivity">By Activity</TabsTrigger>
          <TabsTrigger value="byPersonnel">By Personnel</TabsTrigger>
          <TabsTrigger value="calculator">PS Calculator</TabsTrigger>
        </TabsList>

        <TabsContent value="attributions" className="space-y-4">
          <PSAttributionList />
        </TabsContent>

        <TabsContent value="byActivity" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>PS Attribution by Activity</CardTitle>
              <CardDescription>
                View personnel costs grouped by GAD activity
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Activity grouping view coming soon...
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="byPersonnel" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>PS Attribution by Personnel</CardTitle>
              <CardDescription>
                View GAD activities grouped by personnel member
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Personnel grouping view coming soon...
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="calculator" className="space-y-4">
          <PSCalculator />
        </TabsContent>
      </Tabs>

      {/* Form Dialog */}
      <PSAttributionFormDialog open={isFormOpen} onOpenChange={setIsFormOpen} />
    </div>
  );
}

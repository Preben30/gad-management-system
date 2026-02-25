import React, { useState } from "react";
import { Calculator, Info } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

// Fallback Alert components when '@/components/ui/alert' is not available
function Alert({
  children,
  variant,
}: {
  children: React.ReactNode;
  variant?: "destructive" | string;
}) {
  const className =
    variant === "destructive"
      ? "border rounded-md p-3 bg-red-50 border-red-200"
      : "border rounded-md p-3 bg-gray-50 border-gray-200";
  return (
    <div role="alert" className={className}>
      {children}
    </div>
  );
}

function AlertDescription({ children }: { children: React.ReactNode }) {
  return <div className="ml-2 text-sm">{children}</div>;
}

export function PSCalculator() {
  const [monthlySalary, setMonthlySalary] = useState<number>(35000);
  const [percentageAllocation, setPercentageAllocation] = useState<number>(25);
  const [hoursAllocated, setHoursAllocated] = useState<number>(44);

  const WORKING_DAYS_PER_MONTH = 22;
  const WORKING_HOURS_PER_DAY = 8;
  const WORKING_HOURS_PER_MONTH =
    WORKING_DAYS_PER_MONTH * WORKING_HOURS_PER_DAY; // 176

  // Calculations
  const monthlyCost = monthlySalary * (percentageAllocation / 100);
  const dailyCost = monthlyCost / WORKING_DAYS_PER_MONTH;
  const hourlyCost = dailyCost / WORKING_HOURS_PER_DAY;

  // Calculate percentage from hours
  const percentageFromHours = (hoursAllocated / WORKING_HOURS_PER_MONTH) * 100;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Calculator className="h-5 w-5" />
          <CardTitle>PS Cost Calculator</CardTitle>
        </div>
        <CardDescription>
          Calculate personnel services costs based on salary and allocation
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Working Time Reference */}
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            <div className="space-y-1 text-sm">
              <div className="font-medium">Standard Working Time:</div>
              <div>• Working days per month: {WORKING_DAYS_PER_MONTH} days</div>
              <div>• Working hours per day: {WORKING_HOURS_PER_DAY} hours</div>
              <div>
                • Working hours per month: {WORKING_HOURS_PER_MONTH} hours
              </div>
            </div>
          </AlertDescription>
        </Alert>

        {/* Input Section */}
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="monthlySalary">Monthly Salary (₱)</Label>
            <Input
              id="monthlySalary"
              type="number"
              value={monthlySalary}
              onChange={(e) =>
                setMonthlySalary(parseFloat(e.target.value) || 0)
              }
              placeholder="35000"
            />
            <p className="text-xs text-muted-foreground">
              Employee's monthly salary in Philippine Peso
            </p>
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="percentageAllocation">Allocation (%)</Label>
              <Input
                id="percentageAllocation"
                type="number"
                value={percentageAllocation}
                onChange={(e) => {
                  const value = parseFloat(e.target.value) || 0;
                  setPercentageAllocation(Math.min(100, Math.max(0, value)));
                  // Update hours based on percentage
                  setHoursAllocated(
                    Math.round((value / 100) * WORKING_HOURS_PER_MONTH)
                  );
                }}
                min="0"
                max="100"
                step="0.5"
              />
              <p className="text-xs text-muted-foreground">
                Percentage of time (0-100%)
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="hoursAllocated">Hours Allocated</Label>
              <Input
                id="hoursAllocated"
                type="number"
                value={hoursAllocated}
                onChange={(e) => {
                  const value = parseFloat(e.target.value) || 0;
                  setHoursAllocated(
                    Math.min(WORKING_HOURS_PER_MONTH, Math.max(0, value))
                  );
                  // Update percentage based on hours
                  setPercentageAllocation(
                    parseFloat(
                      ((value / WORKING_HOURS_PER_MONTH) * 100).toFixed(2)
                    )
                  );
                }}
                min="0"
                max={WORKING_HOURS_PER_MONTH}
              />
              <p className="text-xs text-muted-foreground">
                Hours per month (max {WORKING_HOURS_PER_MONTH})
              </p>
            </div>
          </div>

          {percentageFromHours > 100 && (
            <Alert variant="destructive">
              <AlertDescription>
                Warning: Allocation exceeds 100%. Maximum is{" "}
                {WORKING_HOURS_PER_MONTH} hours per month.
              </AlertDescription>
            </Alert>
          )}
        </div>

        <Separator />

        {/* Results Section */}
        <div className="space-y-4">
          <div className="font-semibold text-lg">Computed PS Costs</div>

          <div className="grid grid-cols-2 gap-4">
            <Card className="bg-primary/5 border-primary/20">
              <CardHeader className="pb-3">
                <CardDescription>Monthly Cost</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ₱
                  {monthlyCost.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {percentageAllocation.toFixed(2)}% of ₱
                  {monthlySalary.toLocaleString()}
                </p>
              </CardContent>
            </Card>

            <Card className="bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-900">
              <CardHeader className="pb-3">
                <CardDescription>Daily Cost</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ₱
                  {dailyCost.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Per working day ({WORKING_DAYS_PER_MONTH} days/month)
                </p>
              </CardContent>
            </Card>

            <Card className="bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-900">
              <CardHeader className="pb-3">
                <CardDescription>Hourly Cost</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ₱
                  {hourlyCost.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Per hour ({WORKING_HOURS_PER_DAY} hours/day)
                </p>
              </CardContent>
            </Card>

            <Card className="bg-amber-50 dark:bg-amber-950 border-amber-200 dark:border-amber-900">
              <CardHeader className="pb-3">
                <CardDescription>Total Hours</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {hoursAllocated.toFixed(1)} hrs
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {percentageAllocation.toFixed(2)}% of{" "}
                  {WORKING_HOURS_PER_MONTH} hours
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Formula Reference */}
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            <div className="space-y-1 text-sm">
              <div className="font-medium">Formulas Used:</div>
              <div>• Monthly Cost = Monthly Salary × (Allocation % / 100)</div>
              <div>• Daily Cost = Monthly Cost / {WORKING_DAYS_PER_MONTH}</div>
              <div>• Hourly Cost = Daily Cost / {WORKING_HOURS_PER_DAY}</div>
            </div>
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}

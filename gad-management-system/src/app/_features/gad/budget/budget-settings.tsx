import { useEffect, useState } from "react";
import axios from "axios";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { toast } from "sonner";
import { Loader2, Save, Info, Eye } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const budgetFormSchema = z.object({
  totalAmount: z.number().min(0, "Total amount must be a positive number"),
  description: z.string().min(1, "Description is required"),
});

type BudgetFormValues = z.infer<typeof budgetFormSchema>;

interface Budget {
  id: number;
  totalAmount: number;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export function BudgetSettings() {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [budget, setBudget] = useState<Budget | null>(null);

  // Only GAD Head can edit
  const isGadHead = user?.role_name === "GAD Head";
  const isViewOnly = !isGadHead;

  const form = useForm<BudgetFormValues>({
    resolver: zodResolver(budgetFormSchema),
    defaultValues: {
      totalAmount: 0,
      description: "",
    },
  });

  useEffect(() => {
    fetchBudget();
  }, []);

  const fetchBudget = async () => {
    setIsLoading(true);
    try {
      const res = await axios.get(
        `${import.meta.env.VITE_PUBLIC_API_URL}/api/budget`,
        { withCredentials: true }
      );

      if (res.data.success && res.data.data) {
        const budgetData = res.data.data;
        setBudget(budgetData);
        form.reset({
          totalAmount: budgetData.totalAmount,
          description: budgetData.description,
        });
      }
    } catch (error: any) {
      // If budget not found, that's okay - user will create it
      if (error.response?.status !== 404) {
        console.error("Error fetching budget:", error);
        toast.error("Failed to load budget settings");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (data: BudgetFormValues) => {
    setIsSaving(true);
    try {
      const res = await axios.post(
        `${import.meta.env.VITE_PUBLIC_API_URL}/api/budget`,
        data,
        { withCredentials: true }
      );

      if (res.data.success) {
        toast.success(
          budget
            ? "Budget settings updated successfully!"
            : "Budget settings created successfully!"
        );
        setBudget(res.data.data);
      }
    } catch (error: any) {
      console.error("Failed to save budget:", error);
      toast.error(
        error.response?.data?.message ||
          "Failed to save budget settings. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">
          Budget Settings {isViewOnly && "(View Only)"}
        </h2>
        <p className="text-muted-foreground">
          {isViewOnly
            ? "View the total LGU GAD budget for all plans"
            : "Configure the total LGU GAD budget for all plans"}
        </p>
      </div>

      {isViewOnly && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950">
          <div className="flex items-start gap-3">
            <Eye className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
            <div className="flex-1">
              <h4 className="font-medium text-amber-900 dark:text-amber-100 mb-1">
                View Only Access
              </h4>
              <p className="text-sm text-amber-700 dark:text-amber-300">
                Only GAD Head can edit budget settings. You can view the current
                budget configuration below.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-950">
        <div className="flex items-start gap-3">
          <Info className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
          <div className="flex-1">
            <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-1">
              Budget Information
            </h4>
            <p className="text-sm text-blue-700 dark:text-blue-300">
              This is the total LGU GAD budget that will be distributed across
              all GAD plans. When you create a new GAD plan, it will
              automatically allocate budget from this total amount.
            </p>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            {budget ? "Update Budget Settings" : "Create Budget Settings"}
          </CardTitle>
          <CardDescription>
            {budget
              ? "Modify the total LGU GAD budget amount and description"
              : "Set up the total LGU GAD budget for your organization"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="totalAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Total Budget Amount (PHP) *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="e.g., 5000000"
                        disabled={isViewOnly}
                        {...field}
                        onChange={(e) =>
                          field.onChange(parseFloat(e.target.value) || 0)
                        }
                      />
                    </FormControl>
                    <FormDescription>
                      Enter the total LGU GAD budget in Philippine Peso
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description *</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., Total LGU GAD Budget for all plans"
                        className="min-h-[100px]"
                        disabled={isViewOnly}
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Provide a description for this budget allocation
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {budget && (
                <div className="rounded-lg bg-muted p-4 space-y-2">
                  <p className="text-sm font-medium">
                    Current Budget Information
                  </p>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Created:</span>
                      <p className="font-medium">
                        {new Date(budget.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">
                        Last Updated:
                      </span>
                      <p className="font-medium">
                        {new Date(budget.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {!isViewOnly && (
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => fetchBudget()}
                    disabled={isSaving}
                  >
                    Reset
                  </Button>
                  <Button type="submit" disabled={isSaving}>
                    {isSaving ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" />
                        {budget ? "Update Budget" : "Create Budget"}
                      </>
                    )}
                  </Button>
                </div>
              )}
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}

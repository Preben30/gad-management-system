import { useState } from "react";
import { Sparkles, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import GeneratePlan from "../../_features/ai-inputs/generate-plan";
import GenerateActivities from "../../_features/ai-inputs/generate-activities";

/**
 * AI Generate Page - V2 Prompt-based Generation
 *
 * This page uses the V2 AI generation endpoints which accept natural language prompts
 * instead of structured fields. This makes it easier for users to describe what they
 * need without filling out multiple form fields.
 *
 * V2 Endpoints:
 * - POST /api/gad-plans/ai/generate-one-v2 (for GAD Plans)
 * - POST /api/gad-activities/ai/generate-one-v2 (for single activity)
 * - POST /api/gad-activities/ai/generate-multiple-v2 (for multiple activities)
 *
 * Benefits of V2 over V1:
 * - Simpler user experience (one prompt field vs multiple fields)
 * - More flexible input (natural language descriptions)
 * - Better AI understanding of context
 * - Faster form completion
 */
const AIGenerate = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("plan");

  const handleBackClick = () => {
    navigate("/gad/plans");
  };

  return (
    <div className="container mx-auto">
      <div className="my-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleBackClick}
          className="gap-2"
        >
          <ArrowLeft size={16} />
          Back to Plans
        </Button>
      </div>

      <div className="my-4">
        <Card className="border-2 border-primary/20">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Sparkles className="h-6 w-6 text-primary" />
              </div>
              <div>
                <CardTitle className="text-2xl">
                  AI-Powered GAD Generation
                </CardTitle>
                <CardDescription className="mt-1">
                  Describe what you need in natural language, and let AI
                  generate comprehensive GAD plans and activities for you.
                  Simply write a prompt describing your requirements.
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className="w-full"
            >
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="plan" className="gap-2">
                  <Sparkles className="h-4 w-4" />
                  Generate Plan
                </TabsTrigger>
                <TabsTrigger value="activities" className="gap-2">
                  <Sparkles className="h-4 w-4" />
                  Generate Activities
                </TabsTrigger>
              </TabsList>

              <TabsContent value="plan" className="space-y-4">
                <GeneratePlan />
              </TabsContent>

              <TabsContent value="activities" className="space-y-4">
                <GenerateActivities />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AIGenerate;

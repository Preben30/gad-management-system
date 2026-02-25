import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import {
  ArrowLeft,
  Plus,
  Eye,
  Trash2,
  Library,
  Loader2,
  MoveUp,
  MoveDown,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAnalyticsStore } from "../store";
import { QuestionBuilder } from "./question-builder";
import { QuestionBankBrowser } from "./question-bank-browser";
import type { CreateQuestionRequest, SurveyQuestion } from "../types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface QuestionCardProps {
  question: SurveyQuestion;
  onDelete: (id: number) => void;
  onMoveUp: (id: number) => void;
  onMoveDown: (id: number) => void;
  isFirst: boolean;
  isLast: boolean;
}

function QuestionCard({
  question,
  onDelete,
  onMoveUp,
  onMoveDown,
  isFirst,
  isLast,
}: QuestionCardProps) {
  const getQuestionTypeLabel = (type: SurveyQuestion["questionType"]) => {
    const labels: Record<SurveyQuestion["questionType"], string> = {
      MultipleChoice: "Multiple Choice",
      Checkbox: "Checkbox",
      ShortText: "Short Text",
      LongText: "Long Text",
      Rating: "Rating",
      Scale: "Scale",
      YesNo: "Yes/No",
      Dropdown: "Dropdown",
      RankingOrder: "Ranking",
    };
    return labels[type];
  };

  return (
    <div className="rounded-lg border bg-card p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start gap-3">
        <div className="flex flex-col gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={() => onMoveUp(question.id)}
            disabled={isFirst}
          >
            <MoveUp className="h-3 w-3" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={() => onMoveDown(question.id)}
            disabled={isLast}
          >
            <MoveDown className="h-3 w-3" />
          </Button>
        </div>

        <div className="flex-1 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1">
              <p className="font-medium">{question.questionText}</p>
              <div className="flex items-center gap-2 mt-2">
                <Badge variant="outline" className="text-xs">
                  {getQuestionTypeLabel(question.questionType)}
                </Badge>
                <Badge variant="secondary" className="text-xs">
                  {question.category}
                </Badge>
                {question.isRequired && (
                  <Badge variant="destructive" className="text-xs">
                    Required
                  </Badge>
                )}
              </div>
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => onDelete(question.id)}
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>

          {question.options && question.options.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {question.options.slice(0, 3).map((option, idx) => (
                <span key={idx} className="text-xs bg-muted px-2 py-1 rounded">
                  {option}
                </span>
              ))}
              {question.options.length > 3 && (
                <span className="text-xs text-muted-foreground px-2 py-1">
                  +{question.options.length - 3} more
                </span>
              )}
            </div>
          )}

          {question.settings && (
            <div className="text-xs text-muted-foreground">
              {question.settings.min !== undefined &&
                question.settings.max !== undefined && (
                  <span>
                    Scale: {question.settings.min} - {question.settings.max}
                  </span>
                )}
              {question.settings.allowOther && (
                <span className="ml-2">• Allows "Other"</span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function SurveyEditor() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"custom" | "bank">("custom");
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [questionToDelete, setQuestionToDelete] = useState<number | null>(null);

  const {
    currentSurvey,
    currentQuestions,
    isLoading,
    fetchSurveyById,
    fetchSurveyQuestions,
    addQuestion,
    bulkAddQuestions,
    deleteQuestion,
    updateQuestion,
    createQuestionBank,
  } = useAnalyticsStore();

  useEffect(() => {
    if (id) {
      fetchSurveyById(Number(id));
      fetchSurveyQuestions(Number(id));
    }
  }, [id, fetchSurveyById, fetchSurveyQuestions]);

  const handleAddQuestion = async (
    question: Omit<CreateQuestionRequest, "surveyId">,
    saveToBank?: boolean
  ) => {
    if (!id) return;

    const newQuestion: CreateQuestionRequest = {
      ...question,
      surveyId: Number(id),
    };

    try {
      // Add question to survey
      await addQuestion(newQuestion);

      // If user wants to save to question bank
      if (saveToBank) {
        try {
          await createQuestionBank({
            question: question.questionText,
            questionType: question.questionType,
            category: question.category,
            options: question.options,
            settings: question.settings,
            isTemplate: true,
          });
          toast.success("Question added to survey and saved to Question Bank!");
        } catch (error) {
          console.error("Error saving to question bank:", error);
          toast.error(
            "Question added to survey but failed to save to Question Bank"
          );
        }
      } else {
        toast.success("Question added to survey!");
      }

      // Refresh questions list
      await fetchSurveyQuestions(Number(id));
    } catch (error: any) {
      console.error("Error adding question:", error);
      toast.error(error.message || "Failed to add question to survey");
    }
  };

  const handleBulkAddQuestions = async (
    questions: Omit<CreateQuestionRequest, "surveyId">[]
  ) => {
    if (!id) return;

    const questionsWithSurveyId = questions.map((q) => ({
      ...q,
      surveyId: Number(id),
    }));

    try {
      await bulkAddQuestions({
        surveyId: Number(id),
        questions: questionsWithSurveyId,
      });

      // Refresh questions list
      await fetchSurveyQuestions(Number(id));
      toast.success(
        `${questions.length} question(s) added from Question Bank!`
      );
    } catch (error: any) {
      console.error("Error adding questions from bank:", error);
      toast.error(
        error.message || "Failed to add questions from Question Bank"
      );
    }
  };

  const handleDeleteQuestion = (questionId: number) => {
    setQuestionToDelete(questionId);
    setShowDeleteDialog(true);
  };

  const confirmDelete = async () => {
    if (!id || !questionToDelete) return;

    try {
      await deleteQuestion(Number(id), questionToDelete);
      toast.success("Question deleted successfully");
      setShowDeleteDialog(false);
      setQuestionToDelete(null);
    } catch (error: any) {
      console.error("Failed to delete question:", error);
      toast.error(error.response?.data?.message || "Failed to delete question");
    }
  };

  const handleMoveQuestion = async (
    questionId: number,
    direction: "up" | "down"
  ) => {
    if (!id) return;

    const currentIndex = currentQuestions.findIndex((q) => q.id === questionId);
    if (currentIndex === -1) return;

    const newIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;
    if (newIndex < 0 || newIndex >= currentQuestions.length) return;

    const currentQuestion = currentQuestions[currentIndex];
    const targetQuestion = currentQuestions[newIndex];

    // Swap order indices
    await updateQuestion(Number(id), currentQuestion.id, {
      orderIndex: targetQuestion.orderIndex,
    });
    await updateQuestion(Number(id), targetQuestion.id, {
      orderIndex: currentQuestion.orderIndex,
    });

    // Refetch to get updated order
    await fetchSurveyQuestions(Number(id));
  };

  const handlePreview = () => {
    if (currentSurvey?.shareLink) {
      window.open(`/survey/${currentSurvey.shareLink}`, "_blank");
    }
  };

  if (isLoading && !currentSurvey) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!currentSurvey) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <p className="text-muted-foreground">Survey not found</p>
        <Button onClick={() => navigate("/gad/assessments")} className="mt-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Surveys
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/gad/assessments")}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{currentSurvey.title}</h1>
            <p className="text-muted-foreground">{currentSurvey.description}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge
            variant={
              currentSurvey.status === "Active" ? "default" : "secondary"
            }
          >
            {currentSurvey.status}
          </Badge>
          <Button variant="outline" onClick={handlePreview}>
            <Eye className="mr-2 h-4 w-4" />
            Preview
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Questions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{currentQuestions.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Responses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {currentSurvey.responseCount}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">
              Completion Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {currentSurvey.completionRate?.toFixed(1) || 0}%
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Question Management */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Question List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Questions</h2>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate(`/gad/assessments/${id}/responses`)}
            >
              View Responses
            </Button>
          </div>

          {currentQuestions.length === 0 ? (
            <Card className="p-12 text-center">
              <p className="text-muted-foreground">
                No questions added yet. Create your first question using the
                builder.
              </p>
            </Card>
          ) : (
            <div className="space-y-3">
              {currentQuestions.map((question, index) => (
                <QuestionCard
                  key={question.id}
                  question={question}
                  onDelete={handleDeleteQuestion}
                  onMoveUp={(id) => handleMoveQuestion(id, "up")}
                  onMoveDown={(id) => handleMoveQuestion(id, "down")}
                  isFirst={index === 0}
                  isLast={index === currentQuestions.length - 1}
                />
              ))}
            </div>
          )}
        </div>

        {/* Question Builder Sidebar */}
        <div className="space-y-4">
          <Tabs
            value={activeTab}
            onValueChange={(v) => setActiveTab(v as "custom" | "bank")}
          >
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="custom">
                <Plus className="mr-2 h-4 w-4" />
                Custom
              </TabsTrigger>
              <TabsTrigger value="bank">
                <Library className="mr-2 h-4 w-4" />
                Question Bank
              </TabsTrigger>
            </TabsList>

            <TabsContent value="custom" className="mt-4">
              <QuestionBuilder
                orderIndex={currentQuestions.length + 1}
                onAdd={handleAddQuestion}
              />
            </TabsContent>

            <TabsContent value="bank" className="mt-4">
              <QuestionBankBrowser
                surveyId={Number(id)}
                onSelectQuestions={handleBulkAddQuestions}
                nextOrderIndex={currentQuestions.length + 1}
              />
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Question</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this question? This action cannot
              be undone and will affect all existing responses.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Filter,
  BarChart3,
  Library,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useAnalyticsStore } from "../store";
import type {
  QuestionBank,
  CreateQuestionBankRequest,
  UpdateQuestionBankRequest,
  SurveyQuestion,
} from "../types";

const categoryOptions = [
  { value: "all", label: "All Categories" },
  { value: "Demographics", label: "Demographics" },
  { value: "Training", label: "Training" },
  { value: "WorkEnvironment", label: "Work Environment" },
  { value: "GenderSensitivity", label: "Gender Sensitivity" },
  { value: "PolicyAwareness", label: "Policy Awareness" },
  { value: "ResourceAllocation", label: "Resource Allocation" },
  { value: "Impact", label: "Impact" },
  { value: "Satisfaction", label: "Satisfaction" },
  { value: "Custom", label: "Custom" },
];

const questionTypeOptions: Array<{
  value: SurveyQuestion["questionType"];
  label: string;
}> = [
  { value: "MultipleChoice", label: "Multiple Choice" },
  { value: "Checkbox", label: "Checkbox" },
  { value: "ShortText", label: "Short Text" },
  { value: "LongText", label: "Long Text" },
  { value: "Rating", label: "Rating" },
  { value: "Scale", label: "Scale" },
  { value: "YesNo", label: "Yes/No" },
  { value: "Dropdown", label: "Dropdown" },
  { value: "RankingOrder", label: "Ranking Order" },
];

export function QuestionBankManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState<QuestionBank | null>(
    null
  );

  const {
    questionBanks,
    isLoading,
    fetchQuestionBanks,
    createQuestionBank,
    updateQuestionBank,
    deleteQuestionBank,
  } = useAnalyticsStore();

  useEffect(() => {
    const filters: any = {};
    if (categoryFilter !== "all") filters.category = categoryFilter;
    if (typeFilter !== "all") filters.questionType = typeFilter;

    fetchQuestionBanks(filters);
  }, [categoryFilter, typeFilter, fetchQuestionBanks]);

  const filteredQuestions = questionBanks.filter((q) =>
    q.question.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreate = () => {
    setSelectedQuestion(null);
    setShowCreateDialog(true);
  };

  const handleEdit = (question: QuestionBank) => {
    setSelectedQuestion(question);
    setShowEditDialog(true);
  };

  const handleDelete = (question: QuestionBank) => {
    setSelectedQuestion(question);
    setShowDeleteDialog(true);
  };

  const confirmDelete = async () => {
    if (selectedQuestion) {
      await deleteQuestionBank(selectedQuestion.id);
      setShowDeleteDialog(false);
      setSelectedQuestion(null);
    }
  };

  const getQuestionTypeLabel = (type: SurveyQuestion["questionType"]) => {
    const option = questionTypeOptions.find((o) => o.value === type);
    return option?.label || type;
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Library className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold">Question Bank</h1>
            <p className="text-muted-foreground">
              Manage reusable question templates
            </p>
          </div>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Create Question
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Total Questions
                </p>
                <p className="text-2xl font-bold">{questionBanks.length}</p>
              </div>
              <Library className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Templates
                </p>
                <p className="text-2xl font-bold">
                  {questionBanks.filter((q) => q.isTemplate).length}
                </p>
              </div>
              <Filter className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Total Usage
                </p>
                <p className="text-2xl font-bold">
                  {questionBanks.reduce((sum, q) => sum + q.usageCount, 0)}
                </p>
              </div>
              <BarChart3 className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search questions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              {categoryOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {questionTypeOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Question List */}
      {isLoading ? (
        <div className="flex items-center justify-center p-12">
          <div className="text-sm text-muted-foreground">Loading...</div>
        </div>
      ) : filteredQuestions.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-muted-foreground">
            No questions found. Create your first question template.
          </p>
        </Card>
      ) : (
        <div className="grid gap-3">
          {filteredQuestions.map((question) => (
            <Card
              key={question.id}
              className="hover:shadow-md transition-shadow"
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-2">
                    <p className="font-medium">{question.question}</p>

                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {getQuestionTypeLabel(question.questionType)}
                      </Badge>
                      <Badge variant="secondary" className="text-xs">
                        {question.category}
                      </Badge>
                      {question.isTemplate && (
                        <Badge variant="default" className="text-xs">
                          Template
                        </Badge>
                      )}
                      <span className="text-xs text-muted-foreground">
                        Used {question.usageCount}x
                      </span>
                    </div>

                    {question.options && question.options.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {question.options.slice(0, 4).map((option, idx) => (
                          <span
                            key={idx}
                            className="text-xs bg-muted px-2 py-0.5 rounded"
                          >
                            {option}
                          </span>
                        ))}
                        {question.options.length > 4 && (
                          <span className="text-xs text-muted-foreground px-2 py-0.5">
                            +{question.options.length - 4} more
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(question)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(question)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Dialog */}
      <QuestionBankDialog
        open={showCreateDialog || showEditDialog}
        onOpenChange={(open) => {
          setShowCreateDialog(open && !selectedQuestion);
          setShowEditDialog(open && !!selectedQuestion);
        }}
        question={selectedQuestion}
        onSave={async (data) => {
          if (selectedQuestion) {
            await updateQuestionBank(
              selectedQuestion.id,
              data as UpdateQuestionBankRequest
            );
            setShowEditDialog(false);
          } else {
            await createQuestionBank(data as CreateQuestionBankRequest);
            setShowCreateDialog(false);
          }
          setSelectedQuestion(null);
        }}
      />

      {/* Delete Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Question</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this question? This action cannot
              be undone.
              {selectedQuestion && selectedQuestion.usageCount > 0 && (
                <span className="block mt-2 text-amber-600 font-medium">
                  Warning: This question is currently used in{" "}
                  {selectedQuestion.usageCount} survey
                  {selectedQuestion.usageCount !== 1 ? "s" : ""}.
                </span>
              )}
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

interface QuestionBankDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  question: QuestionBank | null;
  onSave: (data: CreateQuestionBankRequest | UpdateQuestionBankRequest) => void;
}

function QuestionBankDialog({
  open,
  onOpenChange,
  question,
  onSave,
}: QuestionBankDialogProps) {
  const [formData, setFormData] = useState<CreateQuestionBankRequest>({
    question: "",
    questionType: "ShortText",
    category: "Custom",
    options: [],
    isTemplate: true,
  });
  const [optionInput, setOptionInput] = useState("");

  useEffect(() => {
    if (question) {
      setFormData({
        question: question.question,
        questionType: question.questionType,
        category: question.category,
        options: question.options || [],
        isTemplate: question.isTemplate,
      });
    } else {
      setFormData({
        question: "",
        questionType: "ShortText",
        category: "Custom",
        options: [],
        isTemplate: true,
      });
    }
  }, [question, open]);

  const handleAddOption = () => {
    if (optionInput.trim()) {
      setFormData({
        ...formData,
        options: [...(formData.options || []), optionInput.trim()],
      });
      setOptionInput("");
    }
  };

  const handleRemoveOption = (index: number) => {
    setFormData({
      ...formData,
      options: formData.options?.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const needsOptions = [
    "MultipleChoice",
    "Checkbox",
    "Dropdown",
    "RankingOrder",
  ].includes(formData.questionType);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {question ? "Edit Question" : "Create Question"}
          </DialogTitle>
          <DialogDescription>
            {question
              ? "Update the question template"
              : "Create a reusable question template for surveys"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="question">Question Text *</Label>
            <Textarea
              id="question"
              placeholder="Enter your question..."
              value={formData.question}
              onChange={(e) =>
                setFormData({ ...formData, question: e.target.value })
              }
              required
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="type">Question Type *</Label>
              <Select
                value={formData.questionType}
                onValueChange={(value) =>
                  setFormData({
                    ...formData,
                    questionType: value as SurveyQuestion["questionType"],
                  })
                }
              >
                <SelectTrigger id="type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {questionTypeOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Select
                value={formData.category}
                onValueChange={(value) =>
                  setFormData({
                    ...formData,
                    category: value as SurveyQuestion["category"],
                  })
                }
              >
                <SelectTrigger id="category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categoryOptions
                    .filter((opt) => opt.value !== "all")
                    .map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {needsOptions && (
            <div className="space-y-2">
              <Label>Options *</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="Add an option..."
                  value={optionInput}
                  onChange={(e) => setOptionInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddOption();
                    }
                  }}
                />
                <Button type="button" onClick={handleAddOption}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              {formData.options && formData.options.length > 0 && (
                <div className="space-y-2 mt-2">
                  {formData.options.map((option, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-2 bg-muted p-2 rounded"
                    >
                      <span className="flex-1 text-sm">{option}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => handleRemoveOption(index)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex items-center space-x-2">
            <Checkbox
              id="template"
              checked={formData.isTemplate}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, isTemplate: !!checked })
              }
            />
            <Label htmlFor="template" className="text-sm font-normal">
              Mark as template (available in Question Bank Browser)
            </Label>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                !formData.question ||
                (needsOptions &&
                  (!formData.options || formData.options.length === 0))
              }
            >
              {question ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

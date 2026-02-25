import { useState, useEffect } from "react";
import { Search, Plus, Filter, Check } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAnalyticsStore } from "../store";
import type { CreateQuestionRequest } from "../types";

interface QuestionBankBrowserProps {
  surveyId: number;
  onSelectQuestions: (
    questions: Omit<CreateQuestionRequest, "surveyId">[]
  ) => void;
  nextOrderIndex: number;
}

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

const questionTypeOptions = [
  { value: "all", label: "All Types" },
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

export function QuestionBankBrowser({
  onSelectQuestions,
  nextOrderIndex,
}: QuestionBankBrowserProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [selectedQuestions, setSelectedQuestions] = useState<Set<number>>(
    new Set()
  );

  const { questionBanks, isLoading, fetchQuestionBanks } = useAnalyticsStore();

  useEffect(() => {
    const filters: any = { isTemplate: true };
    if (categoryFilter !== "all") filters.category = categoryFilter;
    if (typeFilter !== "all") filters.questionType = typeFilter;

    fetchQuestionBanks(filters);
  }, [categoryFilter, typeFilter, fetchQuestionBanks]);

  const filteredQuestions = questionBanks.filter((q) =>
    q.question.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleQuestion = (questionId: number) => {
    const newSelected = new Set(selectedQuestions);
    if (newSelected.has(questionId)) {
      newSelected.delete(questionId);
    } else {
      newSelected.add(questionId);
    }
    setSelectedQuestions(newSelected);
  };

  const handleAddSelected = () => {
    const questionsToAdd: Omit<CreateQuestionRequest, "surveyId">[] = [];
    let orderIndex = nextOrderIndex;

    selectedQuestions.forEach((questionId) => {
      const question = questionBanks.find((q) => q.id === questionId);
      if (question) {
        // When adding from question bank, only send questionBankId, isRequired, and order
        // The backend will copy question details from the question bank
        questionsToAdd.push({
          questionBankId: question.id,
          questionText: question.question, // Keep for type compatibility but won't be sent to API
          questionType: question.questionType, // Keep for type compatibility
          category: question.category, // Keep for type compatibility
          options: question.options || undefined,
          isRequired: true,
          orderIndex: orderIndex++,
        });
      }
    });

    onSelectQuestions(questionsToAdd);
    setSelectedQuestions(new Set());
  };

  const getQuestionTypeLabel = (type: string) => {
    const option = questionTypeOptions.find((o) => o.value === type);
    return option?.label || type;
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Question Bank</h3>
        {selectedQuestions.size > 0 && (
          <Button onClick={handleAddSelected} size="sm">
            <Plus className="mr-2 h-4 w-4" />
            Add {selectedQuestions.size} Selected
          </Button>
        )}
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
      <ScrollArea className="h-[400px] rounded-md border">
        {isLoading ? (
          <div className="flex items-center justify-center p-8">
            <div className="text-sm text-muted-foreground">
              Loading questions...
            </div>
          </div>
        ) : filteredQuestions.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-8 text-center">
            <Filter className="h-12 w-12 text-muted-foreground mb-3" />
            <p className="text-sm text-muted-foreground">
              No questions found. Try adjusting your filters.
            </p>
          </div>
        ) : (
          <div className="p-4 space-y-2">
            {filteredQuestions.map((question) => (
              <Card
                key={question.id}
                className={`cursor-pointer transition-colors ${
                  selectedQuestions.has(question.id)
                    ? "border-primary bg-primary/5"
                    : "hover:bg-muted/50"
                }`}
                onClick={() => toggleQuestion(question.id)}
              >
                <CardContent className="p-3">
                  <div className="flex items-start gap-3">
                    <Checkbox
                      checked={selectedQuestions.has(question.id)}
                      onCheckedChange={() => toggleQuestion(question.id)}
                      onClick={(e) => e.stopPropagation()}
                    />

                    <div className="flex-1 space-y-2">
                      <p className="text-sm font-medium leading-tight">
                        {question.question}
                      </p>

                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {getQuestionTypeLabel(question.questionType)}
                        </Badge>
                        <Badge variant="secondary" className="text-xs">
                          {question.category}
                        </Badge>
                        {question.usageCount > 0 && (
                          <span className="text-xs text-muted-foreground">
                            Used {question.usageCount}x
                          </span>
                        )}
                      </div>

                      {question.options && question.options.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {question.options.slice(0, 3).map((option, idx) => (
                            <span
                              key={idx}
                              className="text-xs bg-muted px-2 py-0.5 rounded"
                            >
                              {option}
                            </span>
                          ))}
                          {question.options.length > 3 && (
                            <span className="text-xs text-muted-foreground px-2 py-0.5">
                              +{question.options.length - 3} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {selectedQuestions.has(question.id) && (
                      <Check className="h-5 w-5 text-primary flex-shrink-0" />
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </ScrollArea>

      {/* Footer */}
      {filteredQuestions.length > 0 && (
        <div className="text-xs text-muted-foreground text-center">
          Showing {filteredQuestions.length} question
          {filteredQuestions.length !== 1 ? "s" : ""}
        </div>
      )}
    </div>
  );
}

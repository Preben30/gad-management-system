import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ArrowLeft,
  Plus,
  Save,
  ChevronUp,
  ChevronDown,
  Trash2,
  Eye,
  BookOpen,
  Wand2,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";
import { useAnalyticsStore } from "../store";

interface Question {
  id: string;
  questionText: string;
  questionType: string;
  questionCategory: string;
  options: string[];
  required: boolean;
  weight: number;
  tags: string[];
}

const SurveyBuilder = () => {
  const { createSurvey, isLoading } = useAnalyticsStore();

  // Survey Details
  const [surveyTitle, setSurveyTitle] = useState("");
  const [surveyDescription, setSurveyDescription] = useState("");
  const [surveyType, setSurveyType] = useState("");
  const [targetAudience, setTargetAudience] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [anonymous, setAnonymous] = useState(true);

  // Questions and Dialogs
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<Question>({
    id: "",
    questionText: "",
    questionType: "Likert",
    questionCategory: "Technical Skills",
    options: [
      "1 - Very Low",
      "2 - Low",
      "3 - Moderate",
      "4 - High",
      "5 - Very High",
    ],
    required: true,
    weight: 1,
    tags: [],
  });

  // Dialog states
  const [showQuestionBankDialog, setShowQuestionBankDialog] = useState(false);
  const [showTemplateDialog, setShowTemplateDialog] = useState(false);
  const [showPreviewDialog, setShowPreviewDialog] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);

  const questionTypes = [
    { value: "Likert", label: "Likert Scale (1-5)", icon: "📊" },
    { value: "Rating", label: "Rating Scale", icon: "⭐" },
    { value: "MultipleChoice", label: "Multiple Choice", icon: "🔘" },
    { value: "Checkbox", label: "Checkbox", icon: "☑️" },
    { value: "Text", label: "Short Text", icon: "📝" },
    { value: "LongText", label: "Long Text", icon: "📄" },
    { value: "Ranking", label: "Ranking", icon: "🔢" },
    { value: "Slider", label: "Slider", icon: "🎚️" },
  ];

  const categories = [
    "Technical Skills",
    "Analytical Skills",
    "Policy Implementation",
    "Communication",
    "Leadership",
    "Training & Development",
    "Other",
  ];

  // Question Bank Templates
  const questionBank = {
    TrainingNeedsAssessment: [
      {
        questionText:
          "Rate your current knowledge of Gender-Responsive Budgeting",
        questionType: "Likert",
        questionCategory: "Technical Skills",
        options: [
          "1 - Very Low",
          "2 - Low",
          "3 - Moderate",
          "4 - High",
          "5 - Very High",
        ],
        tags: ["training", "budget", "grb"],
      },
      {
        questionText: "How confident are you in conducting gender analysis?",
        questionType: "Likert",
        questionCategory: "Analytical Skills",
        options: [
          "1 - Not confident",
          "2 - Slightly confident",
          "3 - Moderately confident",
          "4 - Very confident",
          "5 - Extremely confident",
        ],
        tags: ["gender-analysis", "skills"],
      },
      {
        questionText: "What training format do you prefer?",
        questionType: "MultipleChoice",
        questionCategory: "Training & Development",
        options: [
          "Face-to-face workshop",
          "Online training",
          "Blended learning",
          "Self-paced modules",
          "Mentoring",
        ],
        tags: ["format", "preference"],
      },
    ],
    ProgramEvaluation: [
      {
        questionText:
          "How would you rate the overall effectiveness of this GAD program?",
        questionType: "Rating",
        questionCategory: "Program Assessment",
        options: ["1 Star", "2 Stars", "3 Stars", "4 Stars", "5 Stars"],
        tags: ["effectiveness", "rating"],
      },
      {
        questionText: "What aspects of the program were most valuable?",
        questionType: "Checkbox",
        questionCategory: "Program Assessment",
        options: [
          "Content quality",
          "Facilitator expertise",
          "Interactive activities",
          "Networking opportunities",
          "Materials provided",
        ],
        tags: ["valuable-aspects", "feedback"],
      },
    ],
    GenderAudit: [
      {
        questionText: "Does your office have a designated GAD Focal Point?",
        questionType: "MultipleChoice",
        questionCategory: "Organizational Structure",
        options: [
          "Yes, and they are active",
          "Yes, but not very active",
          "No, but needed",
          "No, not applicable",
        ],
        tags: ["focal-point", "structure"],
      },
    ],
  };

  // Survey Templates
  const surveyTemplates = {
    TrainingNeedsAssessment: {
      title: "FY2026 GAD Training Needs Assessment",
      description:
        "Identify training priorities and skill gaps for GAD implementation",
      targetAudience: "All Staff",
    },
    ProgramEvaluation: {
      title: "GAD Program Evaluation Survey",
      description:
        "Evaluate the effectiveness and impact of completed GAD activities",
      targetAudience: "Program Participants",
    },
    FocalPointAssessment: {
      title: "GAD Focal Point Capacity Assessment",
      description: "Assess the capacity and support needs of GAD Focal Points",
      targetAudience: "GAD Focal Points",
    },
    GenderAudit: {
      title: "Organizational Gender Audit",
      description:
        "Comprehensive assessment of gender mainstreaming in policies and practices",
      targetAudience: "Management",
    },
  };

  const addQuestion = () => {
    if (currentQuestion.questionText.trim()) {
      const newQuestion = {
        ...currentQuestion,
        id: `q_${Date.now()}`,
        tags: currentQuestion.tags.filter((tag) => tag.trim() !== ""),
      };
      setQuestions([...questions, newQuestion]);
      setCurrentQuestion({
        id: "",
        questionText: "",
        questionType: "Likert",
        questionCategory: "Technical Skills",
        options: [
          "1 - Very Low",
          "2 - Low",
          "3 - Moderate",
          "4 - High",
          "5 - Very High",
        ],
        required: true,
        weight: 1,
        tags: [],
      });
    }
  };

  const removeQuestion = (id: string) => {
    setQuestions(questions.filter((q) => q.id !== id));
  };

  const moveQuestion = (id: string, direction: "up" | "down") => {
    const index = questions.findIndex((q) => q.id === id);
    if (direction === "up" && index > 0) {
      const newQuestions = [...questions];
      [newQuestions[index], newQuestions[index - 1]] = [
        newQuestions[index - 1],
        newQuestions[index],
      ];
      setQuestions(newQuestions);
    } else if (direction === "down" && index < questions.length - 1) {
      const newQuestions = [...questions];
      [newQuestions[index], newQuestions[index + 1]] = [
        newQuestions[index + 1],
        newQuestions[index],
      ];
      setQuestions(newQuestions);
    }
  };

  const updateQuestionOptions = (value: string, index: number) => {
    const newOptions = [...currentQuestion.options];
    newOptions[index] = value;
    setCurrentQuestion({ ...currentQuestion, options: newOptions });
  };

  const addOption = () => {
    setCurrentQuestion({
      ...currentQuestion,
      options: [...currentQuestion.options, ""],
    });
  };

  const removeOption = (index: number) => {
    const newOptions = currentQuestion.options.filter((_, i) => i !== index);
    setCurrentQuestion({ ...currentQuestion, options: newOptions });
  };

  const addQuestionsFromBank = (selectedQuestions: any[]) => {
    const newQuestions = selectedQuestions.map((q) => ({
      id: `q_${Date.now()}_${Math.random()}`,
      ...q,
      required: true,
      weight: 1,
    }));
    setQuestions([...questions, ...newQuestions]);
    setShowQuestionBankDialog(false);
  };

  const applyTemplate = (templateKey: string) => {
    const template =
      surveyTemplates[templateKey as keyof typeof surveyTemplates];
    if (template) {
      setSurveyTitle(template.title);
      setSurveyDescription(template.description);
      setTargetAudience(template.targetAudience);
      setSurveyType(templateKey);

      // Add template questions if available
      const templateQuestions =
        questionBank[templateKey as keyof typeof questionBank] || [];
      if (templateQuestions.length > 0) {
        addQuestionsFromBank(templateQuestions);
      }
    }
    setShowTemplateDialog(false);
  };

  const handleSubmit = async (saveType: "draft" | "publish") => {
    const surveyData = {
      title: surveyTitle,
      description: surveyDescription,
      surveyType: surveyType as any,
      startDate,
      endDate,
      settings: {
        allowAnonymous: anonymous,
        requireAuth: !anonymous,
        allowMultiple: false,
        showResults: false,
      },
    };

    try {
      await createSurvey(surveyData);
      setShowSaveDialog(false);
      alert(
        saveType === "draft"
          ? "Survey saved as draft!"
          : "Survey published successfully!"
      );
      // Handle success (e.g., redirect or show success message)
    } catch (error) {
      console.error("Failed to create survey:", error);
      alert("Failed to save survey. Please try again.");
    }
  };

  const getQuestionTypeOptions = (type: string) => {
    switch (type) {
      case "Likert":
        return [
          "1 - Very Low",
          "2 - Low",
          "3 - Moderate",
          "4 - High",
          "5 - Very High",
        ];
      case "Rating":
        return ["1 Star", "2 Stars", "3 Stars", "4 Stars", "5 Stars"];
      case "MultipleChoice":
        return ["Option 1", "Option 2", "Option 3", "Option 4"];
      case "Checkbox":
        return ["Choice 1", "Choice 2", "Choice 3"];
      default:
        return [];
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Surveys
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Create New Survey
            </h1>
            <p className="text-gray-600">
              Design your assessment to collect valuable insights
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowTemplateDialog(true)}>
            <Wand2 className="h-4 w-4 mr-2" />
            Templates
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowQuestionBankDialog(true)}
          >
            <BookOpen className="h-4 w-4 mr-2" />
            Question Bank
          </Button>
          <Button variant="outline" onClick={() => setShowPreviewDialog(true)}>
            <Eye className="h-4 w-4 mr-2" />
            Preview
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowSaveDialog(true)}
            disabled={isLoading}
          >
            <Save className="h-4 w-4 mr-2" />
            Save
          </Button>
        </div>
      </div>

      {/* Step 1: Survey Details */}
      <Card>
        <CardHeader>
          <CardTitle>Step 1: Survey Details</CardTitle>
          <CardDescription>Basic information about your survey</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2 space-y-2">
              <Label htmlFor="title">Survey Title *</Label>
              <Input
                id="title"
                value={surveyTitle}
                onChange={(e) => setSurveyTitle(e.target.value)}
                placeholder="e.g., GAD Training Needs Assessment 2026"
              />
            </div>

            <div className="md:col-span-2 space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={surveyDescription}
                onChange={(e) => setSurveyDescription(e.target.value)}
                placeholder="Briefly describe the purpose and goals of this survey"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="surveyType">Survey Type *</Label>
              <Select value={surveyType} onValueChange={setSurveyType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select survey type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="TrainingNeedsAssessment">
                    🎓 Training Needs Assessment
                  </SelectItem>
                  <SelectItem value="ProgramEvaluation">
                    📊 Program Evaluation
                  </SelectItem>
                  <SelectItem value="FocalPointAssessment">
                    👥 GAD Focal Point Assessment
                  </SelectItem>
                  <SelectItem value="GenderAudit">⚖️ Gender Audit</SelectItem>
                  <SelectItem value="CustomSurvey">📋 Custom Survey</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="targetAudience">Target Audience</Label>
              <Select value={targetAudience} onValueChange={setTargetAudience}>
                <SelectTrigger>
                  <SelectValue placeholder="Select audience" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All Staff">All Staff</SelectItem>
                  <SelectItem value="Management">Management</SelectItem>
                  <SelectItem value="Budget Officers">
                    Budget Officers
                  </SelectItem>
                  <SelectItem value="HR Personnel">HR Personnel</SelectItem>
                  <SelectItem value="GAD Focal Points">
                    GAD Focal Points
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date</Label>
              <Input
                id="startDate"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="endDate">End Date</Label>
              <Input
                id="endDate"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="anonymous"
                checked={anonymous}
                onCheckedChange={(checked) => setAnonymous(checked as boolean)}
              />
              <Label htmlFor="anonymous" className="text-sm">
                Allow anonymous responses
              </Label>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Step 2: Add Questions */}
      <Card>
        <CardHeader>
          <CardTitle>Step 2: Add Questions</CardTitle>
          <CardDescription>Design your survey questions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Question Builder */}
          <Card className="border-2 border-dashed border-blue-300 bg-blue-50/30">
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <Plus className="h-5 w-5 mr-2 text-blue-600" />
                Add Question
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Question Type</Label>
                  <Select
                    value={currentQuestion.questionType}
                    onValueChange={(value) => {
                      setCurrentQuestion({
                        ...currentQuestion,
                        questionType: value,
                        options: getQuestionTypeOptions(value),
                      });
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {questionTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.icon} {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select
                    value={currentQuestion.questionCategory}
                    onValueChange={(value) =>
                      setCurrentQuestion({
                        ...currentQuestion,
                        questionCategory: value,
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Question Text *</Label>
                <Textarea
                  value={currentQuestion.questionText}
                  onChange={(e) =>
                    setCurrentQuestion({
                      ...currentQuestion,
                      questionText: e.target.value,
                    })
                  }
                  placeholder="Enter your question here..."
                  rows={2}
                />
              </div>

              {/* Options (for certain question types) */}
              {["Likert", "Rating", "MultipleChoice", "Checkbox"].includes(
                currentQuestion.questionType
              ) && (
                <div className="space-y-2">
                  <Label>Options</Label>
                  <div className="space-y-2">
                    {currentQuestion.options.map((option, index) => (
                      <div key={index} className="flex gap-2">
                        <Input
                          value={option}
                          onChange={(e) =>
                            updateQuestionOptions(e.target.value, index)
                          }
                          placeholder={`Option ${index + 1}`}
                        />
                        {currentQuestion.options.length > 2 && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => removeOption(index)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addOption}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Option
                    </Button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="required"
                    checked={currentQuestion.required}
                    onCheckedChange={(checked) =>
                      setCurrentQuestion({
                        ...currentQuestion,
                        required: checked as boolean,
                      })
                    }
                  />
                  <Label htmlFor="required" className="text-sm">
                    Required
                  </Label>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="weight">Weight</Label>
                  <Input
                    id="weight"
                    type="number"
                    min="0.1"
                    max="5"
                    step="0.1"
                    value={currentQuestion.weight}
                    onChange={(e) =>
                      setCurrentQuestion({
                        ...currentQuestion,
                        weight: parseFloat(e.target.value) || 1,
                      })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tags">Tags (comma separated)</Label>
                  <Input
                    id="tags"
                    value={currentQuestion.tags.join(", ")}
                    onChange={(e) =>
                      setCurrentQuestion({
                        ...currentQuestion,
                        tags: e.target.value
                          .split(",")
                          .map((tag) => tag.trim()),
                      })
                    }
                    placeholder="training, budget, skills"
                  />
                </div>
              </div>

              <Button onClick={addQuestion} className="w-full">
                <Plus className="h-4 w-4 mr-2" />
                Add Question
              </Button>
            </CardContent>
          </Card>

          {/* Questions List */}
          {questions.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">
                Questions ({questions.length})
              </h3>
              {questions.map((question, index) => (
                <Card key={question.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-base flex items-center">
                          Question {index + 1}
                          <div className="flex gap-1 ml-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => moveQuestion(question.id, "up")}
                              disabled={index === 0}
                            >
                              <ChevronUp className="h-3 w-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => moveQuestion(question.id, "down")}
                              disabled={index === questions.length - 1}
                            >
                              <ChevronDown className="h-3 w-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => removeQuestion(question.id)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </CardTitle>
                        <CardDescription className="mt-1">
                          {question.questionText}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2 mb-3">
                      <Badge variant="secondary">
                        {
                          questionTypes.find(
                            (t) => t.value === question.questionType
                          )?.icon
                        }{" "}
                        {question.questionType}
                      </Badge>
                      <Badge variant="outline">
                        {question.questionCategory}
                      </Badge>
                      {question.required && (
                        <Badge variant="destructive">Required</Badge>
                      )}
                      <Badge variant="outline">Weight: {question.weight}</Badge>
                    </div>

                    {question.options.length > 0 && (
                      <div>
                        <Label className="text-sm font-medium">Options:</Label>
                        <ul className="list-disc list-inside text-sm text-gray-600 mt-1">
                          {question.options.map((option, idx) => (
                            <li key={idx}>{option}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {question.tags.length > 0 && (
                      <div className="mt-2">
                        <Label className="text-sm font-medium">Tags:</Label>
                        <div className="flex gap-1 mt-1">
                          {question.tags.map((tag, idx) => (
                            <Badge
                              key={idx}
                              variant="outline"
                              className="text-xs"
                            >
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex gap-4 justify-end">
        <Button
          variant="outline"
          onClick={() => setShowSaveDialog(true)}
          disabled={isLoading}
        >
          Save as Draft
        </Button>
        <Button
          onClick={() => handleSubmit("publish")}
          disabled={isLoading || !surveyTitle || questions.length === 0}
        >
          {isLoading ? "Publishing..." : "Publish Survey"}
        </Button>
      </div>

      {/* Question Bank Dialog */}
      <Dialog
        open={showQuestionBankDialog}
        onOpenChange={setShowQuestionBankDialog}
      >
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Question Bank
            </DialogTitle>
            <DialogDescription>
              Browse and select from our collection of pre-built questions
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col h-full max-h-[60vh]">
            <div className="flex gap-4 mb-4">
              <Select defaultValue="all">
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="TrainingNeedsAssessment">
                    Training Needs
                  </SelectItem>
                  <SelectItem value="ProgramEvaluation">
                    Program Evaluation
                  </SelectItem>
                  <SelectItem value="GenderAudit">Gender Audit</SelectItem>
                </SelectContent>
              </Select>

              <Input placeholder="Search questions..." className="flex-1" />
            </div>

            <div className="overflow-y-auto space-y-4 flex-1">
              {Object.entries(questionBank).map(([category, bankQuestions]) => (
                <div key={category} className="border rounded-lg p-4">
                  <h3 className="font-semibold mb-3 text-blue-700">
                    {category.replace(/([A-Z])/g, " $1").trim()}
                  </h3>
                  <div className="space-y-3">
                    {bankQuestions.map((bankQuestion, idx) => (
                      <div
                        key={idx}
                        className="border rounded p-3 hover:bg-gray-50"
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <p className="font-medium mb-1">
                              {bankQuestion.questionText}
                            </p>
                            <div className="flex gap-2 mb-2">
                              <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded">
                                {bankQuestion.questionType}
                              </span>
                              <span className="text-xs px-2 py-1 bg-gray-100 text-gray-800 rounded">
                                {bankQuestion.questionCategory}
                              </span>
                            </div>
                            {bankQuestion.options &&
                              bankQuestion.options.length > 0 && (
                                <div className="text-sm text-gray-600">
                                  Options: {bankQuestion.options.join(", ")}
                                </div>
                              )}
                            {bankQuestion.tags &&
                              bankQuestion.tags.length > 0 && (
                                <div className="text-xs text-gray-500 mt-1">
                                  Tags: {bankQuestion.tags.join(", ")}
                                </div>
                              )}
                          </div>
                          <Button
                            size="sm"
                            onClick={() => {
                              const newQuestion: Question = {
                                id: Date.now().toString(),
                                questionText: bankQuestion.questionText,
                                questionType: bankQuestion.questionType,
                                questionCategory: bankQuestion.questionCategory,
                                options: bankQuestion.options || [],
                                required: false,
                                weight: 1,
                                tags: bankQuestion.tags || [],
                              };
                              setQuestions([...questions, newQuestion]);
                              setShowQuestionBankDialog(false);
                            }}
                            className="ml-3"
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowQuestionBankDialog(false)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Survey Template Dialog */}
      <Dialog open={showTemplateDialog} onOpenChange={setShowTemplateDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Wand2 className="h-5 w-5" />
              Survey Templates
            </DialogTitle>
            <DialogDescription>
              Quick-start your survey with pre-configured templates
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 max-h-[60vh] overflow-y-auto">
            {Object.entries(surveyTemplates).map(([key, template]) => (
              <Card
                key={key}
                className="p-4 hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg mb-2">
                      {template.title}
                    </h3>
                    <p className="text-gray-600 mb-3">{template.description}</p>
                    <div className="flex gap-2">
                      <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded">
                        {template.targetAudience}
                      </span>
                      <span className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded">
                        {questionBank[key as keyof typeof questionBank]
                          ?.length || 0}{" "}
                        questions included
                      </span>
                    </div>
                  </div>
                  <Button
                    onClick={() =>
                      applyTemplate(key as keyof typeof surveyTemplates)
                    }
                    className="ml-3"
                  >
                    Use Template
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowTemplateDialog(false)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={showPreviewDialog} onOpenChange={setShowPreviewDialog}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Survey Preview
            </DialogTitle>
            <DialogDescription>
              Review how your survey will appear to respondents
            </DialogDescription>
          </DialogHeader>

          <div className="overflow-y-auto flex-1 max-h-[60vh] space-y-6">
            <div className="border rounded-lg p-6">
              <h2 className="text-2xl font-bold mb-2">
                {surveyTitle || "Untitled Survey"}
              </h2>
              <p className="text-gray-600 mb-4">
                {surveyDescription || "No description provided"}
              </p>

              <div className="grid grid-cols-2 gap-4 text-sm text-gray-500 mb-6">
                <div>
                  <strong>Survey Type:</strong> {surveyType}
                </div>
                <div>
                  <strong>Target Audience:</strong> {targetAudience}
                </div>
                <div>
                  <strong>Anonymous:</strong> {anonymous ? "Yes" : "No"}
                </div>
                <div>
                  <strong>Questions:</strong> {questions.length}
                </div>
              </div>
            </div>

            {questions.length > 0 ? (
              <div className="space-y-4">
                {questions.map((question, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-semibold">
                        {index + 1}. {question.questionText}
                        {question.required && (
                          <span className="text-red-500 ml-1">*</span>
                        )}
                      </h3>
                      <span className="text-xs px-2 py-1 bg-gray-100 rounded">
                        {question.questionType}
                      </span>
                    </div>

                    {question.questionType === "MultipleChoice" &&
                      question.options && (
                        <div className="space-y-2">
                          {question.options.map((option, idx) => (
                            <div key={idx} className="flex items-center gap-2">
                              <input
                                type="radio"
                                disabled
                                className="opacity-50"
                              />
                              <span>{option}</span>
                            </div>
                          ))}
                        </div>
                      )}

                    {question.questionType === "Checkbox" &&
                      question.options && (
                        <div className="space-y-2">
                          {question.options.map((option, idx) => (
                            <div key={idx} className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                disabled
                                className="opacity-50"
                              />
                              <span>{option}</span>
                            </div>
                          ))}
                        </div>
                      )}

                    {question.questionType === "Text" && (
                      <input
                        type="text"
                        placeholder="Text response..."
                        disabled
                        className="w-full p-2 border rounded opacity-50"
                      />
                    )}

                    {question.questionType === "TextArea" && (
                      <textarea
                        placeholder="Long text response..."
                        disabled
                        className="w-full p-2 border rounded h-20 opacity-50"
                      />
                    )}

                    {(question.questionType === "Rating" ||
                      question.questionType === "Likert") && (
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((rating) => (
                          <button
                            key={rating}
                            disabled
                            className="w-8 h-8 border rounded opacity-50"
                          >
                            {rating}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>
                  No questions added yet. Add some questions to preview your
                  survey.
                </p>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowPreviewDialog(false)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Save/Publish Dialog */}
      <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Save Survey</DialogTitle>
            <DialogDescription>
              Choose how you want to save your survey
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid gap-4">
              <Card
                className="p-4 cursor-pointer hover:shadow-md border-2 hover:border-blue-300"
                onClick={() => {
                  handleSubmit("draft");
                  setShowSaveDialog(false);
                }}
              >
                <div className="flex items-center gap-3">
                  <Save className="h-5 w-5 text-blue-600" />
                  <div>
                    <h3 className="font-semibold">Save as Draft</h3>
                    <p className="text-sm text-gray-600">
                      Continue editing later
                    </p>
                  </div>
                </div>
              </Card>

              <Card
                className={`p-4 cursor-pointer hover:shadow-md border-2 hover:border-green-300 ${
                  questions.length === 0 ? "opacity-50 cursor-not-allowed" : ""
                }`}
                onClick={() => {
                  if (questions.length > 0) {
                    handleSubmit("publish");
                    setShowSaveDialog(false);
                  }
                }}
              >
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <div>
                    <h3 className="font-semibold">Publish Survey</h3>
                    <p className="text-sm text-gray-600">
                      Make available for responses
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            {questions.length === 0 && (
              <div className="flex items-center gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded">
                <AlertTriangle className="h-4 w-4 text-yellow-600" />
                <span className="text-sm text-yellow-800">
                  Survey must have at least one question to be published
                </span>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSaveDialog(false)}>
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SurveyBuilder;

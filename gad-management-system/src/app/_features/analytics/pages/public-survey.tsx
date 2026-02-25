import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Progress } from "@/components/ui/progress";
import {
  ClipboardCheck,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { SurveyQuestion } from "../types";
import * as api from "../api";

// Public survey page for respondents to fill out surveys
const PublicSurvey = () => {
  const { shareLink } = useParams<{ shareLink: string }>();
  const navigate = useNavigate();

  const [survey, setSurvey] = useState<any>(null);
  const [questions, setQuestions] = useState<SurveyQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [respondentName, setRespondentName] = useState("");
  const [respondentEmail, setRespondentEmail] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchSurvey();
  }, [shareLink]);

  useEffect(() => {
    console.log("Answers state updated:", answers);
  }, [answers]);

  const fetchSurvey = async () => {
    if (!shareLink) return;

    setIsLoading(true);
    setError(null);

    try {
      const surveyResponse = await api.getSurveyByShareLink(shareLink);
      setSurvey(surveyResponse.data);

      // Fetch questions
      const questionsResponse = await api.getSurveyQuestions(
        surveyResponse.data.id
      );
      setQuestions(questionsResponse.data);
    } catch (error: any) {
      console.error("Error fetching survey:", error);
      setError(
        error.response?.data?.message ||
          "Survey not found or no longer available"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswerChange = (questionId: number, value: string) => {
    console.log("Answer changed:", { questionId, value });
    setAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  const handleCheckboxChange = (
    questionId: number,
    option: string,
    checked: boolean
  ) => {
    const currentAnswer = answers[questionId] || "";
    const currentOptions = currentAnswer ? currentAnswer.split(", ") : [];

    let newOptions: string[];
    if (checked) {
      newOptions = [...currentOptions, option];
    } else {
      newOptions = currentOptions.filter((o) => o !== option);
    }

    setAnswers((prev) => ({
      ...prev,
      [questionId]: newOptions.join(", "),
    }));
  };

  const validateForm = (): boolean => {
    // Check if respondent info is required (non-anonymous)
    if (!survey.settings.allowAnonymous) {
      if (!respondentName.trim()) {
        toast.error("Please enter your name");
        return false;
      }
      if (!respondentEmail.trim()) {
        toast.error("Please enter your email");
        return false;
      }
      // Basic email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(respondentEmail)) {
        toast.error("Please enter a valid email address");
        return false;
      }
    }

    // Check required questions
    const requiredQuestions = questions.filter((q) => q.isRequired);
    const unansweredRequired = requiredQuestions.filter(
      (q) => !answers[q.id] || answers[q.id].trim() === ""
    );

    if (unansweredRequired.length > 0) {
      toast.error(
        `Please answer all required questions (${unansweredRequired.length} remaining)`
      );
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      // Step 1: Create response
      const createResponseData: any = {
        surveyId: survey.id,
      };

      // Add respondent info if not anonymous
      if (!survey.settings.allowAnonymous) {
        createResponseData.respondentName = respondentName;
        createResponseData.respondentEmail = respondentEmail;
      }

      console.log("Creating response with data:", createResponseData);
      const responseResult = await api.createSurveyResponse(createResponseData);
      const responseId = responseResult.data.id;
      console.log("Response created with ID:", responseId);

      // Step 2: Submit each answer
      for (const question of questions) {
        const answer = answers[question.id];
        if (answer) {
          console.log(`Submitting answer for question ${question.id}:`, answer);
          await api.submitAnswer({
            responseId,
            questionId: question.id,
            answer,
          });
        }
      }

      // Step 3: Complete the response
      console.log("Completing response:", responseId);
      const completeResult = await api.completeSurveyResponse(responseId);
      console.log("Complete response result:", completeResult);

      setIsSubmitted(true);
      toast.success("Survey submitted successfully!", {
        description: "Thank you for your response.",
      });

      // Scroll to top to show success message
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error: any) {
      console.error("Error submitting survey:", error);
      console.error("Error response:", error.response?.data);
      toast.error("Failed to submit survey", {
        description:
          error.response?.data?.message ||
          "Please try again or contact support",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderQuestionInput = (question: SurveyQuestion) => {
    switch (question.questionType) {
      case "MultipleChoice":
        return (
          <RadioGroup
            value={answers[question.id] || ""}
            onValueChange={(value: string) =>
              handleAnswerChange(question.id, value)
            }
          >
            {question.options?.map((option, index) => (
              <div key={index} className="flex items-center space-x-2">
                <RadioGroupItem
                  value={option}
                  id={`q${question.id}-${index}`}
                />
                <Label
                  htmlFor={`q${question.id}-${index}`}
                  className="font-normal cursor-pointer"
                >
                  {option}
                </Label>
              </div>
            ))}
          </RadioGroup>
        );

      case "Checkbox":
        return (
          <div className="space-y-2">
            {question.options?.map((option, index) => {
              const currentAnswer = answers[question.id] || "";
              const isChecked = currentAnswer
                .split(", ")
                .filter(Boolean)
                .includes(option);

              return (
                <div key={index} className="flex items-center space-x-2">
                  <Checkbox
                    id={`q${question.id}-${index}`}
                    checked={isChecked}
                    onCheckedChange={(checked) =>
                      handleCheckboxChange(
                        question.id,
                        option,
                        checked as boolean
                      )
                    }
                  />
                  <Label
                    htmlFor={`q${question.id}-${index}`}
                    className="font-normal cursor-pointer"
                  >
                    {option}
                  </Label>
                </div>
              );
            })}
          </div>
        );

      case "Dropdown":
        return (
          <Select
            value={answers[question.id] || ""}
            onValueChange={(value: string) =>
              handleAnswerChange(question.id, value)
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Select an option" />
            </SelectTrigger>
            <SelectContent>
              {question.options?.map((option, index) => (
                <SelectItem key={index} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );

      case "ShortText":
        return (
          <Input
            value={answers[question.id] || ""}
            onChange={(e) => handleAnswerChange(question.id, e.target.value)}
            placeholder="Your answer"
            maxLength={200}
          />
        );

      case "LongText":
        return (
          <Textarea
            value={answers[question.id] || ""}
            onChange={(e) => handleAnswerChange(question.id, e.target.value)}
            placeholder="Your answer"
            rows={4}
            maxLength={1000}
          />
        );

      case "Rating":
        const rating = parseInt(answers[question.id]) || 0;
        const maxRating = question.settings?.maxRating || 5;
        return (
          <div className="space-y-2">
            <div className="flex gap-2">
              {[...Array(maxRating)].map((_, index) => (
                <Button
                  key={index}
                  type="button"
                  variant={rating === index + 1 ? "default" : "outline"}
                  size="lg"
                  onClick={() =>
                    handleAnswerChange(question.id, String(index + 1))
                  }
                  className="w-12 h-12"
                >
                  {index + 1}
                </Button>
              ))}
            </div>
            <p className="text-sm text-gray-500">
              {question.settings?.minLabel || "Poor"} to{" "}
              {question.settings?.maxLabel || "Excellent"}
            </p>
          </div>
        );

      case "Scale":
        const scaleValue = parseInt(answers[question.id]) || 0;
        const maxScale = question.settings?.maxScale || 10;
        return (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium w-8">{scaleValue}</span>
              <Slider
                value={[scaleValue]}
                onValueChange={([value]: number[]) =>
                  handleAnswerChange(question.id, String(value))
                }
                max={maxScale}
                min={0}
                step={1}
                className="flex-1"
              />
            </div>
            <div className="flex justify-between text-sm text-gray-500">
              <span>{question.settings?.minLabel || "0"}</span>
              <span>{question.settings?.maxLabel || String(maxScale)}</span>
            </div>
          </div>
        );

      case "YesNo":
        return (
          <RadioGroup
            value={answers[question.id] || ""}
            onValueChange={(value: string) =>
              handleAnswerChange(question.id, value)
            }
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="Yes" id={`q${question.id}-yes`} />
              <Label
                htmlFor={`q${question.id}-yes`}
                className="font-normal cursor-pointer"
              >
                Yes
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="No" id={`q${question.id}-no`} />
              <Label
                htmlFor={`q${question.id}-no`}
                className="font-normal cursor-pointer"
              >
                No
              </Label>
            </div>
          </RadioGroup>
        );

      case "RankingOrder":
        return (
          <div className="space-y-2">
            <p className="text-sm text-gray-500">
              Drag to reorder or number the items
            </p>
            {question.options?.map((option, index) => (
              <div key={index} className="flex items-center gap-2">
                <Input
                  type="number"
                  min="1"
                  max={question.options?.length}
                  placeholder={String(index + 1)}
                  className="w-16"
                />
                <Label className="font-normal">{option}</Label>
              </div>
            ))}
          </div>
        );

      default:
        return (
          <Input
            value={answers[question.id] || ""}
            onChange={(e) => handleAnswerChange(question.id, e.target.value)}
            placeholder="Your answer"
          />
        );
    }
  };

  const answeredCount = questions.filter(
    (q) => answers[q.id] && answers[q.id].trim() !== ""
  ).length;
  const progressPercentage = questions.length
    ? (answeredCount / questions.length) * 100
    : 0;

  // Debug logging
  console.log("Current answers:", answers);
  console.log(
    "Questions:",
    questions.map((q) => ({
      id: q.id,
      text: q.questionText,
      answered: !!answers[q.id],
    }))
  );
  console.log("Answered count:", answeredCount, "/", questions.length);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl">
          <CardContent className="py-12">
            <div className="text-center space-y-4">
              <Loader2 className="h-12 w-12 animate-spin mx-auto text-blue-600" />
              <p className="text-gray-600">Loading survey...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl border-red-200">
          <CardContent className="py-12">
            <div className="text-center space-y-4">
              <AlertCircle className="h-16 w-16 mx-auto text-red-500" />
              <h2 className="text-2xl font-bold text-gray-900">
                Survey Not Available
              </h2>
              <p className="text-gray-600">{error}</p>
              <Button onClick={() => navigate("/")} className="mt-4">
                Go to Homepage
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl border-green-200">
          <CardContent className="py-12">
            <div className="text-center space-y-6">
              <div className="flex justify-center">
                <div className="rounded-full bg-green-100 p-4">
                  <CheckCircle2 className="h-16 w-16 text-green-600" />
                </div>
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-bold text-gray-900">Thank You!</h2>
                <p className="text-lg text-gray-600">
                  Your response has been submitted successfully.
                </p>
              </div>
              {survey?.settings?.showResults && (
                <Button
                  onClick={() =>
                    navigate(`/gad/assessments/${survey.id}/responses`)
                  }
                  variant="outline"
                  className="mt-4"
                >
                  View Results
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <Card className="border-t-4 border-t-blue-600">
          <CardHeader className="text-center space-y-4">
            <div>
              <CardTitle className="text-3xl font-bold mb-2">
                {survey?.title}
              </CardTitle>
              <CardDescription className="text-base">
                {survey?.description}
              </CardDescription>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <Badge variant="outline" className="text-sm">
                <Clock className="h-3 w-3 mr-1" />
                {questions.length} Questions
              </Badge>
              {survey?.settings?.allowAnonymous && (
                <Badge variant="outline" className="text-sm bg-green-50">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Anonymous
                </Badge>
              )}
            </div>
          </CardHeader>
        </Card>

        {/* Progress */}
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium text-gray-700">Progress</span>
                <span className="text-gray-600">
                  {answeredCount} / {questions.length} answered
                </span>
              </div>
              <Progress value={progressPercentage} className="h-2" />
            </div>
          </CardContent>
        </Card>

        {/* Respondent Information */}
        {!survey?.settings?.allowAnonymous && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Your Information</CardTitle>
              <CardDescription>
                Please provide your details to continue
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">
                  Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="name"
                  value={respondentName}
                  onChange={(e) => setRespondentName(e.target.value)}
                  placeholder="Enter your name"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">
                  Email <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={respondentEmail}
                  onChange={(e) => setRespondentEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Questions */}
        {questions.map((question, index) => {
          const isAnswered =
            answers[question.id] && answers[question.id].trim() !== "";
          const isRequired = question.isRequired;
          const needsAnswer = isRequired && !isAnswered;

          return (
            <Card
              key={question.id}
              className={
                needsAnswer
                  ? "border-l-4 border-l-orange-400"
                  : isAnswered
                  ? "border-l-4 border-l-green-400"
                  : ""
              }
            >
              <CardHeader>
                <CardTitle className="text-base font-medium flex items-start gap-2">
                  <span className="flex-shrink-0 text-gray-500">
                    {index + 1}.
                  </span>
                  <span className="flex-1">
                    {question.questionText}
                    {question.isRequired && (
                      <span className="text-red-500 ml-1">*</span>
                    )}
                  </span>
                  {isAnswered && (
                    <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0" />
                  )}
                </CardTitle>
                {question.category && (
                  <Badge variant="secondary" className="w-fit">
                    {question.category}
                  </Badge>
                )}
              </CardHeader>
              <CardContent>{renderQuestionInput(question)}</CardContent>
            </Card>
          );
        })}

        {/* Submit Button */}
        <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200">
          <CardContent className="py-6">
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
              <div className="text-sm text-gray-600">
                <p className="font-medium">Ready to submit?</p>
                <p>
                  Please review your answers before submitting. You won't be
                  able to edit them later.
                </p>
              </div>
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting}
                size="lg"
                className="w-full sm:w-auto min-w-[200px]"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <ClipboardCheck className="h-4 w-4 mr-2" />
                    Submit Survey
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PublicSurvey;

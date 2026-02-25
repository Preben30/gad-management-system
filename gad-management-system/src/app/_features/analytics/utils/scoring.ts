/**
 * Frontend Scoring System for Survey Responses
 * Calculates scores based on question types and answers
 */

import { SurveyQuestion, SurveyResponse, SurveyAnswer } from "../types";

export interface QuestionScore {
  questionId: number;
  questionText: string;
  score: number;
  maxScore: number;
  percentage: number;
}

export interface ResponseScore {
  responseId: number;
  totalScore: number;
  maxPossibleScore: number;
  percentage: number;
  questionScores: QuestionScore[];
  interpretation?: string;
}

/**
 * Calculate score for a single answer based on question type
 */
export const calculateQuestionScore = (
  question: SurveyQuestion,
  answer?: SurveyAnswer | string
): QuestionScore => {
  const answerText =
    typeof answer === "string" ? answer : answer?.answerText || "";
  let score = 0;
  let maxScore = 0;

  switch (question.questionType) {
    case "Rating":
      // Rating questions: 1-5 stars
      maxScore = 5;
      score = parseInt(answerText) || 0;
      break;

    case "Scale":
      // Scale questions: usually 1-10
      maxScore = question.settings?.maxScale || 10;
      score = parseInt(answerText) || 0;
      break;

    case "YesNo":
      // Yes/No: Yes = 1, No = 0
      maxScore = 1;
      score = answerText.toLowerCase() === "yes" ? 1 : 0;
      break;

    case "MultipleChoice":
      // Can assign scores to specific options (default: answered = 1)
      maxScore = 1;
      score = answerText ? 1 : 0;
      break;

    case "Checkbox":
      // Count number of selections
      const selections = answerText
        ? answerText.split(", ").filter((s) => s.trim())
        : [];
      const totalOptions = question.options?.length || 0;
      maxScore = totalOptions;
      score = selections.length;
      break;

    case "ShortText":
    case "LongText":
      // Text responses: 1 point if answered
      maxScore = 1;
      score = answerText.trim() ? 1 : 0;
      break;

    case "Dropdown":
      // Dropdown: 1 point if selected
      maxScore = 1;
      score = answerText ? 1 : 0;
      break;

    case "RankingOrder":
      // Ranking: points based on correct order (simplified: 1 if ranked)
      maxScore = 1;
      score = answerText ? 1 : 0;
      break;

    default:
      maxScore = 0;
      score = 0;
  }

  const percentage = maxScore > 0 ? (score / maxScore) * 100 : 0;

  return {
    questionId: question.id,
    questionText: question.questionText || "",
    score,
    maxScore,
    percentage,
  };
};

/**
 * Calculate total score for a complete response
 */
export const calculateResponseScore = (
  questions: SurveyQuestion[],
  response: SurveyResponse
): ResponseScore => {
  const questionScores: QuestionScore[] = [];
  let totalScore = 0;
  let maxPossibleScore = 0;

  questions.forEach((question) => {
    const answer = response.answers?.find((a) => a.questionId === question.id);
    const questionScore = calculateQuestionScore(question, answer);

    questionScores.push(questionScore);
    totalScore += questionScore.score;
    maxPossibleScore += questionScore.maxScore;
  });

  const percentage =
    maxPossibleScore > 0 ? (totalScore / maxPossibleScore) * 100 : 0;

  return {
    responseId: response.id,
    totalScore,
    maxPossibleScore,
    percentage,
    questionScores,
    interpretation: getScoreInterpretation(percentage),
  };
};

/**
 * Get interpretation of score percentage
 */
export const getScoreInterpretation = (percentage: number): string => {
  if (percentage >= 90) return "Excellent";
  if (percentage >= 80) return "Very Good";
  if (percentage >= 70) return "Good";
  if (percentage >= 60) return "Fair";
  if (percentage >= 50) return "Needs Improvement";
  return "Poor";
};

/**
 * Get color class based on score percentage
 */
export const getScoreColor = (percentage: number): string => {
  if (percentage >= 80) return "text-green-600 bg-green-50 border-green-200";
  if (percentage >= 60) return "text-blue-600 bg-blue-50 border-blue-200";
  if (percentage >= 40) return "text-yellow-600 bg-yellow-50 border-yellow-200";
  return "text-red-600 bg-red-50 border-red-200";
};

/**
 * Calculate aggregate statistics for all responses
 */
export const calculateAggregateScores = (
  questions: SurveyQuestion[],
  responses: SurveyResponse[]
) => {
  const scores = responses
    .filter((r) => r.isComplete || r.isCompleted)
    .map((r) => calculateResponseScore(questions, r));

  if (scores.length === 0) {
    return {
      averageScore: 0,
      averagePercentage: 0,
      highestScore: 0,
      lowestScore: 0,
      totalResponses: 0,
    };
  }

  const percentages = scores.map((s) => s.percentage);
  const totalScores = scores.map((s) => s.totalScore);

  return {
    averageScore: totalScores.reduce((a, b) => a + b, 0) / scores.length,
    averagePercentage: percentages.reduce((a, b) => a + b, 0) / scores.length,
    highestScore: Math.max(...percentages),
    lowestScore: Math.min(...percentages),
    totalResponses: scores.length,
  };
};

/**
 * Calculate question-level analytics
 */
export const calculateQuestionAnalytics = (
  questions: SurveyQuestion[],
  responses: SurveyResponse[]
) => {
  return questions.map((question) => {
    const completedResponses = responses.filter(
      (r) => r.isComplete || r.isCompleted
    );
    const scores = completedResponses.map((response) => {
      const answer = response.answers?.find(
        (a) => a.questionId === question.id
      );
      return calculateQuestionScore(question, answer);
    });

    const totalScore = scores.reduce((sum, s) => sum + s.score, 0);
    const avgPercentage =
      scores.length > 0
        ? scores.reduce((sum, s) => sum + s.percentage, 0) / scores.length
        : 0;

    return {
      questionId: question.id,
      questionText: question.questionText || "",
      questionType: question.questionType,
      averageScore: scores.length > 0 ? totalScore / scores.length : 0,
      averagePercentage: avgPercentage,
      responseCount: scores.length,
      scores,
    };
  });
};

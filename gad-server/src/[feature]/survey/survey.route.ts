import { Router } from "express";
import { authenticate } from "../../middleware/authMiddlware.js";
import { surveyController } from "./survey.controller.js";

const router = Router();

// ============ SURVEY CRUD ============
router.get("/", authenticate, surveyController.getAll);
router.get("/:id", authenticate, surveyController.getById);
router.get("/share/:shareLink", surveyController.getByShareLink); // Public access
router.post("/", authenticate, surveyController.create);
router.put("/:id", authenticate, surveyController.update);
router.patch("/:id/status", authenticate, surveyController.updateStatus);
router.delete("/:id", authenticate, surveyController.delete);

// ============ STATISTICS ============
router.get("/stats/overview", authenticate, surveyController.getStatistics);
router.get(
	"/:surveyId/analytics",
	authenticate,
	surveyController.getSurveyAnalytics,
);

// ============ QUESTION BANK ============
router.post(
	"/question-bank",
	authenticate,
	surveyController.createQuestionBank,
);
router.get(
	"/question-bank/all",
	authenticate,
	surveyController.getAllQuestionBanks,
);
router.get(
	"/question-bank/:id",
	authenticate,
	surveyController.getQuestionBankById,
);
router.put(
	"/question-bank/:id",
	authenticate,
	surveyController.updateQuestionBank,
);
router.delete(
	"/question-bank/:id",
	authenticate,
	surveyController.deleteQuestionBank,
);

// ============ SURVEY QUESTIONS ============
router.post(
	"/:surveyId/questions",
	authenticate,
	surveyController.createSurveyQuestion,
);
router.post(
	"/:surveyId/questions/bulk",
	authenticate,
	surveyController.bulkAddQuestions,
);
router.get(
	"/:surveyId/questions",
	authenticate,
	surveyController.getSurveyQuestions,
);
router.put(
	"/:surveyId/questions/:questionId",
	authenticate,
	surveyController.updateSurveyQuestion,
);
router.delete(
	"/:surveyId/questions/:questionId",
	authenticate,
	surveyController.deleteSurveyQuestion,
);

// ============ SURVEY RESPONSES ============
router.post("/responses", surveyController.createResponse); // Can be public based on survey settings
router.post("/responses/answer", surveyController.submitAnswer); // Can be public
router.post("/responses/complete", surveyController.completeResponse); // Can be public
router.get(
	"/:surveyId/responses",
	authenticate,
	surveyController.getResponsesBySurvey,
);
router.get("/responses/:id", authenticate, surveyController.getResponseById);

export default router;

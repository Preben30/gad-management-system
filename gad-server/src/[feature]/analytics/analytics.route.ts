import { Router } from "express";
import { authenticate } from "../../middleware/authMiddlware.js";
import { analyticsController } from "./analytics.controller.js";

const router = Router();

// All analytics endpoints require authentication
router.use(authenticate);

// Dashboard Overview
router.get("/dashboard", analyticsController.getDashboardOverview);

// Analysis Types (matching your frontend design)
router.get("/training-needs", analyticsController.analyzeTrainingNeeds);
router.get("/program-evaluation", analyticsController.analyzeProgramEvaluation);
router.get(
	"/resource-allocation",
	analyticsController.analyzeResourceAllocation,
);

// Recommendations
router.get("/recommendations", analyticsController.getRecentRecommendations);

// Comprehensive Report
router.get("/report", analyticsController.generateComprehensiveReport);

export default router;

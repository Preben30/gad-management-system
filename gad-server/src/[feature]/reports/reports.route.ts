import { Router } from "express";
import { authenticate } from "../../middleware/authMiddlware.js";
import { reportsController } from "./reports.controller.js";

const router = Router();

// Apply authentication middleware to all routes
router.use(authenticate);

// Generic report generation
router.post("/generate", reportsController.generateReport);

// Specific report types (JSON data)
router.post("/annual-plan", reportsController.generateAnnualPlanReport);
router.post("/accomplishment", reportsController.generateAccomplishmentReport);
router.post(
	"/budget-utilization",
	reportsController.generateBudgetUtilizationReport,
);
router.post(
	"/quarterly-progress",
	reportsController.generateQuarterlyProgressReport,
);
router.post(
	"/activity-implementation",
	reportsController.generateActivityImplementationReport,
);

// Download endpoints (binary files)
router.post(
	"/annual-plan/download",
	reportsController.downloadAnnualPlanReport,
);
router.post(
	"/accomplishment/download",
	reportsController.downloadAccomplishmentReport,
);
router.post(
	"/budget-utilization/download",
	reportsController.downloadBudgetUtilizationReport,
);
router.post(
	"/quarterly-progress/download",
	reportsController.downloadQuarterlyProgressReport,
);
router.post(
	"/activity-implementation/download",
	reportsController.downloadActivityImplementationReport,
);

export default router;

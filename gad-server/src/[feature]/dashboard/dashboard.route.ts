import { Router } from "express";
import { dashboardController } from "./dashboard.controller.js";

const router = Router();

router.get("/kpis", dashboardController.getKPIs);
router.get("/recent-activities", dashboardController.getRecentActivities);
router.get("/budget-overview", dashboardController.getBudgetOverview);

export default router;

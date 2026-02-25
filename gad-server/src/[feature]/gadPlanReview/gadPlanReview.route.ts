import { Router } from "express";
import { gadPlanReviewController } from "./gadPlanReview.controller.js";

const router = Router();

// Get GAD plans by status
router.get("/pending", gadPlanReviewController.getPending);
router.get("/approved", gadPlanReviewController.getApproved);
router.get("/returned", gadPlanReviewController.getReturned);
router.get("/all", gadPlanReviewController.getAll);

// Actions
router.post("/:id/approve", gadPlanReviewController.approve);
router.post("/:id/return", gadPlanReviewController.returnForImprovement);
router.patch("/:id/status", gadPlanReviewController.updateStatus);

export default router;

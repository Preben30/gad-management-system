import { Router } from "express";
import { authenticate } from "../../middleware/authMiddlware.js";
import { reportHistoryController } from "./reportHistory.controller.js";

const router = Router();

// Apply authentication middleware to all routes
router.use(authenticate);

// Get all report histories (with optional filters)
router.get("/", reportHistoryController.getAll);

// Get statistics
router.get("/statistics", reportHistoryController.getStatistics);

// Get current user's report histories
router.get("/my-reports", reportHistoryController.getByCurrentUser);

// Get report history by ID
router.get("/:id", reportHistoryController.getById);

// Update report history
router.put("/:id", reportHistoryController.update);

// Mark report as downloaded
router.patch("/:id/download", reportHistoryController.markAsDownloaded);

// Delete report history
router.delete("/:id", reportHistoryController.delete);

export default router;

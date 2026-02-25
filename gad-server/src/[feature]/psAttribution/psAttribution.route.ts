import { Router } from "express";
import { authenticate } from "../../middleware/authMiddlware.js";
import { psAttributionController } from "./psAttribution.controller.js";

const router = Router();

// Protect all routes with authentication
router.use(authenticate);

// Statistics (must be before :id route)
router.get("/statistics", psAttributionController.getStatistics);

// CRUD operations
router.post("/", psAttributionController.create);
router.get("/", psAttributionController.getAll);
router.get("/:id", psAttributionController.getById);
router.put("/:id", psAttributionController.update);
router.patch("/:id/status", psAttributionController.updateStatus);
router.delete("/:id", psAttributionController.delete);

// Get by personnel or activity
router.get("/personnel/:personnelId", psAttributionController.getByPersonnelId);
router.get("/activity/:activityId", psAttributionController.getByActivityId);

export default router;

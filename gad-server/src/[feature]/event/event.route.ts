import { Router } from "express";
import { authenticate } from "../../middleware/authMiddlware.js";
import { eventController } from "./event.controller.js";

const router = Router();

// Protect all routes with authentication
router.use(authenticate);

// Statistics (must be before :id route)
router.get("/statistics", eventController.getStatistics);

// CRUD operations
router.post("/", eventController.create);
router.get("/", eventController.getAll);
router.get("/:id", eventController.getById);
router.put("/:id", eventController.update);
router.patch("/:id/status", eventController.updateStatus);
router.delete("/:id", eventController.delete);

export default router;
